<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BooleanCriteriaSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        $attributes = [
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

        foreach ($attributes as $attribute) {
            DB::table('boolean_criteria')->updateOrInsert(
                ['attribute' => $attribute],
                [
                    'value' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]
            );
        }
    }
}
