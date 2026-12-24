<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CriteriaSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        // Definisi kriteria & tipe (cost/benefit) per 4 kategori:
        // 1 = Hobi Pemula, 2 = Travel, 3 = Professional, 4 = Aksi
        // Bobot awal diset 1 terlebih dahulu agar mudah disesuaikan per kategori nanti
        $baseCriteria = [
            ['name' => 'Price',                     'attribute' => 'price',               'type' => 'cost'],
            ['name' => 'Weight',                    'attribute' => 'weight',              'type' => 'cost'],
            ['name' => 'Flight Time',               'attribute' => 'flight_time',         'type' => 'benefit'],
            ['name' => 'Sensor Size',               'attribute' => 'sensor_size',         'type' => 'benefit'],
            ['name' => 'Photo Resolution',          'attribute' => 'photo_resolution',    'type' => 'benefit'],
            ['name' => 'Video Resolution',          'attribute' => 'video_resolution',    'type' => 'benefit'],
            ['name' => 'Max Wind Speed Resistance', 'attribute' => 'max_wind_resistance', 'type' => 'benefit'],
            ['name' => 'Max Speed',                 'attribute' => 'max_speed',           'type' => 'benefit'],
            ['name' => 'Release Year',              'attribute' => 'release_year',        'type' => 'benefit'],
            ['name' => 'Volume Dimension',          'attribute' => 'volume_dimension',    'type' => 'cost'],
            ['name' => 'Battery Count',             'attribute' => 'battery_count',    'type' => 'cost'],
        ];

        // Bobot per kategori (sementara 1 semua — tinggal ubah sesuai prioritas tiap kategori)
        $weightsByCategory = [
            1 => [ // Hobi Pemula
                'price' => 1, 'weight' => 1, 'flight_time' => 1, 'sensor_size' => 1, 'photo_resolution' => 1,
                'video_resolution' => 1, 'max_wind_resistance' => 1, 'max_speed' => 1, 'release_year' => 1, 'volume_dimension' => 1, 'battery_count' => 1,
            ],
            2 => [ // Travel
                'price' => 1, 'weight' => 1, 'flight_time' => 1, 'sensor_size' => 1, 'photo_resolution' => 1,
                'video_resolution' => 1, 'max_wind_resistance' => 1, 'max_speed' => 1, 'release_year' => 1, 'volume_dimension' => 1, 'battery_count' => 1,
            ],
            3 => [ // Professional
                'price' => 1, 'weight' => 1, 'flight_time' => 1, 'sensor_size' => 1, 'photo_resolution' => 1,
                'video_resolution' => 1, 'max_wind_resistance' => 1, 'max_speed' => 1, 'release_year' => 1, 'volume_dimension' => 1, 'battery_count' => 1,
            ],
            4 => [ // Aksi / FPV
                'price' => 1, 'weight' => 1, 'flight_time' => 1, 'sensor_size' => 1, 'photo_resolution' => 1,
                'video_resolution' => 1, 'max_wind_resistance' => 1, 'max_speed' => 1, 'release_year' => 1, 'volume_dimension' => 1, 'battery_count' => 1,
            ],
        ];

        foreach ($weightsByCategory as $categoryId => $weights) {
            foreach ($baseCriteria as $item) {
                $attr = $item['attribute'];

                DB::table('criteria')->updateOrInsert(
                    [
                        'category_id' => $categoryId,
                        'attribute' => $attr,
                    ],
                    [
                        'name' => $item['name'],
                        'type' => $item['type'],
                        'weight' => $weights[$attr] ?? 1,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]
                );
            }
        }
    }
}