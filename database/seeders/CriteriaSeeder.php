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
            ['name' => 'Battery Count',             'attribute' => 'battery_count',       'type' => 'benefit'],
        ];

        // Bobot per kategori dalam persen (total masing-masing kategori = 100%)
        $weightsByCategory = [
            1 => [ // Hobi Pemula
                'price' => 25,
                'weight' => 15,
                'flight_time' => 5,
                'sensor_size' => 5,
                'photo_resolution' => 5,
                'video_resolution' => 5,
                'max_wind_resistance' => 5,
                'max_speed' => 5,
                'release_year' => 5,
                'volume_dimension' => 10,
                'battery_count' => 15,
            ],
            2 => [ // Travel
                'price' => 5,
                'weight' => 20,
                'flight_time' => 15,
                'sensor_size' => 5,
                'photo_resolution' => 10,
                'video_resolution' => 10,
                'max_wind_resistance' => 5,
                'max_speed' => 5,
                'release_year' => 5,
                'volume_dimension' => 5,
                'battery_count' => 15,
            ],
            3 => [ // Professional
                'price' => 5,
                'weight' => 5,
                'flight_time' => 5,
                'sensor_size' => 15,
                'photo_resolution' => 10,
                'video_resolution' => 15,
                'max_wind_resistance' => 15,
                'max_speed' => 5,
                'release_year' => 5,
                'volume_dimension' => 5,
                'battery_count' => 15,
            ],
            4 => [ // Aksi
                'price' => 5,
                'weight' => 5,
                'flight_time' => 5,
                'sensor_size' => 10,
                'photo_resolution' => 10,
                'video_resolution' => 10,
                'max_wind_resistance' => 10,
                'max_speed' => 20,
                'release_year' => 5,
                'volume_dimension' => 5,
                'battery_count' => 15,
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