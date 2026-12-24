<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RuleBasedSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        // Ambil mapping ID dari tabel referensi
        $operators = DB::table('operator_options')->pluck('id', 'value');
        $poins = DB::table('poin_options')->pluck('id', 'value');
        $booleanCriterias = DB::table('boolean_criteria')->pluck('id', 'attribute');

        $numericCriterias = DB::table('criteria')
            ->get(['id', 'category_id', 'attribute'])
            ->mapWithKeys(fn ($row) => ["{$row->category_id}:{$row->attribute}" => $row->id]);

        // Definisi aturan Rule-Based untuk 4 kategori
        // Nilai yang belum ditentukan (kosong) sementara diisi '0'
        $rules = [
            // =====================================================
            // Kategori 1: Hobi Pemula
            // =====================================================
            [
                'category_id' => 1,
                'kind' => 'numeric',
                'attribute' => 'price',
                'operator' => '<=',
                'value' => '5000000',
                'poin' => 5,
            ],
            [
                'category_id' => 1,
                'kind' => 'numeric',
                'attribute' => 'weight',
                'operator' => '<=',
                'value' => '300',
                'poin' => 3,
            ],
            [
                'category_id' => 1,
                'kind' => 'boolean',
                'attribute' => 'propeller_guard',
                'operator' => '=',
                'value' => '1',
                'poin' => 4,
            ],
            [
                'category_id' => 1,
                'kind' => 'numeric',
                'attribute' => 'volume_dimension',
                'operator' => '<=',
                'value' => '0',
                'poin' => 3,
            ],
            [
                'category_id' => 1,
                'kind' => 'boolean',
                'attribute' => 'active_track',
                'operator' => '=',
                'value' => '1',
                'poin' => 1,
            ],

            // =====================================================
            // Kategori 2: Travel
            // =====================================================
            [
                'category_id' => 2,
                'kind' => 'numeric',
                'attribute' => 'weight',
                'operator' => '<=',
                'value' => '250',
                'poin' => 5,
            ],
            [
                'category_id' => 2,
                'kind' => 'numeric',
                'attribute' => 'battery_count',
                'operator' => '>=',
                'value' => '3',
                'poin' => 4,
            ],
            [
                'category_id' => 2,
                'kind' => 'numeric',
                'attribute' => 'flight_time',
                'operator' => '>=',
                'value' => '25',
                'poin' => 3,
            ],
            [
                'category_id' => 2,
                'kind' => 'boolean',
                'attribute' => 'active_track',
                'operator' => '=',
                'value' => '1',
                'poin' => 4,
            ],
            [
                'category_id' => 2,
                'kind' => 'numeric',
                'attribute' => 'video_resolution',
                'operator' => '>=',
                'value' => '1080',
                'poin' => 4,
            ],
            [
                'category_id' => 2,
                'kind' => 'boolean',
                'attribute' => 'gesture_control',
                'operator' => '=',
                'value' => '1',
                'poin' => 4,
            ],
            [
                'category_id' => 2,
                'kind' => 'boolean',
                'attribute' => 'quick_shot',
                'operator' => '=',
                'value' => '1',
                'poin' => 4,
            ],
            [
                'category_id' => 2,
                'kind' => 'boolean',
                'attribute' => 'hyperlapse',
                'operator' => '=',
                'value' => '1',
                'poin' => 4,
            ],

            // =====================================================
            // Kategori 3: Professional
            // =====================================================
            [
                'category_id' => 3,
                'kind' => 'boolean',
                'attribute' => 'log_profile',
                'operator' => '=',
                'value' => '1',
                'poin' => 5,
            ],
            [
                'category_id' => 3,
                'kind' => 'numeric',
                'attribute' => 'max_wind_resistance',
                'operator' => '>=',
                'value' => '10',
                'poin' => 4,
            ],
            [
                'category_id' => 3,
                'kind' => 'boolean',
                'attribute' => 'low_light',
                'operator' => '=',
                'value' => '1',
                'poin' => 5,
            ],
            [
                'category_id' => 3,
                'kind' => 'numeric',
                'attribute' => 'sensor_size',
                'operator' => '>=',
                'value' => '1',
                'poin' => 4,
            ],
            [
                'category_id' => 3,
                'kind' => 'numeric',
                'attribute' => 'video_resolution',
                'operator' => '>=',
                'value' => '4K60',
                'poin' => 4,
            ],

            // =====================================================
            // Kategori 4: Aksi / FPV
            // =====================================================
            [
                'category_id' => 4,
                'kind' => 'numeric',
                'attribute' => 'max_speed',
                'operator' => '>=',
                'value' => '20',
                'poin' => 5,
            ],
            [
                'category_id' => 4,
                'kind' => 'boolean',
                'attribute' => 'manual_mode',
                'operator' => '=',
                'value' => '1',
                'poin' => 4,
            ],
            [
                'category_id' => 4,
                'kind' => 'boolean',
                'attribute' => 'goggle_support',
                'operator' => '=',
                'value' => '1',
                'poin' => 5,
            ],
            [
                'category_id' => 4,
                'kind' => 'boolean',
                'attribute' => 'battery_count',
                'operator' => '>=',
                'value' => '1',
                'poin' => 3,
            ],
        ];

        foreach ($rules as $item) {
            $isBoolean = $item['kind'] === 'boolean';

            $criteriaId = $isBoolean
                ? null
                : ($numericCriterias["{$item['category_id']}:{$item['attribute']}"] ?? null);

            $booleanCriteriaId = $isBoolean
                ? ($booleanCriterias[$item['attribute']] ?? null)
                : null;

            DB::table('rules')->updateOrInsert(
                [
                    'category_id' => $item['category_id'],
                    'criteria_id' => $criteriaId,
                    'boolean_criteria_id' => $booleanCriteriaId,
                ],
                [
                    'operator_option_id' => $operators[$item['operator']] ?? null,
                    'poin_option_id' => $poins[$item['poin']] ?? null,
                    'value' => $item['value'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]
            );
        }
    }
}