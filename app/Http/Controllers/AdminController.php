<?php

namespace App\Http\Controllers;

use App\Models\BooleanCriteria;
use App\Models\Category;
use App\Models\Criteria;
use App\Models\Drone;
use App\Models\DroneImage;
use App\Models\OperatorOption;
use App\Models\PoinOption;
use App\Models\Rule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function viewDashboard()
    {
        $totalDrones = Drone::count();
        $totalCategories = Category::count();

        $checkColumns = array_values(array_filter(
            ['price', 'weight', 'flight_time', 'max_wind_resistance', 'max_speed', 'release_year'],
            fn (string $col) => Schema::hasColumn('drones', $col)
        ));

        $incompleteDrones = empty($checkColumns)
            ? 0
            : Drone::query()
                ->where(function ($query) use ($checkColumns) {
                    foreach ($checkColumns as $index => $column) {
                        if ($index === 0) {
                            $query->whereNull($column);
                        } else {
                            $query->orWhereNull($column);
                        }
                    }
                })
                ->count();

        $selectColumns = array_values(array_filter(
            ['id', 'drone_id', 'name', 'brand', 'price', 'weight', 'flight_time', 'max_speed', 'release_year'],
            fn (string $col) => Schema::hasColumn('drones', $col)
        ));

        $recentDrones = Drone::query()
            ->orderByDesc('id')
            ->take(5)
            ->get($selectColumns);

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'totalDrones' => $totalDrones,
                'totalCategories' => $totalCategories,
                'incompleteDrones' => $incompleteDrones,
            ],
            'recentDrones' => $recentDrones,
        ]);
    }

    public function viewListDrone(Request $request)
    {
        $search = trim((string) $request->query('q', ''));

        $query = Drone::query()->orderBy('id');

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder->where('name', 'like', "%{$search}%");

                if (Schema::hasColumn('drones', 'brand')) {
                    $builder->orWhere('brand', 'like', "%{$search}%");
                }

                if (Schema::hasColumn('drones', 'drone_id')) {
                    $builder->orWhere('drone_id', 'like', "%{$search}%");
                }
            });
        }

        return Inertia::render('admin/managedrone', [
            'drones' => $query->get(),
            'searchQuery' => $search,
        ]);
    }

    public function importDrone(Request $request)
    {
        $request->validate([
            'file' => 'required|file|extensions:xlsx,csv,txt|max:10240',
        ], [
            'file.required' => 'Pilih file Excel (.xlsx) atau CSV (.csv) terlebih dahulu.',
            'file.extensions' => 'Format file harus Excel (.xlsx) atau CSV (.csv).',
            'file.max' => 'Ukuran file maksimal 10 MB.',
        ]);

        $uploadedFile = $request->file('file');
        $filePath = $uploadedFile->getRealPath();
        $extension = strtolower((string) $uploadedFile->getClientOriginalExtension());

        $imageSheetRows = null;

        try {
            if ($extension === 'xlsx') {
                $workbookData = $this->readXlsxWorkbook($filePath);
                \Log::info('XLSX IMPORT DIAGNOSTIC', [
                    'php_version' => PHP_VERSION,
                    'file_size' => filesize($filePath),
                    'drone_header_count' => count($workbookData['drones'][0] ?? []),
                    'drone_row_2_count' => count($workbookData['drones'][1] ?? []),
                    'image_header_count' => count($workbookData['drone_images'][0] ?? []),
                    'image_row_2_count' => count($workbookData['drone_images'][1] ?? []),
            ]);
                $sheetRows = $workbookData['drones'];
                $imageSheetRows = $workbookData['drone_images'];
            } else {
                $sheetRows = $this->readCsvRows($filePath);
            }
        } catch (\Throwable $e) {
            return back()->withErrors([
                'file' => $e->getMessage(),
            ]);
        }

        if (empty($sheetRows)) {
            return back()->withErrors([
                'file' => 'File tidak memiliki data atau kosong.',
            ]);
        }

        $headers = array_shift($sheetRows);

        if (!$headers || count($headers) === 0) {
            return back()->withErrors([
                'file' => 'File tidak memiliki baris header.',
            ]);
        }

        $tableColumns = Schema::getColumnListing('drones');
        $excludedColumns = ['id', 'created_at', 'updated_at'];
        $allowedColumns = array_values(array_diff($tableColumns, $excludedColumns));

        $rawHeaders = $headers;
        $headers = array_map(
            fn ($header) => $this->normalizeHeaderName((string) $header, $allowedColumns),
            $headers
        );

        // Hapus kolom header kosong di ujung kanan (sering muncul pada ekspor Excel)
        while (!empty($headers) && end($headers) === '') {
            array_pop($headers);
            array_pop($rawHeaders);
        }

        if (!in_array('name', $headers, true)) {
            return back()->withErrors([
                'file' => 'Kolom wajib "name" tidak ditemukan pada baris header file.',
            ]);
        }

        $unmappedHeaders = [];
        foreach ($headers as $idx => $mappedHeader) {
            if ($mappedHeader !== '' && !in_array($mappedHeader, $allowedColumns, true)) {
                $unmappedHeaders[] = trim((string) ($rawHeaders[$idx] ?? $mappedHeader));
            }
        }

        $booleanColumns = [
            'propeller_guard',
            'goggle_support',
            'manual_mode',
            'log_profile',
            'active_track',
            'gesture_control',
            'quick_shot',
            'hyperlapse',
            'low_light',
        ];

        $decimalColumns = [
            'price',
            'weight',
            'flight_time',
            'max_wind_resistance',
            'max_speed',
        ];

        $integerColumns = [
            'battery_count',
            'release_year',
        ];

        $videoMetricColumns = [
            'video_length_pixel',
            'video_width_pixel',
            'fps',
        ];

        $rows = [];
        $line = 1;
        $now = now();
        $expectedCount = count($headers);

        foreach ($sheetRows as $values) {
            $line++;

            // Lewati baris yang benar-benar kosong
            $nonEmptyValues = array_filter(
                $values,
                fn ($v) => trim((string) $v) !== ''
            );

            if (empty($nonEmptyValues)) {
                continue;
            }

            // Abaikan kolom ekstra tanpa header di ujung kanan Excel, atau pad jika kurang
            if (count($values) > $expectedCount) {
                $values = array_slice($values, 0, $expectedCount);
            } elseif (count($values) < $expectedCount) {
                $values = array_pad($values, $expectedCount, '');
            }

            $rawRow = array_combine($headers, $values);

            $name = trim($this->toUtf8((string) ($rawRow['name'] ?? '')));
            if ($name === '' || $this->isEmptyMarker($name)) {
                continue;
            }

            $insertRow = [
                'created_at' => $now,
                'updated_at' => $now,
            ];

            foreach ($allowedColumns as $column) {
                if (!array_key_exists($column, $rawRow)) {
                    $insertRow[$column] = null;
                    continue;
                }

                $rawValue = trim($this->toUtf8((string) $rawRow[$column]));

                if ($this->isEmptyMarker($rawValue)) {
                    $insertRow[$column] = null;
                    continue;
                }

                if (in_array($column, $booleanColumns, true)) {
                    $parsedBool = $this->parseBooleanValue($rawValue);

                    if ($parsedBool === null) {
                        return back()->withErrors([
                            'file' => "Nilai kolom boolean \"{$column}\" tidak valid (\"{$rawValue}\") pada baris {$line}. Gunakan true/false, 1/0, atau ya/tidak.",
                        ]);
                    }

                    $insertRow[$column] = $parsedBool;
                    continue;
                }

                if (in_array($column, $decimalColumns, true)) {
                    $parsedNum = $this->parseNumericValue($rawValue, $column === 'price');

                    if ($parsedNum === null) {
                        return back()->withErrors([
                            'file' => "Nilai kolom \"{$column}\" harus berupa angka valid (\"{$rawValue}\") pada baris {$line}.",
                        ]);
                    }

                    $insertRow[$column] = $parsedNum;
                    continue;
                }

                if (in_array($column, $integerColumns, true)) {
                    $parsedNum = $this->parseNumericValue($rawValue);

                    if ($parsedNum === null) {
                        return back()->withErrors([
                            'file' => "Nilai kolom \"{$column}\" harus berupa tahun/angka valid (\"{$rawValue}\") pada baris {$line}.",
                        ]);
                    }

                    $insertRow[$column] = (int) round($parsedNum);
                    continue;
                }

                if (in_array($column, $videoMetricColumns, true)) {
                    $parsedNum = $this->parseNumericValue($rawValue);

                    if ($parsedNum !== null) {
                        $insertRow[$column] = fmod($parsedNum, 1.0) === 0.0
                            ? (string) (int) round($parsedNum)
                            : (string) $parsedNum;
                    } else {
                        $insertRow[$column] = $rawValue;
                    }
                    continue;
                }

                $insertRow[$column] = $rawValue;
            }

            $rows[] = $insertRow;
        }

        if (empty($rows)) {
            return back()->withErrors([
                'file' => 'Tidak ada baris data valid di dalam file.',
            ]);
        }

        // Parse sheet drone_images jika tersedia di file Excel
        $imageRows = null;
        if ($imageSheetRows !== null) {
            try {
                $imageRows = $this->parseDroneImagesRows($imageSheetRows, $now);
            } catch (\Throwable $e) {
                return back()->withErrors([
                    'file' => 'Sheet drone_images: ' . $e->getMessage(),
                ]);
            }
        }

        $hasImagesTable = Schema::hasTable('drone_images');

        // Ganti seluruh dataset (drones + drone_images) di database secara atomik
        try {
            DB::transaction(function () use ($rows, $imageRows, $hasImagesTable) {
                DB::table('drones')->delete();

                foreach (array_chunk($rows, 200) as $chunk) {
                    DB::table('drones')->insert($chunk);
                }

                if ($hasImagesTable && $imageRows !== null) {
                    DB::table('drone_images')->delete();

                    foreach (array_chunk($imageRows, 200) as $chunk) {
                        DB::table('drone_images')->insert($chunk);
                    }
                }
            });
        } catch (\Throwable $e) {
            return back()->withErrors([
                'file' => 'Gagal menyimpan ke database: ' . $e->getMessage(),
            ]);
        }

        $successMessage = 'Dataset berhasil diperbarui: '
            . count($rows)
            . ' data drone';

        if ($hasImagesTable && $imageRows !== null) {
            $successMessage .= ' dan ' . count($imageRows) . ' gambar (sheet drone_images)';
        }

        $successMessage .= ' telah menggantikan data sebelumnya di database.';

        if (!empty($unmappedHeaders)) {
            $successMessage .= ' (Kolom header dilewati: ' . implode(', ', array_unique($unmappedHeaders)) . ')';
        }

        return back()->with('success', $successMessage);
    }

    public function viewDetailDrone(Request $request)
    {
        $drone = Drone::find($request->query('id'));
        $images = [];

        if ($drone && $drone->drone_id !== null && Schema::hasTable('drone_images')) {
            $images = DroneImage::query()
                ->where('drone_id', $drone->drone_id)
                ->orderBy('id')
                ->get(['id', 'image_id', 'drone_id', 'image_url']);
        }

        return Inertia::render('admin/detaildrone', [
            'drone' => $drone,
            'images' => $images,
        ]);
    }

    public function viewEditDrone(Request $request)
    {
        $drone = Drone::find($request->query('id'));

        return Inertia::render('admin/editdrone', [
            'drone' => $drone,
        ]);
    }

    public function storeUpdateDrone(Request $request)
    {
        // Disiapkan untuk tahap edit drone berikutnya
        return back();
    }

    public function deleteDrone(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|integer|exists:drones,id',
        ]);

        DB::transaction(function () use ($validated) {
            $drone = Drone::find($validated['id']);

            if ($drone && $drone->drone_id !== null && Schema::hasTable('drone_images')) {
                DB::table('drone_images')
                    ->where('drone_id', $drone->drone_id)
                    ->delete();
            }

            if ($drone) {
                $drone->delete();
            }
        });

        return back()->with('success', 'Data drone berhasil dihapus.');
    }

    public function deleteAllDrones()
    {
        $result = DB::transaction(function () {
            $droneCount = DB::table('drones')->count();
            $imageCount = 0;

            if (Schema::hasTable('drone_images')) {
                $imageCount = DB::table('drone_images')->count();
                DB::table('drone_images')->delete();
            }

            DB::table('drones')->delete();

            return [
                'drones' => $droneCount,
                'images' => $imageCount,
            ];
        });

        if ($result['drones'] === 0 && $result['images'] === 0) {
            return back()->with('success', 'Dataset drone sudah kosong.');
        }

        $message = "Seluruh dataset ({$result['drones']} data drone";
        if ($result['images'] > 0) {
            $message .= " dan {$result['images']} data gambar";
        }
        $message .= ') berhasil dihapus dari database.';

        return back()->with('success', $message);
    }

    public function viewListCategory(Request $request)
    {
        $search = trim((string) $request->query('q', ''));
        $categories = [];

        if (Schema::hasTable('categories')) {
            $query = Category::query()->orderBy('id');

            if ($search !== '') {
                $query->where('name', 'like', "%{$search}%");
            }

            $categories = $query->get();
        }

        return Inertia::render('admin/managecategory', [
            'categories' => $categories,
            'searchQuery' => $search,
        ]);
    }

    public function viewAddCategory()
    {
        return Inertia::render('admin/addcategory');
    }

    public function viewListCriteria(Request $request)
    {
        $search = trim((string) $request->query('q', ''));
        $categoryId = $request->query('category_id');
        $criterias = [];
        $categories = [];

        if (Schema::hasTable('categories')) {
            $categories = Category::query()->orderBy('id')->get(['id', 'name']);
        }

        if (Schema::hasTable('criteria')) {
            $hasCategoryCol = Schema::hasColumn('criteria', 'category_id');

            $query = Criteria::query();

            if ($hasCategoryCol && Schema::hasTable('categories')) {
                $query->with('category:id,name')->orderBy('category_id');
            }

            $query->orderBy('id');

            if (
                $hasCategoryCol
                && $categoryId !== null
                && $categoryId !== ''
                && is_numeric($categoryId)
            ) {
                $query->where('category_id', (int) $categoryId);
            }

            if ($search !== '') {
                $query->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('type', 'like', "%{$search}%");

                    if (Schema::hasColumn('criteria', 'attribute')) {
                        $builder->orWhere('attribute', 'like', "%{$search}%");
                    }
                });
            }

            $criterias = $query->get();
        }

        return Inertia::render('admin/managecriteria', [
            'criterias' => $criterias,
            'categories' => $categories,
            'searchQuery' => $search,
            'selectedCategoryId' => $categoryId ? (string) $categoryId : '',
        ]);
    }

    public function viewAddCriteria()
    {
        $categories = Schema::hasTable('categories')
            ? Category::query()->orderBy('id')->get(['id', 'name'])
            : [];

        return Inertia::render('admin/addcriteria', [
            'categories' => $categories,
        ]);
    }

    public function viewEditCriteria(Request $request)
    {
        $criteria = null;
        $otherWeightsByCategory = [];

        if (Schema::hasTable('criteria')) {
            $query = Criteria::query();
            if (Schema::hasColumn('criteria', 'category_id') && Schema::hasTable('categories')) {
                $query->with('category:id,name');
            }

            $criteria = $query->find($request->query('id'));

            if (Schema::hasColumn('criteria', 'category_id')) {
                $sumQuery = Criteria::query()
                    ->selectRaw('category_id, COALESCE(SUM(weight), 0) as total_weight')
                    ->groupBy('category_id');

                if ($criteria) {
                    $sumQuery->where('id', '!=', $criteria->id);
                }

                $otherWeightsByCategory = $sumQuery
                    ->pluck('total_weight', 'category_id')
                    ->map(fn ($val) => (float) $val)
                    ->all();
            }
        }

        $categories = Schema::hasTable('categories')
            ? Category::query()->orderBy('id')->get(['id', 'name'])
            : [];

        return Inertia::render('admin/editcriteria', [
            'criteria' => $criteria,
            'categories' => $categories,
            'otherWeightsByCategory' => $otherWeightsByCategory,
        ]);
    }

    public function updateCriteria(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|integer|exists:criteria,id',
            'category_id' => 'required|integer|exists:categories,id',
            'name' => 'required|string|max:255',
            'attribute' => 'nullable|string|max:255',
            'type' => 'required|in:benefit,cost',
            'weight' => 'required|numeric|min:0|max:100',
        ], [
            'id.required' => 'ID kriteria tidak ditemukan.',
            'id.exists' => 'Data kriteria tidak ditemukan di database.',
            'category_id.required' => 'Kategori kebutuhan wajib dipilih.',
            'category_id.exists' => 'Kategori yang dipilih tidak valid.',
            'name.required' => 'Nama kriteria wajib diisi.',
            'type.required' => 'Tipe kriteria wajib dipilih.',
            'type.in' => 'Tipe kriteria harus bernilai benefit atau cost.',
            'weight.required' => 'Bobot kriteria wajib diisi.',
            'weight.numeric' => 'Bobot kriteria harus berupa angka.',
            'weight.min' => 'Bobot kriteria minimal 0%.',
            'weight.max' => 'Bobot kriteria maksimal 100%.',
        ]);

        $criteria = Criteria::findOrFail($validated['id']);

        $payload = [
            'category_id' => (int) $validated['category_id'],
            'name' => trim($validated['name']),
            'type' => strtolower(trim($validated['type'])),
            'weight' => round((float) $validated['weight'], 2),
        ];

        if (Schema::hasColumn('criteria', 'attribute')) {
            $attr = isset($validated['attribute']) ? trim((string) $validated['attribute']) : '';
            $payload['attribute'] = $attr === '' ? null : $attr;
        }

        $criteria->update($payload);

        return redirect()
            ->route('manage-criteria', ['category_id' => $payload['category_id']])
            ->with('success', 'Kriteria MARCOS berhasil diperbarui.');
    }

    public function viewListRule(Request $request)
    {
        $search = trim((string) $request->query('q', ''));
        $categoryId = $request->query('category_id');
        $rules = [];
        $categories = [];

        if (Schema::hasTable('categories')) {
            $categories = Category::query()->orderBy('id')->get(['id', 'name']);
        }

        if (Schema::hasTable('rules')) {
            $relations = ['category:id,name'];

            if (Schema::hasColumn('rules', 'criteria_id') && Schema::hasTable('criteria')) {
                $relations[] = 'criteria:id,category_id,name,attribute,type';
            }
            if (Schema::hasColumn('rules', 'boolean_criteria_id') && Schema::hasTable('boolean_criteria')) {
                $relations[] = 'booleanCriteria:id,attribute';
            }
            if (Schema::hasColumn('rules', 'operator_option_id') && Schema::hasTable('operator_options')) {
                $relations[] = 'operatorOption:id,value,label';
            }
            if (Schema::hasColumn('rules', 'poin_option_id') && Schema::hasTable('poin_options')) {
                $relations[] = 'poinOption:id,value';
            }

            $query = Rule::query()
                ->with($relations)
                ->orderBy('category_id')
                ->orderBy('id');

            if ($categoryId !== null && $categoryId !== '' && is_numeric($categoryId)) {
                $query->where('category_id', (int) $categoryId);
            }

            if ($search !== '') {
                $query->where(function ($builder) use ($search) {
                    $builder->where('value', 'like', "%{$search}%");

                    if (Schema::hasColumn('rules', 'attribute')) {
                        $builder->orWhere('attribute', 'like', "%{$search}%");
                    }

                    if (Schema::hasColumn('rules', 'criteria_id') && Schema::hasTable('criteria')) {
                        $builder->orWhereHas('criteria', function ($q) use ($search) {
                            $q->where('name', 'like', "%{$search}%")
                                ->orWhere('attribute', 'like', "%{$search}%");
                        });
                    }

                    if (Schema::hasColumn('rules', 'boolean_criteria_id') && Schema::hasTable('boolean_criteria')) {
                        $builder->orWhereHas('booleanCriteria', function ($q) use ($search) {
                            $q->where('attribute', 'like', "%{$search}%");
                        });
                    }

                    if (Schema::hasColumn('rules', 'operator_option_id') && Schema::hasTable('operator_options')) {
                        $builder->orWhereHas('operatorOption', function ($q) use ($search) {
                            $q->where('value', 'like', "%{$search}%")
                                ->orWhere('label', 'like', "%{$search}%");
                        });
                    }
                });
            }

            $rules = $query->get();
        }

        return Inertia::render('admin/managerule', [
            'rules' => $rules,
            'categories' => $categories,
            'searchQuery' => $search,
            'selectedCategoryId' => $categoryId ? (string) $categoryId : '',
        ]);
    }

    public function viewAddRule()
    {
        $categories = Schema::hasTable('categories')
            ? Category::query()->orderBy('id')->get(['id', 'name'])
            : [];

        $criterias = $this->getRuleCriteriaOptions();
        $booleanCriterias = Schema::hasTable('boolean_criteria')
            ? BooleanCriteria::query()->orderBy('id')->get(['id', 'attribute'])
            : [];
        $operatorOptions = Schema::hasTable('operator_options')
            ? OperatorOption::query()->orderBy('id')->get(['id', 'value', 'label'])
            : [];
        $poinOptions = Schema::hasTable('poin_options')
            ? PoinOption::query()->orderBy('value')->get(['id', 'value'])
            : [];

        return Inertia::render('admin/addrule', [
            'categories' => $categories,
            'criterias' => $criterias,
            'booleanCriterias' => $booleanCriterias,
            'operatorOptions' => $operatorOptions,
            'poinOptions' => $poinOptions,
        ]);
    }

    public function viewEditRule(Request $request)
    {
        $rule = null;

        if (Schema::hasTable('rules')) {
            $relations = ['category:id,name'];
            if (Schema::hasColumn('rules', 'criteria_id') && Schema::hasTable('criteria')) {
                $relations[] = 'criteria:id,category_id,name,attribute,type';
            }
            if (Schema::hasColumn('rules', 'boolean_criteria_id') && Schema::hasTable('boolean_criteria')) {
                $relations[] = 'booleanCriteria:id,attribute';
            }
            if (Schema::hasColumn('rules', 'operator_option_id') && Schema::hasTable('operator_options')) {
                $relations[] = 'operatorOption:id,value,label';
            }
            if (Schema::hasColumn('rules', 'poin_option_id') && Schema::hasTable('poin_options')) {
                $relations[] = 'poinOption:id,value';
            }

            $rule = Rule::with($relations)->find($request->query('id'));
        }

        $categories = Schema::hasTable('categories')
            ? Category::query()->orderBy('id')->get(['id', 'name'])
            : [];
        $criterias = $this->getRuleCriteriaOptions();
        $booleanCriterias = Schema::hasTable('boolean_criteria')
            ? BooleanCriteria::query()->orderBy('id')->get(['id', 'attribute'])
            : [];
        $operatorOptions = Schema::hasTable('operator_options')
            ? OperatorOption::query()->orderBy('id')->get(['id', 'value', 'label'])
            : [];
        $poinOptions = Schema::hasTable('poin_options')
            ? PoinOption::query()->orderBy('value')->get(['id', 'value'])
            : [];

        return Inertia::render('admin/editrule', [
            'rule' => $rule,
            'categories' => $categories,
            'criterias' => $criterias,
            'booleanCriterias' => $booleanCriterias,
            'operatorOptions' => $operatorOptions,
            'poinOptions' => $poinOptions,
        ]);
    }

    public function storeRule(Request $request)
    {
        $data = $this->validateRuleData($request, false);
        unset($data['id']);

        Rule::create($data);

        return redirect()
            ->route('manage-rule')
            ->with('success', 'Aturan Rule-Based berhasil ditambahkan.');
    }

    public function updateRule(Request $request)
    {
        $data = $this->validateRuleData($request, true);
        $rule = Rule::findOrFail($data['id']);
        unset($data['id']);

        $rule->update($data);

        return redirect()
            ->route('manage-rule')
            ->with('success', 'Aturan Rule-Based berhasil diperbarui.');
    }

    private function validateRuleData(Request $request, bool $isUpdate = false): array
    {
        $rules = [
            'category_id' => 'required|integer|exists:categories,id',
            'criteria_id' => 'nullable|integer|exists:criteria,id',
            'boolean_criteria_id' => 'nullable|integer|exists:boolean_criteria,id',
            'operator_option_id' => 'nullable|integer|exists:operator_options,id',
            'poin_option_id' => 'nullable|integer|exists:poin_options,id',
            'value' => 'nullable|string|max:255',
        ];

        if ($isUpdate) {
            $rules['id'] = 'required|integer|exists:rules,id';
        }

        $validated = $request->validate($rules, [
            'id.required' => 'ID aturan tidak ditemukan.',
            'id.exists' => 'Data aturan tidak ditemukan di database.',
            'category_id.required' => 'Kategori kebutuhan wajib dipilih.',
            'category_id.exists' => 'Kategori yang dipilih tidak valid.',
            'criteria_id.exists' => 'Kriteria numerik yang dipilih tidak valid.',
            'boolean_criteria_id.exists' => 'Kriteria boolean yang dipilih tidak valid.',
            'operator_option_id.exists' => 'Operator kondisi yang dipilih tidak valid.',
            'poin_option_id.exists' => 'Poin aturan yang dipilih tidak valid.',
        ]);

        $criteriaId = !empty($validated['criteria_id']) ? (int) $validated['criteria_id'] : null;
        $booleanCriteriaId = !empty($validated['boolean_criteria_id']) ? (int) $validated['boolean_criteria_id'] : null;
        $operatorOptionId = !empty($validated['operator_option_id']) ? (int) $validated['operator_option_id'] : null;
        $poinOptionId = !empty($validated['poin_option_id']) ? (int) $validated['poin_option_id'] : null;

        $rawValue = isset($validated['value']) ? trim((string) $validated['value']) : null;
        $rawValue = $rawValue === '' ? null : $rawValue;

        // Hanya boleh mengisi salah satu: kriteria numerik ATAU kriteria boolean
        if ($criteriaId !== null && $booleanCriteriaId !== null) {
            throw ValidationException::withMessages([
                'criteria_id' => 'Pilih salah satu saja: kriteria numerik atau kriteria boolean.',
                'boolean_criteria_id' => 'Pilih salah satu saja: kriteria numerik atau kriteria boolean.',
            ]);
        }

        // Penyesuaian validasi untuk kriteria boolean
        if ($booleanCriteriaId !== null) {
            if ($rawValue !== null && !in_array($rawValue, ['0', '1'], true)) {
                throw ValidationException::withMessages([
                    'value' => 'Untuk kriteria boolean, nilai hanya boleh 0 (Tidak) atau 1 (Ya).',
                ]);
            }

            if ($operatorOptionId !== null) {
                $operator = OperatorOption::find($operatorOptionId);
                if ($operator && $operator->value !== '=') {
                    throw ValidationException::withMessages([
                        'operator_option_id' => 'Untuk kriteria boolean, operator kondisi hanya boleh "=".',
                    ]);
                }
            }
        }

        // Penyesuaian validasi untuk kriteria numerik
        if ($criteriaId !== null) {
            $criteria = Criteria::find($criteriaId);
            if (
                $criteria
                && $criteria->category_id !== null
                && (int) $criteria->category_id !== (int) $validated['category_id']
            ) {
                throw ValidationException::withMessages([
                    'criteria_id' => 'Kriteria numerik tidak sesuai dengan kategori yang dipilih.',
                ]);
            }

            if ($rawValue !== null) {
                $strictNumericAttributes = [
                    'price',
                    'weight',
                    'flight_time',
                    'max_wind_resistance',
                    'max_speed',
                    'release_year',
                ];
                $normalizedNumber = str_replace(',', '.', $rawValue);

                if (
                    $criteria
                    && in_array($criteria->attribute, $strictNumericAttributes, true)
                    && !is_numeric($normalizedNumber)
                ) {
                    throw ValidationException::withMessages([
                        'value' => 'Untuk kriteria numerik ini, nilai harus berupa angka yang valid.',
                    ]);
                }

                if (is_numeric($normalizedNumber)) {
                    $rawValue = $normalizedNumber;
                }
            }
        }

        return [
            'id' => $isUpdate ? (int) $validated['id'] : null,
            'category_id' => (int) $validated['category_id'],
            'criteria_id' => $criteriaId,
            'boolean_criteria_id' => $booleanCriteriaId,
            'operator_option_id' => $operatorOptionId,
            'poin_option_id' => $poinOptionId,
            'value' => $rawValue,
        ];
    }

    public function deleteRule(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|integer|exists:rules,id',
        ]);

        Rule::where('id', $validated['id'])->delete();

        return back()->with('success', 'Aturan Rule-Based berhasil dihapus.');
    }
    
    private function getRuleCriteriaOptions()
    {
        if (!Schema::hasTable('criteria')) {
            return [];
        }

        $columns = array_values(array_filter(
            ['id', 'category_id', 'name', 'attribute', 'type', 'weight'],
            fn (string $col) => Schema::hasColumn('criteria', $col)
        ));

        return Criteria::query()
            ->orderBy('id')
            ->get($columns);
    }

    private function parseDroneImagesRows(array $sheetRows, $now): array
    {
        if (empty($sheetRows)) {
            return [];
        }

        $rawHeaders = array_shift($sheetRows);
        if (!$rawHeaders || count($rawHeaders) === 0) {
            return [];
        }

        $imageHeaderAliases = [
            'image_id' => 'image_id',
            'id_image' => 'image_id',
            'img_id' => 'image_id',
            'id' => 'image_id',
            'drone_id' => 'drone_id',
            'id_drone' => 'drone_id',
            'kode_drone' => 'drone_id',
            'image_url' => 'image_url',
            'url' => 'image_url',
            'image' => 'image_url',
            'img_url' => 'image_url',
            'link' => 'image_url',
            'photo_url' => 'image_url',
            'gambar' => 'image_url',
        ];

        $headers = array_map(function ($header) use ($imageHeaderAliases) {
            $cleaned = $this->toUtf8($this->stripBom((string) $header));
            $normalized = strtolower(trim($cleaned));
            $normalized = (string) preg_replace('/[^a-z0-9]+/', '_', $normalized);
            $normalized = trim((string) preg_replace('/_+/', '_', $normalized), '_');

            return $imageHeaderAliases[$normalized] ?? $normalized;
        }, $rawHeaders);

        while (!empty($headers) && end($headers) === '') {
            array_pop($headers);
        }

        if (!in_array('drone_id', $headers, true) || !in_array('image_url', $headers, true)) {
            throw new \RuntimeException(
                'Header wajib "drone_id" dan "image_url" tidak ditemukan pada sheet drone_images.'
            );
        }

        $expectedCount = count($headers);
        $imageRows = [];

        foreach ($sheetRows as $values) {
            $nonEmpty = array_filter($values, fn ($v) => trim((string) $v) !== '');
            if (empty($nonEmpty)) {
                continue;
            }

            if (count($values) > $expectedCount) {
                $values = array_slice($values, 0, $expectedCount);
            } elseif (count($values) < $expectedCount) {
                $values = array_pad($values, $expectedCount, '');
            }

            $rawRow = array_combine($headers, $values);

            $droneId = trim($this->toUtf8((string) ($rawRow['drone_id'] ?? '')));
            $imageUrl = trim($this->toUtf8((string) ($rawRow['image_url'] ?? '')));
            $imageId = array_key_exists('image_id', $rawRow)
                ? trim($this->toUtf8((string) $rawRow['image_id']))
                : '';

            if ($this->isEmptyMarker($droneId) || $this->isEmptyMarker($imageUrl)) {
                continue;
            }

            $imageRows[] = [
                'image_id' => $this->isEmptyMarker($imageId) ? null : $imageId,
                'drone_id' => $droneId,
                'image_url' => $imageUrl,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        return $imageRows;
    }

    private function readCsvRows(string $filePath): array
    {
        $handle = fopen($filePath, 'r');

        if (!$handle) {
            throw new \RuntimeException('File CSV tidak dapat dibaca.');
        }

        try {
            $firstLine = fgets($handle);

            if ($firstLine === false) {
                return [];
            }

            $firstLine = $this->stripBom($firstLine);
            $delimiter = $this->detectCsvDelimiter($firstLine);

            // Tangani baris khusus Excel "sep=;" atau "sep=,"
            if (preg_match('/^sep=(.)$/i', trim($firstLine), $sepMatch)) {
                $delimiter = $sepMatch[1];
            } else {
                rewind($handle);
            }

            $rows = [];
            while (($values = fgetcsv($handle, 0, $delimiter)) !== false) {
                $rows[] = $values;
            }

            return $rows;
        } finally {
            fclose($handle);
        }
    }

    private function readXlsxWorkbook(string $filePath): array
    {
        $zip = null;

        if (class_exists(\ZipArchive::class)) {
            $zip = new \ZipArchive();
            if ($zip->open($filePath) !== true) {
                throw new \RuntimeException('File Excel (.xlsx) tidak valid atau rusak.');
            }
            $readEntry = fn (string $path): string|false => $zip->getFromName($path);
        } else {
            $entries = $this->extractZipEntriesPurePhp($filePath);
            $readEntry = fn (string $path): string|false => $entries[$path] ?? false;
        }

        try {
            $sharedStrings = $this->readXlsxSharedStrings($readEntry);
            $sheets = $this->resolveXlsxSheetPaths($readEntry);

            if (empty($sheets)) {
                throw new \RuntimeException('Worksheet pada file Excel (.xlsx) tidak ditemukan.');
            }

            $droneSheetPath = null;
            $imageSheetPath = null;

            foreach ($sheets as $sheetInfo) {
                $normalizedName = strtolower(trim((string) preg_replace('/[\s\-]+/', '_', $sheetInfo['name'])));

                if (in_array($normalizedName, ['drone_images', 'drone_image', 'images'], true)) {
                    $imageSheetPath = $sheetInfo['path'];
                    continue;
                }

                if (in_array($normalizedName, ['drones', 'drone', 'dataset'], true) && $droneSheetPath === null) {
                    $droneSheetPath = $sheetInfo['path'];
                }
            }

            // Fallback: ambil sheet pertama yang bukan drone_images sebagai sheet utama drones
            if ($droneSheetPath === null) {
                foreach ($sheets as $sheetInfo) {
                    if ($sheetInfo['path'] !== $imageSheetPath) {
                        $droneSheetPath = $sheetInfo['path'];
                        break;
                    }
                }
            }

            if ($droneSheetPath === null) {
                $droneSheetPath = $sheets[0]['path'];
            }

            $droneRows = $this->parseXlsxSheetXml($readEntry, $droneSheetPath, $sharedStrings);
            $imageRows = $imageSheetPath !== null
                ? $this->parseXlsxSheetXml($readEntry, $imageSheetPath, $sharedStrings)
                : null;

            return [
                'drones' => $droneRows,
                'drone_images' => $imageRows,
            ];
        } finally {
            if ($zip !== null) {
                $zip->close();
            }
        }
    }

    /**
     * Fallback pembaca arsip ZIP (.xlsx) murni dengan PHP + gzinflate (zlib)
     * agar upload .xlsx tetap bekerja di hosting yang belum mengaktifkan ext-zip.
     */
    private function extractZipEntriesPurePhp(string $filePath): array
    {
        $raw = @file_get_contents($filePath);
        if ($raw === false || strlen($raw) < 22) {
            throw new \RuntimeException('File Excel (.xlsx) tidak valid atau tidak dapat dibaca.');
        }

        // Cari End of Central Directory (EOCD) signature: PK\x05\x06
        $eocdPos = strrpos($raw, "\x50\x4b\x05\x06");
        if ($eocdPos === false || $eocdPos + 22 > strlen($raw)) {
            throw new \RuntimeException('Struktur arsip Excel (.xlsx) tidak valid.');
        }

        $eocd = unpack(
            'vdisk/vcdDisk/vdiskEntries/vtotalEntries/VcdSize/VcdOffset',
            substr($raw, $eocdPos + 4, 16)
        );

        $entries = [];
        $pos = (int) $eocd['cdOffset'];
        $totalEntries = (int) $eocd['totalEntries'];
        $rawLen = strlen($raw);

        for ($i = 0; $i < $totalEntries; $i++) {
            if ($pos + 46 > $rawLen || substr($raw, $pos, 4) !== "\x50\x4b\x01\x02") {
                break;
            }

            $header = unpack(
                'vverMade/vverNeeded/vflags/vmethod/vmodTime/vmodDate/Vcrc/VcompSize/VuncompSize/vnameLen/vextraLen/vcommentLen/vdiskStart/vinternalAttr/VexternalAttr/VlocalOffset',
                substr($raw, $pos + 4, 42)
            );

            $nameLen = (int) $header['nameLen'];
            $extraLen = (int) $header['extraLen'];
            $commentLen = (int) $header['commentLen'];
            $name = ltrim(substr($raw, $pos + 46, $nameLen), '/');
            $pos += 46 + $nameLen + $extraLen + $commentLen;

            if ($name === '' || str_ends_with($name, '/')) {
                continue;
            }

            $localOffset = (int) $header['localOffset'];
            if ($localOffset + 30 > $rawLen || substr($raw, $localOffset, 4) !== "\x50\x4b\x03\x04") {
                continue;
            }

            $localHeader = unpack('vlocNameLen/vlocExtraLen', substr($raw, $localOffset + 26, 4));
            $dataOffset = $localOffset + 30 + (int) $localHeader['locNameLen'] + (int) $localHeader['locExtraLen'];
            $compSize = (int) $header['compSize'];

            if ($dataOffset + $compSize > $rawLen) {
                continue;
            }

            $compressed = substr($raw, $dataOffset, $compSize);
            $method = (int) $header['method'];

            if ($method === 0) {
                $entries[$name] = $compressed;
            } elseif ($method === 8) {
                if (!function_exists('gzinflate')) {
                    throw new \RuntimeException('Ekstensi PHP zlib (gzinflate) tidak aktif di server untuk membaca file .xlsx.');
                }
                $decoded = @gzinflate($compressed);
                if ($decoded !== false) {
                    $entries[$name] = $decoded;
                }
            }
        }

        if (empty($entries)) {
            throw new \RuntimeException('Isi file Excel (.xlsx) kosong atau tidak dapat diekstrak.');
        }

        return $entries;
    }

    private function readXlsxSharedStrings(callable $readEntry): array
    {
        $sharedStrings = [];
        $sharedStringsXml = $readEntry('xl/sharedStrings.xml');

        if ($sharedStringsXml === false) {
            return $sharedStrings;
        }

        $sst = @simplexml_load_string($sharedStringsXml);
        if ($sst === false) {
            return $sharedStrings;
        }

        foreach ($sst->si as $si) {
            $text = '';
            if (isset($si->t)) {
                $text = (string) $si->t;
            } elseif (isset($si->r)) {
                foreach ($si->r as $run) {
                    $text .= (string) ($run->t ?? '');
                }
            }
            $sharedStrings[] = $text;
        }

        return $sharedStrings;
    }

    private function parseXlsxSheetXml(callable $readEntry, string $sheetPath, array $sharedStrings): array
    {
        $sheetXml = $readEntry($sheetPath);

        if ($sheetXml === false) {
            throw new \RuntimeException("Worksheet ({$sheetPath}) pada file Excel (.xlsx) tidak ditemukan.");
        }

        $sheet = @simplexml_load_string($sheetXml);
        if ($sheet === false || !isset($sheet->sheetData)) {
            throw new \RuntimeException('Struktur XML pada file Excel (.xlsx) tidak dapat dibaca.');
        }

        $rows = [];

        foreach ($sheet->sheetData->row as $rowNode) {
            $rowCells = [];
            $maxColIndex = -1;
            $sequentialIndex = 0;

            foreach ($rowNode->c as $cell) {
                $ref = (string) ($cell['r'] ?? '');
                if ($ref !== '' && preg_match('/^([A-Z]+)/i', $ref, $colMatch)) {
                    $colIndex = $this->columnLettersToIndex($colMatch[1]);
                } else {
                    $colIndex = $sequentialIndex;
                }

                $sequentialIndex = $colIndex + 1;
                if ($colIndex > $maxColIndex) {
                    $maxColIndex = $colIndex;
                }

                $type = (string) ($cell['t'] ?? '');
                $value = '';

                if ($type === 's') {
                    $idx = (int) ($cell->v ?? -1);
                    $value = $sharedStrings[$idx] ?? '';
                } elseif ($type === 'inlineStr') {
                    if (isset($cell->is->t)) {
                        $value = (string) $cell->is->t;
                    } elseif (isset($cell->is->r)) {
                        foreach ($cell->is->r as $run) {
                            $value .= (string) ($run->t ?? '');
                        }
                    }
                } elseif ($type === 'b') {
                    $value = ((string) ($cell->v ?? '0')) === '1' ? '1' : '0';
                } elseif ($type === 'e') {
                    // Error formula Excel (#N/A, #REF!, #VALUE!) -> kosong (NULL)
                    $value = '';
                } else {
                    $value = (string) ($cell->v ?? '');
                    if ($value !== '' && is_numeric($value) && (str_contains($value, '.') || stripos($value, 'e') !== false)) {
                        $floatVal = (float) $value;
                        $value = rtrim(rtrim(sprintf('%.6F', $floatVal), '0'), '.');
                    }
                }

                $rowCells[$colIndex] = $value;
            }

            if ($maxColIndex < 0) {
                continue;
            }

            $orderedRow = [];
            for ($i = 0; $i <= $maxColIndex; $i++) {
                $orderedRow[] = $rowCells[$i] ?? '';
            }

            $rows[] = $orderedRow;
        }

        return $rows;
    }

    private function resolveXlsxSheetPaths(callable $readEntry): array
    {
        $fallback = [
            ['name' => 'sheet1', 'path' => 'xl/worksheets/sheet1.xml'],
        ];

        $workbookXml = $readEntry('xl/workbook.xml');
        $relsXml = $readEntry('xl/_rels/workbook.xml.rels');

        if ($workbookXml === false || $relsXml === false) {
            return $fallback;
        }

        $workbook = @simplexml_load_string($workbookXml);
        $rels = @simplexml_load_string($relsXml);

        if ($workbook === false || $rels === false || !isset($workbook->sheets->sheet)) {
            return $fallback;
        }

        $relTargets = [];
        foreach ($rels->Relationship as $rel) {
            $id = (string) ($rel['Id'] ?? '');
            $target = ltrim((string) ($rel['Target'] ?? ''), '/');
            if ($id !== '' && $target !== '') {
                $relTargets[$id] = str_starts_with($target, 'xl/') ? $target : 'xl/' . $target;
            }
        }

        $sheets = [];
        foreach ($workbook->sheets->sheet as $sheetNode) {
            $name = (string) ($sheetNode['name'] ?? '');
            $rAttributes = $sheetNode->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships');
            $relId = (string) ($rAttributes['id'] ?? '');

            if ($relId !== '' && isset($relTargets[$relId])) {
                $sheets[] = [
                    'name' => $name,
                    'path' => $relTargets[$relId],
                ];
            }
        }

        return !empty($sheets) ? $sheets : $fallback;
    }

    private function columnLettersToIndex(string $letters): int
    {
        $letters = strtoupper($letters);
        $index = 0;
        $length = strlen($letters);

        for ($i = 0; $i < $length; $i++) {
            $index = ($index * 26) + (ord($letters[$i]) - ord('A') + 1);
        }

        return $index - 1;
    }

    private function normalizeHeaderName(string $header, array $allowedColumns): string
    {
        $cleaned = $this->toUtf8($this->stripBom($header));
        $withoutUnits = (string) preg_replace('/\([^)]*\)/', '', $cleaned);
        $normalized = strtolower(trim($withoutUnits));
        $normalized = (string) preg_replace('/[^a-z0-9]+/', '_', $normalized);
        $normalized = trim((string) preg_replace('/_+/', '_', $normalized), '_');

        $normalized = (string) preg_replace(
            '/_(m_s|ms|km_h|kmh|mp|megapixel|g|gr|gram|min|menit|idr|rp|cm3|mm3|cm|mm|inch)$/',
            '',
            $normalized
        );

        $headerAliases = [
            'id_drone' => 'drone_id',
            'kode_drone' => 'drone_id',
            'nama' => 'name',
            'nama_drone' => 'name',
            'drone_name' => 'name',
            'merek' => 'brand',
            'merk' => 'brand',
            'harga' => 'price',
            'deskripsi' => 'description',
            'isi_paket' => 'in_the_box',
            'paket' => 'in_the_box',
            'jumlah_baterai' => 'battery_count',
            'baterai' => 'battery_count',
            'battery' => 'battery_count',
            'batteries' => 'battery_count',
            'weigth' => 'weight',
            'berat' => 'weight',
            'durasi_terbang' => 'flight_time',
            'waktu_terbang' => 'flight_time',
            'ukuran_sensor' => 'sensor_size',
            'sensor' => 'sensor_size',
            'photo_res' => 'photo_resolution',
            'pixel_size' => 'photo_resolution',
            'photo_megapixel' => 'photo_resolution',
            'camera_resolution' => 'photo_resolution',
            'resolusi_foto' => 'photo_resolution',
            'foto_resolusi' => 'photo_resolution',
            'video_res' => 'video_resolution',
            'resolusi_video' => 'video_resolution',
            'video_length' => 'video_length_pixel',
            'video_length_px' => 'video_length_pixel',
            'video_length_pixels' => 'video_length_pixel',
            'length_pixel' => 'video_length_pixel',
            'panjang_pixel' => 'video_length_pixel',
            'panjang_video' => 'video_length_pixel',
            'video_width' => 'video_width_pixel',
            'video_width_px' => 'video_width_pixel',
            'video_width_pixels' => 'video_width_pixel',
            'width_pixel' => 'video_width_pixel',
            'lebar_pixel' => 'video_width_pixel',
            'lebar_video' => 'video_width_pixel',
            'video_fps' => 'fps',
            'frame_rate' => 'fps',
            'framerate' => 'fps',
            'max_fps' => 'fps',
            'frames_per_second' => 'fps',
            'max_wind_speed_resistance' => 'max_wind_resistance',
            'max_win_resistance' => 'max_wind_resistance',
            'max_wind_res' => 'max_wind_resistance',
            'max_wind_speed' => 'max_wind_resistance',
            'wind_resistance' => 'max_wind_resistance',
            'wind_speed_resistance' => 'max_wind_resistance',
            'max_wind' => 'max_wind_resistance',
            'ketahanan_angin' => 'max_wind_resistance',
            'ketahanan_angin_maksimum' => 'max_wind_resistance',
            'max_flight_speed' => 'max_speed',
            'top_speed' => 'max_speed',
            'speed' => 'max_speed',
            'maks_speed' => 'max_speed',
            'kecepatan_maksimum' => 'max_speed',
            'kecepatan_maks' => 'max_speed',
            'google_support' => 'goggle_support',
            'googles_support' => 'goggle_support',
            'goggles_support' => 'goggle_support',
            'acro_mode' => 'manual_mode',
            'picture_profile' => 'log_profile',
            'quickshot' => 'quick_shot',
            'lowlight' => 'low_light',
            'low_light_mode' => 'low_light',
            'low_light_support' => 'low_light',
            'low_light_performance' => 'low_light',
            'production_year' => 'release_year',
            'tahun_rilis' => 'release_year',
            'tahun_produksi' => 'release_year',
            'volume_dimenssion' => 'volume_dimension',
            'volume_dimensions' => 'volume_dimension',
            'volume_dimensi' => 'volume_dimension',
            'volume' => 'volume_dimension',
            'dimension' => 'volume_dimension',
            'dimensions' => 'volume_dimension',
            'dimensi' => 'volume_dimension',
            'ukuran_volume' => 'volume_dimension',
        ];

        $mapped = $headerAliases[$normalized] ?? $normalized;

        if (in_array($mapped, $allowedColumns, true)) {
            return $mapped;
        }

        if (str_contains($mapped, 'fps') || str_contains($mapped, 'frame_rate') || str_contains($mapped, 'framerate')) {
            return 'fps';
        }
        if (str_contains($mapped, 'video') && (str_contains($mapped, 'length') || str_contains($mapped, 'panjang'))) {
            return 'video_length_pixel';
        }
        if (str_contains($mapped, 'video') && (str_contains($mapped, 'width') || str_contains($mapped, 'lebar'))) {
            return 'video_width_pixel';
        }
        if (str_contains($mapped, 'baterai') || str_contains($mapped, 'battery')) {
            return 'battery_count';
        }
        if (str_contains($mapped, 'wind') || str_contains($mapped, 'angin')) {
            return 'max_wind_resistance';
        }
        if (str_contains($mapped, 'speed') || str_contains($mapped, 'kecepatan')) {
            return 'max_speed';
        }
        if (
            !str_contains($mapped, 'video')
            && (str_contains($mapped, 'photo') || str_contains($mapped, 'pixel') || str_contains($mapped, 'foto'))
        ) {
            return 'photo_resolution';
        }
        if (str_contains($mapped, 'video')) {
            return 'video_resolution';
        }
        if (str_contains($mapped, 'volume')) {
            return 'volume_dimension';
        }
        if (str_contains($mapped, 'sensor')) {
            return 'sensor_size';
        }
        if (str_contains($mapped, 'goggle') || str_contains($mapped, 'google')) {
            return 'goggle_support';
        }
        if (str_contains($mapped, 'quick')) {
            return 'quick_shot';
        }
        if (str_contains($mapped, 'low_light') || str_contains($mapped, 'lowlight')) {
            return 'low_light';
        }

        return $mapped;
    }

    private function stripBom(string $text): string
    {
        return (string) preg_replace('/^\xEF\xBB\xBF/', '', $text);
    }

    private function toUtf8(string $text): string
    {
        if (mb_check_encoding($text, 'UTF-8')) {
            return $text;
        }

        return (string) mb_convert_encoding($text, 'UTF-8', 'Windows-1252, ISO-8859-1');
    }

    private function detectCsvDelimiter(string $line): string
    {
        $unquoted = (string) preg_replace('/"[^"]*"/', '', $line);
        $candidates = [',', ';', "\t"];
        $bestDelimiter = ',';
        $bestCount = -1;

        foreach ($candidates as $delimiter) {
            $count = substr_count($unquoted, $delimiter);
            if ($count > $bestCount) {
                $bestCount = $count;
                $bestDelimiter = $delimiter;
            }
        }

        return $bestDelimiter;
    }

    private function isEmptyMarker(string $value): bool
    {
        $normalized = strtolower(trim($value));

        return in_array(
            $normalized,
            ['', 'null', 'unknown', '-', '--', '—', '–', 'n/a', 'na', 'nan', '?', 'tidak diketahui'],
            true
        );
    }

    private function parseBooleanValue(string $value): ?int
    {
        $normalized = strtolower(trim($value));

        if (is_numeric($normalized)) {
            return (float) $normalized > 0 ? 1 : 0;
        }

        if (in_array(
            $normalized,
            ['true', 'yes', 'ya', 'y', 'ada', 'tersedia', 'supported', 'support', 'available', 'v', '✓'],
            true
        )) {
            return 1;
        }

        if (in_array(
            $normalized,
            ['false', 'no', 'tidak', 'tdk', 'n', 'none', 'tidak ada', 'tidak tersedia', 'not supported', 'unavailable', 'x'],
            true
        )) {
            return 0;
        }

        return null;
    }

    private function parseNumericValue(string $value, bool $isPrice = false): ?float
    {
        $cleaned = trim($value);

        $cleaned = (string) preg_replace('/\([^)]*\)/', '', $cleaned);
        $cleaned = (string) preg_replace('/^(rp\.?|idr)\s*/i', '', $cleaned);
        $cleaned = (string) preg_replace('/\s*(gram|gr|g|m\/s|km\/h|min|menit|mins|minutes|unit|tahun)$/i', '', $cleaned);
        $cleaned = str_replace(' ', '', $cleaned);

        if ($cleaned === '') {
            return null;
        }

        if (preg_match('/-?\d[\d.,]*/', $cleaned, $match)) {
            $cleaned = $match[0];
        } else {
            return null;
        }

        $hasDot = str_contains($cleaned, '.');
        $hasComma = str_contains($cleaned, ',');

        if ($hasDot && $hasComma) {
            if (strrpos($cleaned, ',') > strrpos($cleaned, '.')) {
                $cleaned = str_replace('.', '', $cleaned);
                $cleaned = str_replace(',', '.', $cleaned);
            } else {
                $cleaned = str_replace(',', '', $cleaned);
            }
        } elseif ($hasComma) {
            if (preg_match('/^\d{1,3}(,\d{3})+$/', $cleaned)) {
                $cleaned = str_replace(',', '', $cleaned);
            } else {
                $cleaned = str_replace(',', '.', $cleaned);
            }
        } elseif ($hasDot) {
            if (
                preg_match('/^\d{1,3}(\.\d{3}){2,}$/', $cleaned)
                || ($isPrice && preg_match('/^\d{1,3}\.\d{3}$/', $cleaned))
            ) {
                $cleaned = str_replace('.', '', $cleaned);
            }
        }

        if ($cleaned === '' || !is_numeric($cleaned)) {
            return null;
        }

        return (float) $cleaned;
    }


    // public function indexManageCategory()
    // {

    // }
    
    public function addCategory()
    {

    }

    public function editCategory()
    {

    }

    public function deleteCategory()
    {
        
    }
}
