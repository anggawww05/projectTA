<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Drone;
use App\Models\Rule;
use Illuminate\Support\Collection;
use InvalidArgumentException;

class RuleBasedService
{
    public function calculate(int $categoryId): array
    {
        Category::findOrFail($categoryId);

        $rules = $this->getActiveRules($categoryId);
        if ($rules->isEmpty()) {
            throw new InvalidArgumentException('Kategori belum memiliki aturan Rule-Based yang aktif.');
        }

        $maxScore = $rules->sum(fn (Rule $rule) => (float) $rule->poinOption->value);
        $drones = Drone::all();
        $results = [];

        foreach ($drones as $drone) {
            $score = 0;

            foreach ($rules as $rule) {
                $status = $this->evaluateSingleRule($drone, $rule);
                if ($status === 'passed') {
                    $score += (float) $rule->poinOption->value;
                }
            }

            $percentage = $maxScore > 0
                ? round(($score / $maxScore) * 100, 2)
                : 0;

            $results[] = [
                'drone_id' => $drone->id,
                'name' => $drone->name,
                'price' => $drone->price,
                'score' => $score,
                'max_score' => $maxScore,
                'percentage' => $percentage,
            ];
        }

        return $results;
    }

    /**
     * Menghitung skor Rule-Based seluruh drone sekaligus menyertakan rincian
     * aturan (cocok / tidak cocok / unknown) dan nilai aktual drone untuk pengujian pakar.
     */
    public function calculateWithDetails(int $categoryId): array
    {
        Category::findOrFail($categoryId);

        $rules = $this->getActiveRules($categoryId);
        if ($rules->isEmpty()) {
            throw new InvalidArgumentException('Kategori belum memiliki aturan Rule-Based yang aktif.');
        }

        $maxScore = $rules->sum(fn (Rule $rule) => (float) $rule->poinOption->value);
        $drones = Drone::all();
        $results = [];

        foreach ($drones as $drone) {
            $score = 0;
            $ruleDetails = [];

            foreach ($rules as $rule) {
                $points = (float) $rule->poinOption->value;
                $status = $this->evaluateSingleRule($drone, $rule);

                if ($status === 'passed') {
                    $score += $points;
                }

                $ruleDetails[] = [
                    'label' => $this->formatRuleLabel($rule),
                    'actual' => $this->formatActualValue($drone, $rule),
                    'points' => $points,
                    'status' => $status,
                ];
            }

            $percentage = $maxScore > 0
                ? round(($score / $maxScore) * 100, 2)
                : 0;

            $results[] = [
                'drone_id' => $drone->id,
                'name' => $drone->name,
                'price' => $drone->price,
                'score' => $score,
                'max_score' => $maxScore,
                'percentage' => $percentage,
                'rules' => $ruleDetails,
            ];
        }

        return $results;
    }

    public function evaluateDrone(Drone $drone, int $categoryId): array
    {
        $category = Category::findOrFail($categoryId);
        $rules = $this->getActiveRules($categoryId);

        $score = 0;
        $maxScore = 0;
        $details = [];

        foreach ($rules as $rule) {
            $points = (float) $rule->poinOption->value;
            $maxScore += $points;

            $status = $this->evaluateSingleRule($drone, $rule);
            if ($status === 'passed') {
                $score += $points;
            }

            $details[] = [
                'label' => $this->formatRuleLabel($rule),
                'points' => $points,
                'status' => $status,
            ];
        }

        $percentage = $maxScore > 0 ? round(($score / $maxScore) * 100, 1) : 0;

        return [
            'category_id' => $category->id,
            'category' => $category->name,
            'score' => $score,
            'maxScore' => $maxScore,
            'percentage' => $percentage,
            'rules' => $details,
        ];
    }

    private function getActiveRules(int $categoryId): Collection
    {
        return Rule::query()
            ->with(['criteria', 'booleanCriteria', 'operatorOption', 'poinOption'])
            ->where('category_id', $categoryId)
            ->orderBy('id')
            ->get()
            ->filter(function (Rule $rule) {
                $hasCriteria = ($rule->criteria !== null && !empty($rule->criteria->attribute))
                    || ($rule->booleanCriteria !== null && !empty($rule->booleanCriteria->attribute));

                return $hasCriteria
                    && $rule->operatorOption !== null
                    && $rule->poinOption !== null
                    && $rule->value !== null
                    && trim((string) $rule->value) !== '';
            })
            ->values();
    }

