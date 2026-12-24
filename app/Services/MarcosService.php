<?php

namespace App\Services;

use App\Models\Criteria;
use App\Models\Drone;
use InvalidArgumentException;
use RuntimeException;

class MarcosService
{
    public function calculate(
        array $filteredResults,
        int $categoryId,
        ?array $customWeights = null
    ): array {
        $computed = $this->calculateWithSteps($filteredResults, $categoryId, $customWeights);

        return $computed['results'];
    }

    /**
     * Menjalankan perhitungan MARCOS sekaligus mengembalikan rincian setiap tahap
     * (kriteria, matriks keputusan, AI/AAI, matriks normalisasi, tertimbang, utilitas, ranking).
     */
    public function calculateWithSteps(
        array $filteredResults,
        int $categoryId,
        ?array $customWeights = null
    ): array {
        if (empty($filteredResults)) {
            return [
                'results' => [],
                'steps' => null,
            ];
        }

        // Ambil kriteria & bobot dari tabel criteria berdasarkan kategori
        $criteria = $this->loadCriteriaByCategory($categoryId);

        if ($customWeights !== null) {
            $criteria = $this->setCustomWeights($criteria, $customWeights);
        }

        $criteria = $this->normalizeAndValidateWeights($criteria);

        // Matriks Keputusan (sekaligus imputasi nilai NULL & drop kriteria yang semuanya kosong)
        [$matrix, $criteria] = $this->createDecisionMatrix($filteredResults, $criteria);

        if (empty($matrix) || empty($criteria)) {
            return [
                'results' => [],
                'steps' => null,
            ];
        }

        // Solusi Ideal (AI) dan Anti-Ideal (AAI)
        [$ideal, $antiIdeal] = $this->determineIdealSolutions($matrix, $criteria);

        // Normalisasi Matriks Keputusan
        $normalizedMatrix = $this->normalizeMatrix($matrix, $ideal, $criteria);

        // Matriks Tertimbang
        $weightedMatrix = $this->weightMatrix($normalizedMatrix, $criteria);

        // Menghitung S_i
        $sumValues = $this->calculateSumValues($weightedMatrix);

        // Menghitung Utilitas MARCOS
        [$results, $idealSum, $antiIdealSum] = $this->calculateUtility(
            $filteredResults,
            $sumValues,
            $ideal,
            $antiIdeal,
            $criteria
        );

        // Urutkan ranking tertinggi ke terendah
        usort(
            $results,
            fn ($a, $b) => $b['marcos_score'] <=> $a['marcos_score'] ?: $a['drone_id'] <=> $b['drone_id']
        );

        foreach ($results as $index => &$result) {
            $result['rank'] = $index + 1;
        }
        unset($result);

        // Susun struktur tabel proses perhitungan yang rapi untuk ditampilkan di frontend
        $criteriaList = [];
        foreach ($criteria as $code => $config) {
            $criteriaList[] = [
                'code' => $code,
                'name' => $config['name'] ?? ucwords(str_replace('_', ' ', $code)),
                'type' => $config['type'],
                'raw_weight' => round((float) ($config['raw_weight'] ?? $config['weight']), 4),
                'weight' => round((float) $config['weight'], 4),
            ];
        }

        $decisionRows = [];
        $normalizedRows = [];
        $weightedRows = [];

        foreach ($filteredResults as $idx => $item) {
            $decisionRows[] = [
                'drone_id' => $item['drone_id'],
                'name' => $item['name'],
                'values' => $matrix[$idx],
            ];

            $normalizedRows[] = [
                'drone_id' => $item['drone_id'],
                'name' => $item['name'],
                'values' => $normalizedMatrix[$idx],
            ];

            $weightedRows[] = [
                'drone_id' => $item['drone_id'],
                'name' => $item['name'],
                'values' => $weightedMatrix[$idx],
                'sum_value' => $sumValues[$idx],
            ];
        }

        return [
            'results' => $results,
            'steps' => [
                'criteria' => $criteriaList,
                'decision_matrix' => $decisionRows,
                'ideal' => $ideal,
                'anti_ideal' => $antiIdeal,
                'normalized_matrix' => $normalizedRows,
                'weighted_matrix' => $weightedRows,
                'ideal_sum' => $idealSum,
                'anti_ideal_sum' => $antiIdealSum,
                'ranking' => array_map(fn (array $row) => [
                    'rank' => $row['rank'],
                    'drone_id' => $row['drone_id'],
                    'name' => $row['name'],
                    'price' => $row['price'] ?? null,
                    'percentage' => $row['percentage'] ?? null,
                    'sum_value' => $row['sum_value'],
                    'k_minus' => $row['k_minus'],
                    'k_plus' => $row['k_plus'],
                    'f_minus' => $row['f_minus'],
                    'f_plus' => $row['f_plus'],
                    'marcos_score' => $row['marcos_score'],
                ], $results),
            ],
        ];
    }

