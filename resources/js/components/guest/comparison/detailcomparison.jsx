import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatFriendlyRuleLabel, formatRupiah } from "../result/formatters";
import SpecComparison from "./speccomparison";

function parseInTheBox(raw) {
    if (!raw || typeof raw !== "string") return [];
    const text = raw.trim();
    if (!text) return [];

    let parts;
    if (/\r?\n/.test(text)) {
        parts = text.split(/\r?\n+/);
    } else if (/[;•]/.test(text)) {
        parts = text.split(/[;•]+/);
    } else {
        parts = text.split(/,(?![^()]*\))/);
    }

    return parts
        .map((item) => item.replace(/^[\s\-–—•*]+|^\d+[.)]\s*/g, "").trim())
        .filter(Boolean);
}

    function RuleStatusCell({ status }) {
        if (status === "passed") {
            return (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1B424C]">
                    <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={2.5} />
                    <span>Ya</span>
                </span>
            );
        }

        if (status === "failed") {
            return (
                <span className="inline-flex items-center gap-1.5 text-[#3D524F]/65">
                    <X className="h-3.5 w-3.5 text-rose-600" strokeWidth={2.5} />
                    <span>Tidak</span>
                </span>
            );
        }

        return <span className="text-[#3D524F]/60">Tidak terdata</span>;
    }

    function ProductOverviewCard({ drone }) {
        const items = parseInTheBox(drone.in_the_box);

        return (
            <article className="flex flex-col rounded-2xl border border-[#ACC1BB]/75 bg-white p-5 sm:p-6">
                {/* 1 Foto Utama */}
                <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-white">
                    {drone.image ? (
                        <img
                            src={drone.image}
                            alt={drone.name}
                            className="h-full w-full object-contain p-4"
                        />
                    ) : (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                            <div className="absolute -top-10 -right-8 h-40 w-40 rounded-[52%_48%_60%_40%/44%_56%_44%_56%] bg-[#1B424C]/80" />
                            <div className="absolute -bottom-10 -left-8 h-32 w-36 rounded-[58%_42%_46%_54%/54%_46%_54%_46%] bg-[#ACC1BB]/70" />
                        </div>
                    )}
                </div>

                {/* Nama Drone & Harga (tanpa deskripsi) */}
                <div className="mt-5">
                    <h2 className="text-lg font-bold leading-snug text-[#19434A] sm:text-xl">
                        {drone.name}
                    </h2>
                    <p className="mt-1 text-[#374C30]">
                        {drone.price !== null && drone.price !== undefined
                            ? formatRupiah(drone.price)
                            : "Tidak terdata"}
                    </p>
                </div>

                {/* In The Box */}
                {/* <div className="mt-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#374C30]">
                    In The Box
                </h3>
                <div className="mt-2.5 max-h-44 overflow-y-auto pr-2">
                    {items.length > 0 ? (
                        <ul className="space-y-1.5 text-sm leading-6 text-[#3D524F]">
                            {items.map((item, idx) => (
                                <li
                                    key={`${item}-${idx}`}
                                    className="flex items-start gap-2.5"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#374C30]"
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-xs text-[#3D524F]/60">
                            Data isi paket belum tersedia.
                        </p>
                    )}
                </div>
            </div> */}
            </article>
        );
    }

    export default function DetailComparison({
        comparedDrones = null,
        categories = [],
        insightsByCategory = {},
        initialCategoryId = "",
    }) {
        const defaultCat =
            initialCategoryId ||
            (categories[0]?.id ? String(categories[0].id) : "");

        const [activeCategoryId, setActiveCategoryId] = useState(defaultCat);

        useEffect(() => {
            if (initialCategoryId) {
                setActiveCategoryId(initialCategoryId);
            }
        }, [initialCategoryId]);

        // if (!Array.isArray(comparedDrones) || comparedDrones.length < 2) {
        //     return (
        //         <div className="mt-8 rounded-2xl border border-dashed border-[#ACC1BB] bg-[#F6F9F8] px-6 py-12 text-center">
        //             <p className="text-sm font-medium text-[#19434A]">
        //                 Pilih 2 drone pada formulir di atas untuk melihat perbandingan.
        //             </p>
        //         </div>
        //     );
        // }

        if (!Array.isArray(comparedDrones) || comparedDrones.length < 2) {
            return null;
        }

        const [drone1, drone2] = comparedDrones;
        const activeInsight = insightsByCategory[String(activeCategoryId)] ?? null;
        const insightRules = activeInsight?.rules ?? [];

        return (
            <div className="mt-8 flex flex-col gap-12">
                {/* Bagian 1: 1 Foto Utama, Nama Drone & In The Box */}
                <section
                    aria-label="Ringkasan Produk Komparasi"
                    className="grid grid-cols-1 gap-6 md:grid-cols-2"
                >
                    <ProductOverviewCard drone={drone1} />
                    <ProductOverviewCard drone={drone2} />
                </section>

                {/* Bagian 2: Spesifikasi (komponen modular) */}
                <SpecComparison drone1={drone1} drone2={drone2} />

                {/* Bagian 3: Insight True / False Sesuai Kategori */}
                <section aria-label="Insight Kesesuaian Kategori">
                    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <h2 className="text-xl font-bold text-[#19434A]">
                            Insight{" "}
                            <span className="font-semibold italic text-[#374C30]">
                                Kesesuaian Kategori
                            </span>
                        </h2>

                        <div className="flex flex-wrap gap-5">
                            {categories.map((cat) => {
                                const isActive =
                                    String(cat.id) === String(activeCategoryId);
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setActiveCategoryId(String(cat.id))
                                        }
                                        className={`cursor-pointer border-b-2 pb-1 text-xs text-black transition-colors ${isActive
                                            ? "border-[#1B424C] text-[#19434A]"
                                            : "border-transparent text-[#3D524F]/70 hover:text-[#19434A]"
                                            }`}
                                    >
                                        {cat.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {activeInsight ? (
                        <div className="overflow-hidden rounded-xl border border-[#ACC1BB]/60 bg-white font-poppins">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-[#ACC1BB]/55 text-md font-semibold text-[#374C30]">
                                            <th className="w-72 px-4 py-3">
                                                Aturan
                                            </th>
                                            <th className="px-4 py-3 text-[#19434A]">
                                                <div>{drone1.name}</div>

                                            </th>
                                            <th className="px-4 py-3 text-[#19434A]">
                                                <div>{drone2.name}</div>

                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#ACC1BB]/35 text-xs sm:text-sm">
                                        {insightRules.length > 0 ? (
                                            insightRules.map((rule, idx) => (
                                                <tr
                                                    key={`${rule.label}-${idx}`}
                                                    className="hover:bg-[#F9FBFA]"
                                                >
                                                    <td className="px-4 py-3 font-medium text-[#19434A]">
                                                        {formatFriendlyRuleLabel(
                                                            rule.label
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <RuleStatusCell
                                                            status={rule.drone_1}
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <RuleStatusCell
                                                            status={rule.drone_2}
                                                        />
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={3}
                                                    className="px-4 py-6 text-center text-xs text-[#3D524F]"
                                                >
                                                    Belum ada aturan aktif untuk kategori ini.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <p className="py-4 text-xs text-[#3D524F]">
                            Belum ada data kategori untuk dievaluasi.
                        </p>
                    )}
                </section>
            </div>
        );
    }
