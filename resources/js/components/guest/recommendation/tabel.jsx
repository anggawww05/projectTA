import { router } from "@inertiajs/react";
import { RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import Slider from "./slider";

const MIN_WEIGHT = 1;
const MAX_WEIGHT_CAP = 50;

const FRIENDLY_CRITERIA_NAMES = {
    price: "Harga",
    weight: "Berat",
    flight_time: "Durasi Terbang",
    sensor_size: "Ukuran Sensor",
    photo_resolution: "Resolusi Foto",
    video_resolution: "Resolusi Video",
    max_wind_resistance: "Ketahanan Angin",
    max_speed: "Kecepatan Maksimum",
    release_year: "Tahun Rilis",
    volume_dimension: "Volume / Dimensi",
    battery_count: "Jumlah Baterai",
};

/**
 * Pembulatan tepat ke 1 desimal (unit 0.1%) dengan metode Largest Remainder
 * agar jumlah seluruh key selalu persis sama dengan targetTenths (mis. 1000 = 100.0%).
 */
function roundTenthsExact(rawMap, keys, targetTenths) {
    const entries = keys.map((key) => {
        const scaled = (rawMap[key] ?? 0) * 10;
        const floored = Math.floor(scaled);
        return {
            key,
            floored,
            remainder: scaled - floored,
        };
    });

    const floorSum = entries.reduce((sum, item) => sum + item.floored, 0);
    let diff = Math.round(targetTenths - floorSum);

    if (diff > 0) {
        const sorted = [...entries].sort((a, b) => b.remainder - a.remainder);
        for (let i = 0; i < diff && i < sorted.length; i += 1) {
            sorted[i].floored += 1;
        }
    } else if (diff < 0) {
        const sorted = [...entries].sort((a, b) => a.remainder - b.remainder);
        for (let i = 0; i < Math.abs(diff) && i < sorted.length; i += 1) {
            sorted[i].floored -= 1;
        }
    }

    const result = {};
    for (const item of entries) {
        result[item.key] = Number((item.floored / 10).toFixed(1));
    }

    return result;
}

/**
 * Normalisasi bobot default dari database menjadi tepat 100.0%.
 */
function buildDefaultWeights(criteriaList) {
    if (!Array.isArray(criteriaList) || criteriaList.length === 0) {
        return {};
    }

    const keys = criteriaList.map((item) => item.attribute);
    const totalRaw = criteriaList.reduce(
        (sum, item) => sum + (Number(item.weight) > 0 ? Number(item.weight) : 0),
        0
    );

    const rawPercent = {};
    for (const item of criteriaList) {
        const w = Number(item.weight) > 0 ? Number(item.weight) : 0;
        rawPercent[item.attribute] =
            totalRaw > 0 ? (w / totalRaw) * 100 : 100 / criteriaList.length;
    }

    return roundTenthsExact(rawPercent, keys, 1000);
}

/**
 * Auto-balancing proporsional (total selalu terkunci tepat 100.0%):
 * saat satu kriteria dinaikkan/diturunkan, seluruh kriteria lain ikut
 * menyesuaikan secara proporsional sambil menjaga batas [MIN_WEIGHT, maxWeight].
 */
function rebalanceWeights(currentWeights, keys, changedKey, rawNextValue) {
    if (keys.length <= 1) {
        return { [changedKey]: 100 };
    }

    const maxAllowed = Math.min(
        MAX_WEIGHT_CAP,
        100 - (keys.length - 1) * MIN_WEIGHT
    );
    const nextValue = Number(
        Math.max(MIN_WEIGHT, Math.min(maxAllowed, rawNextValue)).toFixed(1)
    );

    const locked = { [changedKey]: nextValue };
    let freeKeys = keys.filter((k) => k !== changedKey);
    let remainingBudget = Number((100 - nextValue).toFixed(4));

    // Distribusi proporsional iteratif agar semua key tetap di dalam [MIN_WEIGHT, maxAllowed]
    for (let iter = 0; iter < keys.length; iter += 1) {
        if (freeKeys.length === 0) break;

        const freeSum = freeKeys.reduce(
            (sum, k) => sum + (Number(currentWeights[k]) || 0),
            0
        );

        const tentative = {};
        let hasViolation = false;

        for (const k of freeKeys) {
            const share =
                freeSum > 0
                    ? ((Number(currentWeights[k]) || 0) / freeSum) *
                      remainingBudget
                    : remainingBudget / freeKeys.length;
            tentative[k] = share;

            if (share < MIN_WEIGHT - 0.0001 || share > maxAllowed + 0.0001) {
                hasViolation = true;
            }
        }

        if (!hasViolation) {
            const targetTenths = Math.round(remainingBudget * 10);
            const roundedFree = roundTenthsExact(
                tentative,
                freeKeys,
                targetTenths
            );
            return { ...locked, ...roundedFree };
        }

        const nextFree = [];
        for (const k of freeKeys) {
            if (tentative[k] < MIN_WEIGHT - 0.0001) {
                locked[k] = MIN_WEIGHT;
                remainingBudget -= MIN_WEIGHT;
            } else if (tentative[k] > maxAllowed + 0.0001) {
                locked[k] = maxAllowed;
                remainingBudget -= maxAllowed;
            } else {
                nextFree.push(k);
            }
        }
        freeKeys = nextFree;
    }

    return locked;
}

export default function Tabel({ categories = [], criteriaByCategory = {} }) {
    const [selectedCategory, setSelectedCategory] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [weights, setWeights] = useState({});
    const [isCustomized, setIsCustomized] = useState(false);
    const [error, setError] = useState("");

    const activeCriteria = useMemo(() => {
        if (!selectedCategory) return [];
        return criteriaByCategory[String(selectedCategory)] ?? [];
    }, [selectedCategory, criteriaByCategory]);

    const criteriaKeys = useMemo(
        () => activeCriteria.map((item) => item.attribute),
        [activeCriteria]
    );

    const maxPerSlider = useMemo(() => {
        if (criteriaKeys.length <= 1) return 100;
        return Math.min(
            MAX_WEIGHT_CAP,
            100 - (criteriaKeys.length - 1) * MIN_WEIGHT
        );
    }, [criteriaKeys.length]);

    const totalWeight = useMemo(() => {
        const sum = criteriaKeys.reduce(
            (acc, key) => acc + (Number(weights[key]) || 0),
            0
        );
        return Number(sum.toFixed(1));
    }, [criteriaKeys, weights]);

    const handleCategoryChange = (nextCategoryId) => {
        setSelectedCategory(nextCategoryId);
        setError("");

        const list = nextCategoryId
            ? (criteriaByCategory[String(nextCategoryId)] ?? [])
            : [];
        setWeights(buildDefaultWeights(list));
        setIsCustomized(false);
    };

    const handleSliderChange = (attributeKey, nextValue) => {
        setWeights((prev) =>
            rebalanceWeights(prev, criteriaKeys, attributeKey, nextValue)
        );
        setIsCustomized(true);
    };

    const handleResetWeights = () => {
        setWeights(buildDefaultWeights(activeCriteria));
        setIsCustomized(false);
    };

    const handleRecommendation = (e) => {
        e.preventDefault();

        if (!selectedCategory) {
            setError("Pilih kategori penggunaan terlebih dahulu.");
            return;
        }

        if (!maxPrice || Number(maxPrice) <= 0) {
            setError("Masukkan biaya maksimum yang valid.");
            return;
        }

        setError("");

        const payload = {
            category_id: Number(selectedCategory),
            max_price: Number(maxPrice),
        };

        if (isCustomized && criteriaKeys.length > 0) {
            payload.weights = weights;
        }

        router.get("/recommendation/result", payload);
    };

    return (
        <section className="mt-8 grid grid-cols-1 items-start gap-6 font-poppins lg:grid-cols-12">
            {/* Kiri: Preferensi Wajib (gaya input & tombol mengikuti Komparasi) */}
            <form
                onSubmit={handleRecommendation}
                className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-6 lg:col-span-5"
            >
                <div className="flex items-center justify-between border-b border-[#ACC1BB]/50 pb-3">
                    <h2 className="text-sm font-bold tracking-tight text-[#19434A]">
                        Preferensi
                    </h2>
                    <span className="text-[11px] font-semibold text-[#374C30]">
                        Wajib
                    </span>
                </div>

                <div className="mt-5 flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="rec-category"
                            className="text-base font-semibold text-[#374C30]"
                        >
                            Kategori Penggunaan
                        </label>
                        <select
                            id="rec-category"
                            value={selectedCategory}
                            onChange={(e) =>
                                handleCategoryChange(e.target.value)
                            }
                            className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                        >
                            <option value="">Pilih kategori...</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={String(cat.id)}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="rec-max-price"
                            className="text-base font-semibold text-[#374C30]"
                        >
                            Biaya Maksimum (IDR)
                        </label>
                        <input
                            id="rec-max-price"
                            type="number"
                            min="1"
                            placeholder="Contoh: 15000000"
                            value={maxPrice}
                            onChange={(e) => {
                                setMaxPrice(e.target.value);
                                setError("");
                            }}
                            className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                        />
                    </div>
                </div>

                {error && (
                    <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                        {error}
                    </p>
                )}

                <div className="mt-6">
                    <button
                        type="submit"
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B424C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <Search className="h-4 w-4" />
                        <span>Temukan Rekomendasi</span>
                    </button>
                </div>
            </form>

            {/* Kanan: Bobot Kriteria Auto-Balancing 100% */}
            <div className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ACC1BB]/50 pb-3">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-sm font-bold tracking-tight text-[#19434A]">
                            Bobot Kriteria
                        </h2>
                        <span className="text-[11px] font-medium text-[#3D524F]">
                            {isCustomized ? "Custom" : "Default Pakar"}
                        </span>
                    </div>

                    {activeCriteria.length > 0 && (
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-semibold tabular-nums text-[#374C30]">
                                Total: {totalWeight}%
                            </span>
                            {isCustomized && (
                                <button
                                    type="button"
                                    onClick={handleResetWeights}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#ACC1BB] px-2.5 py-1 text-[11px] font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                    <span>Reset</span>
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {activeCriteria.length > 0 ? (
                    <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                        {activeCriteria.map((item) => (
                            <Slider
                                key={`${selectedCategory}-${item.attribute}`}
                                id={`weight-${item.attribute}`}
                                headline={
                                    FRIENDLY_CRITERIA_NAMES[item.attribute] ??
                                    item.name
                                }
                                min={MIN_WEIGHT}
                                max={maxPerSlider}
                                step={0.5}
                                value={weights[item.attribute] ?? MIN_WEIGHT}
                                onChange={(val) =>
                                    handleSliderChange(item.attribute, val)
                                }
                            />
                        ))}
                    </div>
                ) : (
                    <div className="mt-5 rounded-xl border border-dashed border-[#ACC1BB]/75 bg-[#F6F9F8] px-5 py-10 text-center">
                        <p className="text-xs font-medium text-[#3D524F]">
                            Pilih kategori penggunaan terlebih dahulu untuk
                            menampilkan bobot default pakar dan menyesuaikannya.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
