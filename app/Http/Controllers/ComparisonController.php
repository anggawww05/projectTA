<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Drone;
use App\Services\RuleBasedService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class ComparisonController extends Controller
{
    public function index(Request $request, RuleBasedService $ruleBasedService)
    {
        $droneOptions = Drone::query()
            ->orderBy('name')
            ->get(['id', 'name', 'brand', 'price']);

        $categories = Schema::hasTable('categories')
            ? Category::query()->orderBy('id')->get(['id', 'name'])
            : collect();

        $droneOneId = $request->query('drone_1');
        $droneTwoId = $request->query('drone_2');
        $categoryId = $request->query('category_id');

        $selectedCategoryId = $categoryId && $categories->contains('id', (int) $categoryId)
            ? (int) $categoryId
            : ($categories->first()?->id ?? null);

        $compared = [null, null];
        $insightsByCategory = [];

        if (
            $droneOneId !== null
            && $droneTwoId !== null
            && is_numeric($droneOneId)
            && is_numeric($droneTwoId)
            && (int) $droneOneId !== (int) $droneTwoId
        ) {
            $query = Drone::query()->whereIn('id', [(int) $droneOneId, (int) $droneTwoId]);
            if (Schema::hasTable('drone_images')) {
                $query->with('images');
            }

            $found = $query->get()->keyBy('id');
            $d1 = $found->get((int) $droneOneId);
            $d2 = $found->get((int) $droneTwoId);

            if ($d1 && $d2) {
                $compared = [
                    $this->formatDroneForComparison($d1),
                    $this->formatDroneForComparison($d2),
                ];

                // Evaluasi insight True/False untuk seluruh kategori agar pindah kategori di UI instan
                foreach ($categories as $cat) {
                    $eval1 = $ruleBasedService->evaluateDrone($d1, $cat->id);
                    $eval2 = $ruleBasedService->evaluateDrone($d2, $cat->id);

                    $rulesCount = max(count($eval1['rules'] ?? []), count($eval2['rules'] ?? []));
                    $pairedRules = [];

                    for ($i = 0; $i < $rulesCount; $i++) {
                        $r1 = $eval1['rules'][$i] ?? null;
                        $r2 = $eval2['rules'][$i] ?? null;

                        $pairedRules[] = [
                            'label' => $r1['label'] ?? $r2['label'] ?? '-',
                            'points' => $r1['points'] ?? $r2['points'] ?? 0,
                            'drone_1' => $r1['status'] ?? 'unknown',
                            'drone_2' => $r2['status'] ?? 'unknown',
                        ];
                    }

                    $insightsByCategory[(string) $cat->id] = [
                        'category_id' => $cat->id,
                        'category' => $cat->name,
                        'drone_1' => [
                            'score' => $eval1['score'],
                            'maxScore' => $eval1['maxScore'],
                            'percentage' => $eval1['percentage'],
                        ],
                        'drone_2' => [
                            'score' => $eval2['score'],
                            'maxScore' => $eval2['maxScore'],
                            'percentage' => $eval2['percentage'],
                        ],
                        'rules' => $pairedRules,
                    ];
                }
            }
        }

        return Inertia::render('guest/comparison', [
            'droneOptions' => $droneOptions,
            'categories' => $categories,
            'selected' => [
                'drone_1' => $droneOneId ? (string) $droneOneId : '',
                'drone_2' => $droneTwoId ? (string) $droneTwoId : '',
                'category_id' => $selectedCategoryId ? (string) $selectedCategoryId : '',
            ],
            'comparedDrones' => ($compared[0] && $compared[1]) ? $compared : null,
            'insightsByCategory' => $insightsByCategory,
        ]);
    }

    private function formatDroneForComparison(Drone $drone): array
    {
        return [
            'id' => $drone->id,
            'name' => $drone->name,
            'brand' => $drone->brand,
            'price' => is_numeric($drone->price) ? (float) $drone->price : null,
            'image' => $this->resolvePrimaryImage($drone),
            'in_the_box' => $drone->in_the_box,
            'specs' => [
                'brand' => $drone->brand ?: null,
                'weight' => $drone->weight !== null ? "{$drone->weight} g" : null,
                'flight_time' => $drone->flight_time !== null ? "{$drone->flight_time} menit" : null,
                'max_speed' => $drone->max_speed !== null ? "{$drone->max_speed} m/s" : null,
                'max_wind_resistance' => $drone->max_wind_resistance !== null ? "{$drone->max_wind_resistance} m/s" : null,
                'sensor_size' => $this->nonEmpty($drone->sensor_size),
                'photo_resolution' => $this->nonEmpty($drone->photo_resolution),
                'video_resolution' => $this->formatVideoSpec($drone),
                'battery_count' => $drone->battery_count !== null ? "{$drone->battery_count} unit" : null,
                'release_year' => $drone->release_year !== null ? (string) $drone->release_year : null,
                'volume_dimension' => $this->nonEmpty($drone->volume_dimension),
                'propeller_guard' => $this->nullableBool($drone->propeller_guard),
                'goggle_support' => $this->nullableBool($drone->goggle_support),
                'manual_mode' => $this->nullableBool($drone->manual_mode),
                'log_profile' => $this->nullableBool($drone->log_profile),
                'active_track' => $this->nullableBool($drone->active_track),
                'gesture_control' => $this->nullableBool($drone->gesture_control),
                'quick_shot' => $this->nullableBool($drone->quick_shot),
                'hyperlapse' => $this->nullableBool($drone->hyperlapse),
                'low_light' => $this->nullableBool($drone->low_light),
            ],
        ];
    }

    private function resolvePrimaryImage(Drone $drone): ?string
    {
        if ($drone->relationLoaded('images') && $drone->images->isNotEmpty()) {
            foreach ($drone->images as $img) {
                $url = trim((string) ($img->image_url ?? ''));
                if ($url === '') {
                    continue;
                }
                if (
                    str_starts_with($url, 'http://')
                    || str_starts_with($url, 'https://')
                    || str_starts_with($url, '/')
                ) {
                    return $url;
                }
                return '/' . ltrim($url, '/');
            }
        }

        return null;
    }

    private function formatVideoSpec(Drone $drone): ?string
    {
        $lengthPx = trim((string) ($drone->video_length_pixel ?? ''));
        $widthPx = trim((string) ($drone->video_width_pixel ?? ''));
        $fps = trim((string) ($drone->fps ?? ''));
        $rawRes = trim((string) ($drone->video_resolution ?? ''));

        if ($lengthPx !== '' && $widthPx !== '') {
            $base = "{$lengthPx}x{$widthPx}";
            return $fps !== '' ? "{$base} / {$fps} fps" : $base;
        }

        return $rawRes !== '' ? $rawRes : null;
    }

    // private function formatDimensionSpec(Drone $drone): ?string
    // {
    //     $lengthPx = trim((string) ($drone->length_pixel ?? ''));
    //     $widthPx = trim((string) ($drone->width_pixel ?? ''));
    //     $heightPx = trim((string) ($drone->height_pixel ?? ''));
    //     $rawRes = trim((string) ($drone->video_resolution ?? ''));

    //     if ($lengthPx !== '' && $widthPx !== '' && $heightPx !== '') {
    //         $base = "{$lengthPx}x{$widthPx}x{$heightPx}";
    //         return $fps !== '' ? "{$base} / {$fps} fps" : $base;
    //     }

    //     return $rawRes !== '' ? $rawRes : null;
    // }

    private function nonEmpty(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $text = trim((string) $value);
        return $text === '' ? null : $text;
    }

    private function nullableBool(mixed $value): ?bool
    {
        if ($value === null || $value === '') {
            return null;
        }
        return (bool) $value;
    }
}