    /**
     * Mengambil daftar kriteria MARCOS dari database berdasarkan category_id.
     */
    private function loadCriteriaByCategory(int $categoryId): array
    {
        $rows = Criteria::query()
            ->where('category_id', $categoryId)
            ->orderBy('id')
            ->get(['name', 'attribute', 'type', 'weight']);

        $criteria = [];

        foreach ($rows as $row) {
            $code = trim((string) ($row->attribute ?? ''));
            $type = strtolower(trim((string) ($row->type ?? '')));
            $weight = is_numeric($row->weight) ? (float) $row->weight : 0.0;

            if ($code === '' || $weight <= 0) {
                continue;
            }

            if (!in_array($type, ['benefit', 'cost'], true)) {
                continue;
            }

            $criteria[$code] = [
                'name' => trim((string) ($row->name ?? '')) ?: ucwords(str_replace('_', ' ', $code)),
                'raw_weight' => $weight,
                'weight' => $weight,
                'type' => $type,
            ];
        }

        if (empty($criteria)) {
            throw new InvalidArgumentException(
                "Kriteria MARCOS untuk kategori ID {$categoryId} belum tersedia di database."
            );
        }

        return $criteria;
    }

    private function setCustomWeights(array $criteria, array $customWeights): array
    {
        foreach ($customWeights as $code => $weight) {
            if (!array_key_exists($code, $criteria)) {
                throw new InvalidArgumentException("Kriteria {$code} tidak dikenal.");
            }

            if (!is_numeric($weight)) {
                throw new InvalidArgumentException("Bobot {$code} harus numerik.");
            }

            $criteria[$code]['raw_weight'] = (float) $weight;
            $criteria[$code]['weight'] = (float) $weight;
        }

        return $criteria;
    }

    /**
     * Validasi tipe & bobot, lalu normalisasi otomatis agar total bobot = 1.0.
     */
    private function normalizeAndValidateWeights(array $criteria): array
    {
        $total = 0.0;

        foreach ($criteria as $code => $config) {
            $weight = $config['weight'];

            if (!is_numeric($weight) || !is_finite((float) $weight) || (float) $weight < 0) {
                throw new InvalidArgumentException("Bobot {$code} tidak valid.");
            }

            if (!in_array($config['type'], ['benefit', 'cost'], true)) {
                throw new InvalidArgumentException("Tipe kriteria {$code} tidak valid.");
            }

            $total += (float) $weight;
        }

        if ($total <= 0) {
            throw new InvalidArgumentException('Total bobot kriteria harus lebih dari 0.');
        }

        foreach ($criteria as $code => $config) {
            $criteria[$code]['weight'] = (float) $config['weight'] / $total;
        }

        return $criteria;
    }

