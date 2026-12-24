<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RuleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $operatorOptions = [
            ['value' => '<=', 'label' => '<= (Kurang dari atau sama dengan)'],
            ['value' => '>=', 'label' => '>= (Lebih dari atau sama dengan)'],
            ['value' => '=', 'label' => '= (Sama dengan)'],
            ['value' => '<', 'label' => '< (Kurang dari)'],
            ['value' => '>', 'label' => '> (Lebih dari)'],
            ['value' => '!=', 'label' => '!= (Tidak sama dengan)'],
        ];

        foreach ($operatorOptions as $operator) {
            DB::table('operator_options')->updateOrInsert(
                ['value' => $operator['value']],
                [
                    'label' => $operator['label'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]
            );
        }

        $poinOptions = [1, 2, 3, 4, 5];

        foreach ($poinOptions as $poin) {
            DB::table('poin_options')->updateOrInsert(
                ['value' => $poin],
                [
                    'created_at' => $now,
                    'updated_at' => $now,
                ]
            );
        }
    }
}
