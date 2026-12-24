<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Drone;

class FilterService
{
    public function __construct(
        private RuleBasedService $ruleBasedService,
        private MarcosService $marcosService
    ) {}

    public function generate(int $categoryId, float $maxPrice, ?array $customWeights = null): array
    {
        $computed = $this->generateWithProcess($categoryId, $maxPrice, $customWeights);

        return $computed['results'];
    }

    /**
     * Menjalankan alur lengkap:
     * Rule-Based -> Filter Threshold & Harga -> MARCOS -> Rank Aggregation (Mean Rank)
     * sekaligus mengembalikan rincian data setiap tahap untuk transparansi perhitungan.
     */
    public function generateWithProcess(
        int $categoryId,
        float $maxPrice,
        ?array $customWeights = null
    ): array {
        $category = Category::findOrFail($categoryId);
        $threshold = (float) $category->threshold;

        $ruleResults = $this->ruleBasedService->calculate($categoryId);
        $dronePrices = Drone::whereIn('id', array_column($ruleResults, 'drone_id'))
            ->pluck('price', 'id');

        $ruleBasedRows = [];
        $filteredResults = [];

        foreach ($ruleResults as $result) {
            $price = $dronePrices->get($result['drone_id']);
            $hasValidPrice = $price !== null && is_numeric($price);
            $passedThreshold = (float) $result['percentage'] >= $threshold;
            $passedBudget = $hasValidPrice && (float) $price <= $maxPrice;
            $passedAll = $passedThreshold && $passedBudget;

            $ruleBasedRows[] = [
                'drone_id' => $result['drone_id'],
                'name' => $result['name'],
                'price' => $hasValidPrice ? (float) $price : null,
                'score' => $result['score'],
                'max_score' => $result['max_score'],
                'percentage' => $result['percentage'],
                'passed_threshold' => $passedThreshold,
                'passed_budget' => $passedBudget,
                'passed_all' => $passedAll,
            ];

            if ($passedAll) {
                $filteredResults[] = $result;
            }
        }

        // Urutkan tampilan tabel Rule-Based berdasarkan persentase tertinggi
        usort(
            $ruleBasedRows,
            fn ($a, $b) => $b['percentage'] <=> $a['percentage'] ?: $a['drone_id'] <=> $b['drone_id']
        );

        $marcosComputed = empty($filteredResults)
            ? ['results' => [], 'steps' => null]
            : $this->marcosService->calculateWithSteps($filteredResults, $categoryId, $customWeights);

        $aggregatedResults = empty($marcosComputed['results'])
            ? []
            : $this->applyMeanRankAggregation($marcosComputed['results']);

        $rankAggregationRows = array_map(fn (array $row) => [
            'rank' => $row['rank'],
            'drone_id' => $row['drone_id'],
            'name' => $row['name'],
            'price' => $row['price'] ?? null,
            'percentage' => $row['percentage'] ?? null,
            'rank_rb' => $row['rank_rb'],
            'marcos_score' => $row['marcos_score'],
            'rank_marcos' => $row['rank_marcos'],
            'total_rank' => $row['total_rank'],
            'mean_rank' => $row['mean_rank'],
        ], $aggregatedResults);

        return [
            'results' => $aggregatedResults,
            'process' => [
                'summary' => [
                    'category' => $category->name,
                    'threshold' => $threshold,
                    'max_price' => $maxPrice,
                    'total_drones' => count($ruleBasedRows),
                    'passed_count' => count($filteredResults),
                ],
                'rule_based' => $ruleBasedRows,
                'marcos' => $marcosComputed['steps'],
                'rank_aggregation' => $rankAggregationRows,
            ],
        ];
    }

    /**
     * Rank Aggregation menggunakan metode Mean Rank:
     *   R_total = R_RB + R_MARCOS
     *   Mean Rank = (R_RB + R_MARCOS) / 2
     *
     * Menggunakan Standard Competition Ranking (1, 2, 2, 4) saat ada nilai seri
     * pada Rule-Based maupun MARCOS. Urutan akhir dari Mean Rank terkecil ke terbesar;
     * jika seri dipecah dengan skor MARCOS tertinggi, lalu persentase Rule-Based tertinggi.
     */
    private function applyMeanRankAggregation(array $marcosResults): array
    {
        // 1. Hitung peringkat Rule-Based (Standard Competition Ranking)
        $byRb = $marcosResults;
        usort(
            $byRb,
            fn ($a, $b) => ((float) ($b['percentage'] ?? 0)) <=> ((float) ($a['percentage'] ?? 0))
                ?: $a['drone_id'] <=> $b['drone_id']
        );

        $rbRanks = [];
        $prevPct = null;
        $currentRbRank = 0;

        foreach ($byRb as $index => $item) {
            $pct = (float) ($item['percentage'] ?? 0);
            if ($prevPct === null || abs($pct - $prevPct) >= 0.0001) {
                $currentRbRank = $index + 1;
                $prevPct = $pct;
            }
            $rbRanks[$item['drone_id']] = $currentRbRank;
        }

        // 2. Hitung peringkat MARCOS (Standard Competition Ranking)
        $byMarcos = $marcosResults;
        usort(
            $byMarcos,
            fn ($a, $b) => ((float) ($b['marcos_score'] ?? 0)) <=> ((float) ($a['marcos_score'] ?? 0))
                ?: $a['drone_id'] <=> $b['drone_id']
        );

        $marcosRanks = [];
        $prevScore = null;
        $currentMarcosRank = 0;

        foreach ($byMarcos as $index => $item) {
            $score = (float) ($item['marcos_score'] ?? 0);
            if ($prevScore === null || abs($score - $prevScore) >= 0.000001) {
                $currentMarcosRank = $index + 1;
                $prevScore = $score;
            }
            $marcosRanks[$item['drone_id']] = $currentMarcosRank;
        }

        // 3. Gabungkan peringkat (Total Rank & Mean Rank)
        $aggregated = array_map(function (array $item) use ($rbRanks, $marcosRanks) {
            $rankRb = $rbRanks[$item['drone_id']];
            $rankMarcos = $marcosRanks[$item['drone_id']];
            $totalRank = $rankRb + $rankMarcos;
            $meanRank = round($totalRank / 2, 2);

            return array_merge($item, [
                'rank_rb' => $rankRb,
                'rank_marcos' => $rankMarcos,
                'total_rank' => $totalRank,
                'mean_rank' => $meanRank,
            ]);
        }, $marcosResults);

        // 4. Urutkan hasil akhir: Mean Rank terkecil -> MARCOS tertinggi -> Rule-Based tertinggi
        usort($aggregated, function (array $a, array $b) {
            return ($a['total_rank'] <=> $b['total_rank'])
                ?: ((float) ($b['marcos_score'] ?? 0)) <=> ((float) ($a['marcos_score'] ?? 0))
                ?: ((float) ($b['percentage'] ?? 0)) <=> ((float) ($a['percentage'] ?? 0))
                ?: ($a['drone_id'] <=> $b['drone_id']);
        });

        // 5. Tetapkan nomor peringkat akhir
        foreach ($aggregated as $index => &$row) {
            $row['rank'] = $index + 1;
        }
        unset($row);

        return $aggregated;
    }
}