    /**
     * Membentuk matriks keputusan dari drone yang lolos FilterService.
     * Nilai NULL/kosong pada sel tertentu diisi rata-rata kolom (mean) agar perhitungan tidak crash.
     */
    private function createDecisionMatrix(array $filteredResults, array $criteria): array
    {
        $droneIds = array_column($filteredResults, 'drone_id');

        $drones = Drone::whereIn('id', $droneIds)
            ->get()
            ->keyBy('id');

        $rawMatrix = [];
        $validValuesPerCriterion = [];

        foreach (array_keys($criteria) as $code) {
            $validValuesPerCriterion[$code] = [];
        }

        foreach ($filteredResults as $result) {
            $droneId = $result['drone_id'];
            $drone = $drones->get($droneId);

            if (!$drone) {
                throw new RuntimeException("Drone ID {$droneId} tidak ditemukan.");
            }

            $row = [];

            foreach ($criteria as $code => $config) {
                $value = $this->extractCriterionValue($drone, $code, $result);

                if ($value !== null && is_finite($value) && $value > 0) {
                    $row[$code] = $value;
                    $validValuesPerCriterion[$code][] = $value;
                } else {
                    $row[$code] = null;
                }
            }

            $rawMatrix[] = $row;
        }

        // Hapus kriteria yang seluruh alternatifnya kosong (tidak ada nilai valid sama sekali)
        $activeCriteria = [];
        $columnMeans = [];

        foreach ($criteria as $code => $config) {
            $values = $validValuesPerCriterion[$code];
            if (empty($values)) {
                continue;
            }

            $activeCriteria[$code] = $config;
            $columnMeans[$code] = array_sum($values) / count($values);
        }

        if (empty($activeCriteria)) {
            throw new RuntimeException('Tidak ada kriteria bernilai valid untuk dihitung dengan MARCOS.');
        }

        // Normalisasi ulang bobot jika ada kriteria yang di-drop
        if (count($activeCriteria) !== count($criteria)) {
            $activeCriteria = $this->normalizeAndValidateWeights($activeCriteria);
        }

        // Susun matriks final dengan imputasi mean untuk nilai yang kosong
        $matrix = [];
        foreach ($rawMatrix as $rawRow) {
            $row = [];
            foreach (array_keys($activeCriteria) as $code) {
                $row[$code] = $rawRow[$code] ?? $columnMeans[$code];
            }
            $matrix[] = $row;
        }

        return [$matrix, $activeCriteria];
    }

    /**
     * Ekstrak nilai numerik per kriteria dari model Drone (atau skor Rule-Based).
     */
    private function extractCriterionValue(Drone $drone, string $code, array $ruleResult): ?float
    {
        if ($code === 'category_score') {
            $score = $ruleResult['percentage'] ?? null;
            return is_numeric($score) ? (float) $score : null;
        }

        if ($code === 'sensor_size') {
            $ordinal = $this->normalizeSensorSize($drone->sensor_size ?? null);
            return $ordinal !== null ? (float) $ordinal : null;
        }

        return $this->parseNumericAttribute($drone->{$code} ?? null);
    }

    /**
     * Normalisasi sensor_size ke skala ordinal 1–10 (sama dengan RuleBasedService).
     */
    private function normalizeSensorSize(mixed $raw): ?int
    {
        if ($raw === null) {
            return null;
        }

        $sensor = strtolower(trim((string) $raw));
        $sensor = str_replace(['″', '”', '“', '"', 'inch', 'cmos'], '', $sensor);
        $sensor = trim((string) preg_replace('/\s+/', ' ', $sensor));

        if ($sensor === '1/3') {
            return 1;
        } elseif ($sensor === '1/2.8') {
            return 2;
        } elseif ($sensor === '1/2.3') {
            return 3;
        } elseif ($sensor === '1/2') {
            return 4;
        } elseif ($sensor === '1/1.7') {
            return 5;
        } elseif ($sensor === '1/1.3') {
            return 6;
        } elseif ($sensor === '1') {
            return 7;
        } elseif ($sensor === '4/3' || $sensor === 'mft' || $sensor === 'micro four thirds') {
            return 8;
        } elseif ($sensor === 'aps-c' || $sensor === 'apsc' || $sensor === 'super 35' || $sensor === 'super35') {
            return 9;
        } elseif ($sensor === 'full frame' || $sensor === 'full-frame' || $sensor === 'fullframe') {
            return 10;
        } else {
            return null;
        }
    }

    /**
     * Ekstrak angka float dari atribut numerik atau string bersatuan (mis. "48 MP", "1250 cm3").
     */
    private function parseNumericAttribute(mixed $raw): ?float
    {
        if ($raw === null) {
            return null;
        }

        if (is_numeric($raw)) {
            return (float) $raw;
        }

        $text = trim((string) $raw);
        if ($text === '') {
            return null;
        }

        $normalized = str_replace(',', '.', $text);
        if (preg_match('/-?\d+(?:\.\d+)?/', $normalized, $match)) {
            return (float) $match[0];
        }

        return null;
    }