    private function evaluateSingleRule(Drone $drone, Rule $rule): string
    {
        $operator = trim((string) $rule->operatorOption->value);
        $targetRaw = trim((string) $rule->value);

        // Mode 1: Kriteria Boolean
        if ($rule->boolean_criteria_id !== null && $rule->booleanCriteria !== null) {
            $attribute = $rule->booleanCriteria->attribute;
            $actual = $drone->{$attribute} ?? null;

            if ($actual === null || $actual === '') {
                return 'unknown';
            }

            $actualBool = (int) ((bool) $actual);
            $targetBool = (int) $targetRaw;

            $passed = match ($operator) {
                '=' => $actualBool === $targetBool,
                '!=' => $actualBool !== $targetBool,
                default => false,
            };

            return $passed ? 'passed' : 'failed';
        }

        // Mode 2: Kriteria Numerik
        $attribute = $rule->criteria->attribute;
        $actual = $drone->{$attribute} ?? null;

        if ($actual === null || $actual === '') {
            return 'unknown';
        }

        $actualNum = $this->parseComparableValue($attribute, $actual);
        $targetNum = $this->parseComparableValue($attribute, $targetRaw);

        if ($actualNum === null || $targetNum === null) {
            return 'unknown';
        }

        $passed = match ($operator) {
            '<=' => $actualNum <= $targetNum,
            '>=' => $actualNum >= $targetNum,
            '<'  => $actualNum < $targetNum,
            '>'  => $actualNum > $targetNum,
            '='  => abs($actualNum - $targetNum) < 0.0001,
            '!=' => abs($actualNum - $targetNum) >= 0.0001,
            default => false,
        };

        return $passed ? 'passed' : 'failed';
    }

    private function parseComparableValue(string $attribute, mixed $raw): ?float
    {
        if ($attribute === 'sensor_size') {
            $ordinal = $this->normalizeSensorSize($raw);
            return $ordinal !== null ? (float) $ordinal : null;
        }

        if (is_numeric($raw)) {
            return (float) $raw;
        }

        $text = strtolower(trim((string) $raw));
        if ($text === '') {
            return null;
        }

        // Fallback umum: ambil angka pertama (mis. "48 MP" -> 48 atau "2568,69" -> 2568.69)
        $normalized = str_replace(',', '.', $text);
        if (preg_match('/-?\d+(?:\.\d+)?/', $normalized, $m)) {
            return (float) $m[0];
        }

        return null;
    }

    private function normalizeSensorSize(mixed $raw): ?int
    {
        if ($raw === null) {
            return null;
        }

        // Rapikan teks: huruf kecil, hapus tanda kutip (") dan kata "inch"/"cmos", rapikan spasi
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

    private function formatRuleLabel(Rule $rule): string
    {
        $operator = $rule->operatorOption?->value ?? '';

        if ($rule->booleanCriteria !== null) {
            $name = ucwords(str_replace('_', ' ', $rule->booleanCriteria->attribute));
            $valLabel = (string) $rule->value === '1' ? 'Ya' : 'Tidak';
            return "{$name} {$operator} {$valLabel}";
        }

        $name = $rule->criteria?->name ?? 'Kriteria';
        return "{$name} {$operator} {$rule->value}";
    }

    private function formatActualValue(Drone $drone, Rule $rule): string
    {
        if ($rule->booleanCriteria !== null) {
            $attr = $rule->booleanCriteria->attribute;
            $val = $drone->{$attr} ?? null;
            if ($val === null || $val === '') {
                return 'UNKNOWN';
            }
            return (bool) $val ? 'Ya (1)' : 'Tidak (0)';
        }

        $attr = $rule->criteria?->attribute;
        $val = $attr ? ($drone->{$attr} ?? null) : null;

        if ($val === null || $val === '') {
            return 'UNKNOWN';
        }

        return (string) $val;
    }
}