<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Criteria;
use App\Models\Drone;
use App\Services\FilterService;
use App\Services\RuleBasedService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class RecommendationController extends Controller
{
    public function index()
    {
        $categories = Category::query()->orderBy('id')->get(['id', 'name']);

        $criteriaByCategory = [];
        if (Schema::hasTable('criteria') && Schema::hasColumn('criteria', 'category_id')) {
            $rows = Criteria::query()
                ->orderBy('category_id')
                ->orderBy('id')
                ->get(['id', 'category_id', 'name', 'attribute', 'type', 'weight']);

            foreach ($rows as $row) {
                $attr = trim((string) ($row->attribute ?? ''));
                if ($attr === '' || !is_numeric($row->weight) || (float) $row->weight <= 0) {
                    continue;
                }

                $catKey = (string) $row->category_id;
                $criteriaByCategory[$catKey][] = [
                    'id' => $row->id,
                    'name' => $row->name,
                    'attribute' => $attr,
                    'type' => strtolower((string) $row->type),
                    'weight' => (float) $row->weight,
                ];
            }
        }

        return Inertia::render('guest/recommendation', [
            'categories' => $categories,
            'criteriaByCategory' => $criteriaByCategory,
        ]);
    }

    public function result(Request $request, FilterService $filterService)
    {
        $validated = $request->validate([
            'category_id' => 'required|integer|exists:categories,id',
            'max_price' => 'required|numeric|min:1',
            'weights' => 'nullable|array',
            'weights.*' => 'numeric|min:0|max:100',
        ]);

        $category = Category::findOrFail($validated['category_id']);
        $customWeights = !empty($validated['weights']) ? $validated['weights'] : null;

        $computed = $filterService->generateWithProcess(
            (int) $validated['category_id'],
            (float) $validated['max_price'],
            $customWeights
        );

        $results = $computed['results'];

        $dronesById = $this->loadDronesWithImages(array_column($results, 'drone_id'));

        $results = array_map(function (array $item) use ($dronesById) {
            $drone = $dronesById->get($item['drone_id']);
            $item['image'] = $this->resolvePrimaryImage($drone);
            return $item;
        }, $results);

        return Inertia::render('guest/result', [
            'recommendations' => $results,
            'processData' => $computed['process'],
            'inputInfo' => [
                'category_id' => $category->id,
                'category' => $category->name,
                'max_price' => (float) $validated['max_price'],
            ],
        ]);
    }

    public function detail(
        Request $request,
        RuleBasedService $ruleBasedService,
        FilterService $filterService
    ) {
        $droneId = $request->query('drone_id');
        $categoryId = $request->query('category_id');
        $maxPrice = $request->query('max_price');

        $droneQuery = Drone::query();
        if (Schema::hasTable('drone_images')) {
            $droneQuery->with('images');
        }

        $drone = $droneId
            ? $droneQuery->find($droneId)
            : $droneQuery->orderBy('id')->first();

        if (!$drone) {
            return Inertia::render('guest/detailproduct', [
                'drone' => null,
                'photos' => null,
                'specs' => null,
                'ruleEvaluation' => null,
                'relatedDrones' => [],
                'context' => [
                    'category_id' => null,
                    'max_price' => null,
                ],
            ]);
        }

        $category = $categoryId
            ? Category::find($categoryId)
            : (Category::find(2) ?? Category::orderBy('id')->first());

        $marcosScore = null;
        $rank = null;

        if ($category && $maxPrice !== null && is_numeric($maxPrice) && (float) $maxPrice > 0) {
            try {
                $filtered = $filterService->generate($category->id, (float) $maxPrice);
                foreach ($filtered as $item) {
                    if ((int) ($item['drone_id'] ?? 0) === (int) $drone->id) {
                        $marcosScore = $item['marcos_score'] ?? null;
                        $rank = $item['rank'] ?? null;
                        break;
                    }
                }
            } catch (\Throwable $e) {
                $marcosScore = null;
            }
        }

        $ruleEvaluation = $category
            ? $ruleBasedService->evaluateDrone($drone, $category->id)
            : null;

        $relatedDrones = [];

        if ($category) {
            $allRuleScores = $ruleBasedService->calculate($category->id);
            $dronesById = $this->loadDronesWithImages();

            $relatedDrones = collect($allRuleScores)
                ->filter(fn (array $item) => (int) $item['drone_id'] !== (int) $drone->id)
                ->sortByDesc('percentage')
                ->take(12)
                ->map(function (array $item) use ($dronesById) {
                    $record = $dronesById->get($item['drone_id']);

                    return [
                        'id' => $item['drone_id'],
                        'drone_id' => $item['drone_id'],
                        'name' => $item['name'],
                        'price' => is_numeric($item['price']) ? (float) $item['price'] : null,
                        'percentage' => round((float) $item['percentage'], 1),
                        'image' => $this->resolvePrimaryImage($record),
                    ];
                })
                ->values()
                ->all();
        }

        $photos = $this->buildPhotos($drone);
        $mainImage = $photos[0]['src'] ?? null;

        $videoLabel = $this->formatVideoSpec($drone);

        $specs = [
            [
                'label' => 'Berat',
                'value' => $drone->weight !== null ? "{$drone->weight} gram" : null,
            ],
            [
                'label' => 'Durasi Terbang',
                'value' => $drone->flight_time !== null ? "{$drone->flight_time} menit" : null,
            ],
            [
                'label' => 'Kecepatan Maksimum',
                'value' => $drone->max_speed !== null ? "{$drone->max_speed} m/s" : null,
            ],
            [
                'label' => 'Ketahanan Angin Maksimum',
                'value' => $drone->max_wind_resistance !== null ? "{$drone->max_wind_resistance} m/s" : null,
            ],
            [
                'label' => 'Ukuran Sensor',
                'value' => $drone->sensor_size !== null && trim((string) $drone->sensor_size) !== ''
                    ? (string) $drone->sensor_size
                    : null,
            ],
            [
                'label' => 'Resolusi Foto',
                'value' => $drone->photo_resolution !== null && trim((string) $drone->photo_resolution) !== ''
                    ? (string) $drone->photo_resolution
                    : null,
            ],
            [
                'label' => 'Resolusi Video',
                'value' => $videoLabel,
            ],
            [
                'label' => 'Jumlah Baterai',
                'value' => $drone->battery_count !== null ? "{$drone->battery_count} unit" : null,
            ],
            [
                'label' => 'Tahun Rilis',
                'value' => $drone->release_year !== null ? (string) $drone->release_year : null,
            ],
            [
                'label' => 'Volume / Dimensi',
                'value' => $drone->volume_dimension !== null && trim((string) $drone->volume_dimension) !== ''
                    ? (string) $drone->volume_dimension
                    : null,
            ],
            [
                'label' => 'Propeller Guard',
                'value' => $this->formatBooleanSpec($drone->propeller_guard),
            ],
            [
                'label' => 'Goggle Support',
                'value' => $this->formatBooleanSpec($drone->goggle_support),
            ],
            [
                'label' => 'Manual Mode',
                'value' => $this->formatBooleanSpec($drone->manual_mode),
            ],
            [
                'label' => 'Log Profile',
                'value' => $this->formatBooleanSpec($drone->log_profile),
            ],
            [
                'label' => 'Active Track',
                'value' => $this->formatBooleanSpec($drone->active_track),
            ],
            [
                'label' => 'Gesture Control',
                'value' => $this->formatBooleanSpec($drone->gesture_control),
            ],
            [
                'label' => 'Quick Shot',
                'value' => $this->formatBooleanSpec($drone->quick_shot),
            ],
            [
                'label' => 'Hyperlapse',
                'value' => $this->formatBooleanSpec($drone->hyperlapse),
            ],
            [
                'label' => 'Low Light',
                'value' => $this->formatBooleanSpec($drone->low_light),
            ],
        ];

        return Inertia::render('guest/detailproduct', [
            'drone' => [
                'id' => $drone->id,
                'drone_id' => $drone->drone_id,
                'name' => $drone->name,
                'brand' => $drone->brand,
                'price' => is_numeric($drone->price) ? (float) $drone->price : null,
                'description' => $drone->description,
                'in_the_box' => $drone->in_the_box,
                'image' => $mainImage,
                'marcos_score' => $marcosScore,
                'rank' => $rank,
            ],
            'photos' => $photos,
            'specs' => $specs,
            'ruleEvaluation' => $ruleEvaluation,
            'relatedDrones' => $relatedDrones,
            'context' => [
                'category_id' => $category?->id,
                'max_price' => is_numeric($maxPrice) ? (float) $maxPrice : null,
            ],
        ]);
    }

    public function rulebasedResult(Request $request, RuleBasedService $rulebasedService)
    {
        $validate = $request->validate([
            'category_id' => 'required|integer|exists:categories,id',
        ]);

        $category = Category::findOrFail($validate['category_id']);

        $results = $rulebasedService->calculateWithDetails(
            (int) $validate['category_id']
        );

        $results = collect($results)
            ->sortByDesc('percentage')
            ->values()
            ->all();

        return Inertia::render('guest/temp', [
            'recommendations' => $results,
            'category' => $category->name,
        ]);
    }

    private function loadDronesWithImages(?array $ids = null)
    {
        $query = Drone::query();

        if (Schema::hasTable('drone_images')) {
            $query->with('images');
        }

        if ($ids !== null) {
            if (empty($ids)) {
                return collect();
            }
            $query->whereIn('id', $ids);
        }

        return $query->get()->keyBy('id');
    }

    private function resolvePrimaryImage(?Drone $drone): ?string
    {
        if (!$drone) {
            return null;
        }

        if ($drone->relationLoaded('images') && $drone->images->isNotEmpty()) {
            foreach ($drone->images as $img) {
                $normalized = $this->normalizeImage($img->image_url ?? null);
                if ($normalized !== null) {
                    return $normalized;
                }
            }
        }

        return null;
    }

    private function buildPhotos(Drone $drone): array
    {
        $variants = ['teal', 'forest', 'sage', 'teal-alt'];
        $labels = ['Foto Utama', 'Tampak Samping', 'Tampak Atas', 'Detail Kamera'];

        $imageUrls = [];
        if ($drone->relationLoaded('images') && $drone->images->isNotEmpty()) {
            foreach ($drone->images as $img) {
                $normalized = $this->normalizeImage($img->image_url ?? null);
                if ($normalized !== null) {
                    $imageUrls[] = $normalized;
                }
            }
        }

        if (!empty($imageUrls)) {
            $photos = [];
            foreach ($imageUrls as $index => $url) {
                $photos[] = [
                    'id' => $index === 0 ? 'main' : 'photo-' . ($index + 1),
                    'label' => $labels[$index] ?? ('Foto ' . ($index + 1)),
                    'isMain' => $index === 0,
                    'src' => $url,
                    'variant' => $variants[$index % count($variants)],
                ];
            }

            return $photos;
        }

        return [
            [
                'id' => 'main',
                'label' => 'Foto Utama',
                'isMain' => true,
                'src' => null,
                'variant' => 'teal',
            ],
            [
                'id' => 'side',
                'label' => 'Tampak Samping',
                'isMain' => false,
                'src' => null,
                'variant' => 'forest',
            ],
            [
                'id' => 'top',
                'label' => 'Tampak Atas',
                'isMain' => false,
                'src' => null,
                'variant' => 'sage',
            ],
            [
                'id' => 'camera',
                'label' => 'Detail Kamera',
                'isMain' => false,
                'src' => null,
                'variant' => 'teal-alt',
            ],
        ];
    }

    private function formatVideoSpec(Drone $drone): ?string
    {
        $lengthPx = trim((string) ($drone->video_length_pixel ?? ''));
        $widthPx = trim((string) ($drone->video_width_pixel ?? ''));
        $fps = trim((string) ($drone->fps ?? ''));
        $rawRes = trim((string) ($drone->video_resolution ?? ''));

        if ($lengthPx !== '' && $widthPx !== '') {
            $base = "{$lengthPx}x{$widthPx}";
            return $fps !== '' ? "{$base} @ {$fps} fps" : $base;
        }

        if ($rawRes !== '') {
            return $rawRes;
        }

        return null;
    }

    private function normalizeImage(?string $path): ?string
    {
        if ($path === null || trim($path) === '') {
            return null;
        }

        $trimmed = trim($path);

        if (
            str_starts_with($trimmed, 'http://')
            || str_starts_with($trimmed, 'https://')
            || str_starts_with($trimmed, '/')
        ) {
            return $trimmed;
        }

        return '/' . ltrim($trimmed, '/');
    }

    private function formatBooleanSpec(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (bool) $value ? 'Tersedia' : 'Tidak tersedia';
    }
}