    /**
     * Menentukan solusi ideal (AI) dan anti-ideal (AAI).
     */
    private function determineIdealSolutions(array $matrix, array $criteria): array
    {
        $ideal = [];
        $antiIdeal = [];

        foreach ($criteria as $code => $config) {
            $values = array_column($matrix, $code);

            if ($config['type'] === 'benefit') {
                $ideal[$code] = max($values);
                $antiIdeal[$code] = min($values);
            } else {
                $ideal[$code] = min($values);
                $antiIdeal[$code] = max($values);
            }
        }

        return [$ideal, $antiIdeal];
    }

    /**
     * Normalisasi menggunakan nilai ideal.
     * Benefit: x_ij / AI_j
     * Cost:    AI_j / x_ij
     */
    private function normalizeMatrix(array $matrix, array $ideal, array $criteria): array
    {
        $normalized = [];

        foreach ($matrix as $row) {
            $normalizedRow = [];

            foreach ($criteria as $code => $config) {
                $value = $row[$code];

                if ($config['type'] === 'benefit') {
                    $normalizedRow[$code] = $value / $ideal[$code];
                } else {
                    $normalizedRow[$code] = $ideal[$code] / $value;
                }
            }

            $normalized[] = $normalizedRow;
        }

        return $normalized;
    }

    /**
     * Menghitung matriks tertimbang.
     */
    private function weightMatrix(array $normalizedMatrix, array $criteria): array
    {
        $weighted = [];

        foreach ($normalizedMatrix as $row) {
            $weightedRow = [];

            foreach ($criteria as $code => $config) {
                $weightedRow[$code] = $row[$code] * $config['weight'];
            }

            $weighted[] = $weightedRow;
        }

        return $weighted;
    }

    /**
     * Menghitung S_i setiap alternatif.
     */
    private function calculateSumValues(array $weightedMatrix): array
    {
        return array_map(
            fn ($row) => array_sum($row),
            $weightedMatrix
        );
    }

    /**
     * Menghitung total nilai tertimbang untuk solusi ideal (AI) atau anti-ideal (AAI).
     */
    private function calculateReferenceSum(array $reference, array $ideal, array $criteria): float
    {
        $sum = 0.0;

        foreach ($criteria as $code => $config) {
            if ($config['type'] === 'benefit') {
                $normalized = $reference[$code] / $ideal[$code];
            } else {
                $normalized = $ideal[$code] / $reference[$code];
            }

            $sum += $normalized * $config['weight'];
        }

        return $sum;
    }

    /**
     * Menghitung fungsi utilitas akhir MARCOS beserta nilai referensi AI dan AAI.
     */
    private function calculateUtility(
        array $filteredResults,
        array $sumValues,
        array $ideal,
        array $antiIdeal,
        array $criteria
    ): array {
        $idealSum = $this->calculateReferenceSum($ideal, $ideal, $criteria);
        $antiIdealSum = $this->calculateReferenceSum($antiIdeal, $ideal, $criteria);

        if ($idealSum <= 0 || $antiIdealSum <= 0) {
            throw new RuntimeException('Nilai referensi MARCOS tidak valid.');
        }

        $results = [];

        foreach ($filteredResults as $index => $result) {
            $sum = $sumValues[$index];

            // Utility degree
            $kMinus = $sum / $antiIdealSum;
            $kPlus = $sum / $idealSum;
            $kTotal = $kPlus + $kMinus;

            if ($kTotal <= 0) {
                throw new RuntimeException('Nilai utility degree tidak valid.');
            }

            // Fungsi utilitas terhadap AAI dan AI
            $fMinus = $kPlus / $kTotal;
            $fPlus = $kMinus / $kTotal;

            // Fungsi utilitas akhir MARCOS
            $denominator = 1
                + ((1 - $fPlus) / $fPlus)
                + ((1 - $fMinus) / $fMinus);

            $utility = $kTotal / $denominator;

            $results[] = array_merge($result, [
                'sum_value' => $sum,
                'k_minus' => $kMinus,
                'k_plus' => $kPlus,
                'f_minus' => $fMinus,
                'f_plus' => $fPlus,
                'marcos_score' => $utility,
            ]);
        }

        return [$results, $idealSum, $antiIdealSum];
    }
}
