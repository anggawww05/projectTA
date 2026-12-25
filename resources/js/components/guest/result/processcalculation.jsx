import { Check, X } from "lucide-react";
import { useState } from "react";
import { formatRupiah } from "./formatters";

function formatNumber(val, decimals = 4) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) {
        return "-";
    }
    const num = Number(val);
    if (decimals === 0) {
        return Math.round(num).toLocaleString("id-ID");
    }
    return num.toFixed(decimals);
}

function formatMatrixCell(code, val) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) {
        return "-";
    }
    const num = Number(val);
    if (code === "price") {
        return Math.round(num).toLocaleString("id-ID");
    }
    if (Number.isInteger(num)) {
        return num.toLocaleString("id-ID");
    }
    return num.toFixed(2);
}

function StatusTag({ passed, passLabel = "Lolos", failLabel = "Tidak" }) {
    if (passed) {
        return (
            <span className="inline-flex items-center justify-center gap-1.5 font-medium text-[#1B424C]">
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" strokeWidth={2.5} />
                <span>{passLabel}</span>
            </span>
        );
    }

    return (
        <span className="inline-flex items-center justify-center gap-1.5 text-[#3D524F]/65">
            <X className="h-3.5 w-3.5 shrink-0 text-rose-600" strokeWidth={2.5} />
            <span>{failLabel}</span>
        </span>
    );
}

function StepBlock({ title, description, children }) {
    return (
        <div className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-5 sm:p-6">

            <div className="flex items-baseline gap-2.5">
                {/* <span className="text-xs font-bold text-[#374C30]">
                        {stepNumber}
                    </span> */}
                <h3 className="text-base font-bold text-[#19434A]">
                    {title}
                </h3>
            </div>
            {/* {description && (
                    <p className="mt-1 text-xs text-[#3D524F]">{description}</p>
                )} */}

            <div className="mt-4">{children}</div>
        </div>
    );
}

const TABS = [
    { id: "all", label: "Semua Tahap" },
    { id: "rule_based", label: "1. Rule-Based & Filter" },
    { id: "decision", label: "2. Matriks Keputusan" },
    { id: "normalized", label: "3. Normalisasi & Tertimbang" },
    { id: "ranking", label: "4. Utilitas MARCOS" },
    { id: "mean_rank", label: "5. Rank Aggregation (Mean Rank)" },
];

export default function ProcessCalculation({ processData = null }) {
    const [activeTab, setActiveTab] = useState("all");

    if (!processData) {
        return null;
    }

    const summary = processData.summary ?? {};
    const ruleBasedRows = processData.rule_based ?? [];
    const marcos = processData.marcos ?? null;
    const criteria = marcos?.criteria ?? [];
    const decisionMatrix = marcos?.decision_matrix ?? [];
    const normalizedMatrix = marcos?.normalized_matrix ?? [];
    const weightedMatrix = marcos?.weighted_matrix ?? [];
    const rankingRows = marcos?.ranking ?? [];
    const rankAggregationRows = processData.rank_aggregation ?? [];

    const showStep = (id) => activeTab === "all" || activeTab === id;

    return (
        <section
            aria-label="Proses Perhitungan Rekomendasi"
            className="mt-14 border-t border-[#ACC1BB]/60 pt-10 font-poppins"
        >
            {/* Header + Tab navigasi tahap */}
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div>
                    <p className="text-xl font-semibold text-[#374C30] flex items-center justify-center">
                        Proses Perhitungan Algoritma (Rule-Based & MARCOS)
                    </p>
                    {/* <h2 className="mt-1 text-2xl font-bold text-[#19434A] sm:text-3xl">
                        Proses{" "}
                        <span className="italic text-[#374C30]">
                            Rule-Based hingga MARCOS
                        </span>
                    </h2>
                    <p className="mt-1.5 text-sm text-[#3D524F]">
                        Rincian tahapan evaluasi aturan, penyaringan threshold &amp; anggaran, hingga perankingan akhir MARCOS.
                    </p> */}
                </div>

                {/* <div className="flex flex-wrap gap-1.5">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${activeTab === tab.id
                                ? "border-[#1B424C] bg-[#1B424C] text-white"
                                : "border-[#ACC1BB] bg-white text-[#19434A] hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div> */}
            </div>



            <div className="mt-6 flex flex-col gap-6">
                {/* TAHAP 1: Evaluasi Rule-Based & Filter Threshold/Anggaran */}
                {showStep("rule_based") && (
                    <StepBlock
                        title="Evaluasi Rule-Based & Penyaringan Threshold"

                    >
                        <div className="overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="w-10 px-3 py-2.5 font-semibold">No</th>
                                        <th className="px-3 py-2.5 font-semibold">Nama Drone</th>
                                        <th className="px-3 py-2.5 text-right font-semibold">Harga</th>
                                        <th className="px-3 py-2.5 text-right font-semibold">Skor / Maks</th>
                                        <th className="px-3 py-2.5 text-right font-semibold">Kesesuaian</th>
                                        <th className="px-3 py-2.5 text-center font-semibold">Threshold</th>
                                        <th className="px-3 py-2.5 text-center font-semibold">Budget</th>
                                        <th className="px-3 py-2.5 text-center font-semibold">Status Filter</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {ruleBasedRows.map((row, idx) => (
                                        <tr
                                            key={row.drone_id ?? idx}
                                            className={
                                                row.passed_all
                                                    ? "bg-white hover:bg-[#F9FBFA]"
                                                    : "bg-[#FAFDFC]/60 text-[#3D524F]/75"
                                            }
                                        >
                                            <td className="px-3 py-2 tabular-nums">
                                                {idx + 1}
                                            </td>
                                            <td className="px-3 py-2 font-medium text-[#19434A]">
                                                {row.name}
                                            </td>
                                            <td className="px-3 py-2 text-right tabular-nums">
                                                {row.price !== null
                                                    ? formatRupiah(row.price)
                                                    : "-"}
                                            </td>
                                            <td className="px-3 py-2 text-right tabular-nums">
                                                {row.score} / {row.max_score}
                                            </td>
                                            <td className="px-3 py-2 text-right font-semibold tabular-nums text-[#19434A]">
                                                {formatNumber(row.percentage, 2)}%
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <StatusTag
                                                    passed={row.passed_threshold}
                                                    passLabel="Memenuhi"
                                                    failLabel="Kurang"
                                                />
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <StatusTag
                                                    passed={row.passed_budget}
                                                    passLabel="Sesuai"
                                                    failLabel="Melebihi"
                                                />
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <StatusTag
                                                    passed={row.passed_all}
                                                    passLabel="Lolos MARCOS"
                                                    failLabel="Gugur"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </StepBlock>
                )}

                {/* Jika tidak ada drone yang lolos ke MARCOS */}
                {!marcos && activeTab !== "rule_based" && (
                    <div className="rounded-2xl border border-dashed border-[#ACC1BB] bg-[#F6F9F8] px-6 py-8 text-center text-xs text-[#3D524F]">
                        Perhitungan MARCOS tidak dijalankan karena belum ada drone yang lolos penyaringan threshold dan anggaran.
                    </div>
                )}

                {/* TAHAP 2: Kriteria, Bobot & Matriks Keputusan MARCOS (X) + AI / AAI */}
                {marcos && showStep("decision") && (
                    <StepBlock

                        title="Bobot Kriteria & Matriks Keputusan MARCOS (X)"

                    >
                        {/* Tabel ringkas kriteria & bobot */}
                        <div className="mb-5 overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="w-12 px-3 py-2 font-semibold">Kode</th>
                                        <th className="px-3 py-2 font-semibold">Nama Kriteria</th>
                                        <th className="px-3 py-2 font-semibold">Atribut</th>
                                        <th className="px-3 py-2 text-center font-semibold">Tipe</th>
                                        <th className="px-3 py-2 text-right font-semibold">Bobot (%)</th>
                                        <th className="px-3 py-2 text-right font-semibold">Bobot Normalisasi (Wj)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {criteria.map((c, idx) => (
                                        <tr key={c.code} className="hover:bg-[#F9FBFA]">
                                            <td className="px-3 py-2 font-semibold text-[#19434A]">
                                                C{idx + 1}
                                            </td>
                                            <td className="px-3 py-2 font-medium text-[#19434A]">
                                                {c.name}
                                            </td>
                                            <td className="px-3 py-2 text-[11px] text-[#3D524F]">
                                                {c.code}
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <span
                                                    className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${c.type === "benefit"
                                                        ? "border border-[#ACC1BB] bg-[#F3F7F5] text-[#374C30]"
                                                        : "border border-amber-200 bg-amber-50 text-amber-800"
                                                        }`}
                                                >
                                                    {c.type}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 text-right tabular-nums">
                                                {Number.isInteger(Number(c.raw_weight))
                                                    ? `${Number(c.raw_weight)}%`
                                                    : `${formatNumber(c.raw_weight, 2)}%`}
                                            </td>
                                            <td className="px-3 py-2 text-right font-semibold tabular-nums text-[#19434A]">
                                                {formatNumber(c.weight, 4)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Matriks Keputusan X + AI & AAI */}
                        <p className="mb-2 text-xs font-semibold text-[#19434A]">
                            Matriks Keputusan (X) &amp; Solusi Referensi
                        </p>
                        <div className="overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold">
                                            Alternatif
                                        </th>
                                        {criteria.map((c, idx) => (
                                            <th
                                                key={c.code}
                                                title={`${c.name} (${c.type})`}
                                                className="px-3 py-2.5 text-right font-semibold"
                                            >
                                                <div>C{idx + 1}</div>
                                                {/* <div className="text-[10px] font-normal text-[#3D524F]">
                                                    {c.name}
                                                </div> */}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {decisionMatrix.map((row) => (
                                        <tr key={row.drone_id} className="hover:bg-[#F9FBFA]">
                                            <td className="sticky left-0 bg-white px-3 py-2 font-medium text-[#19434A]">
                                                {row.name}
                                            </td>
                                            {criteria.map((c) => (
                                                <td
                                                    key={c.code}
                                                    className="px-3 py-2 text-right tabular-nums"
                                                >
                                                    {formatMatrixCell(c.code, row.values?.[c.code])}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="border-t-2 border-[#ACC1BB]/75 text-xs">
                                    <tr className="font-semibold text-[#19434A]">
                                        <td className="sticky left-0 px-3 py-2">
                                            Solusi Ideal (AI)
                                        </td>
                                        {criteria.map((c) => (
                                            <td
                                                key={c.code}
                                                className="px-3 py-2 text-right tabular-nums"
                                            >
                                                {formatMatrixCell(c.code, marcos.ideal?.[c.code])}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="border-t border-[#ACC1BB]/45 bg-[#FAFDFC] font-semibold text-[#3D524F]">
                                        <td className="sticky left-0 px-3 py-2">
                                            Solusi Anti-Ideal (AAI)
                                        </td>
                                        {criteria.map((c) => (
                                            <td
                                                key={c.code}
                                                className="px-3 py-2 text-right tabular-nums"
                                            >
                                                {formatMatrixCell(c.code, marcos.anti_ideal?.[c.code])}
                                            </td>
                                        ))}
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </StepBlock>
                )}

                {/* TAHAP 3: Matriks Normalisasi (N) & Matriks Tertimbang (V) */}
                {marcos && showStep("normalized") && (
                    <StepBlock

                        title="Matriks Normalisasi (N) & Matriks Tertimbang (V)"

                    >
                        <p className="mb-2 text-xs font-semibold text-[#19434A]">
                            3a. Matriks Normalisasi (N)
                        </p>
                        <div className="overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold">
                                            Alternatif
                                        </th>
                                        {criteria.map((c, idx) => (
                                            <th
                                                key={c.code}
                                                title={c.name}
                                                className="px-3 py-2.5 text-right font-semibold"
                                            >
                                                C{idx + 1}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {normalizedMatrix.map((row) => (
                                        <tr key={row.drone_id} className="hover:bg-[#F9FBFA]">
                                            <td className="sticky left-0 bg-white px-3 py-2 font-medium text-[#19434A]">
                                                {row.name}
                                            </td>
                                            {criteria.map((c) => (
                                                <td
                                                    key={c.code}
                                                    className="px-3 py-2 text-right tabular-nums"
                                                >
                                                    {formatNumber(row.values?.[c.code], 4)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="mt-5 mb-2 text-xs font-semibold text-[#19434A]">
                            3b. Matriks Tertimbang (V = N &times; W) &amp; Total S<sub>i</sub>
                        </p>
                        <div className="overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold">
                                            Alternatif
                                        </th>
                                        {criteria.map((c, idx) => (
                                            <th
                                                key={c.code}
                                                title={c.name}
                                                className="px-3 py-2.5 text-right font-semibold"
                                            >
                                                C{idx + 1}
                                            </th>
                                        ))}
                                        <th className=" px-3 py-2.5 text-right font-bold text-[#19434A]">
                                            S<sub>i</sub>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {weightedMatrix.map((row) => (
                                        <tr key={row.drone_id} className="hover:bg-[#F9FBFA]">
                                            <td className="sticky left-0 bg-white px-3 py-2 font-medium text-[#19434A]">
                                                {row.name}
                                            </td>
                                            {criteria.map((c) => (
                                                <td
                                                    key={c.code}
                                                    className="px-3 py-2 text-right tabular-nums"
                                                >
                                                    {formatNumber(row.values?.[c.code], 4)}
                                                </td>
                                            ))}
                                            <td className="px-3 py-2 text-right font-bold tabular-nums text-[#19434A]">
                                                {formatNumber(row.sum_value, 4)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </StepBlock>
                )}

                {/* TAHAP 4: Utilitas & Perankingan Akhir MARCOS */}
                {marcos && showStep("ranking") && (
                    <StepBlock

                        title="Derajat Utilitas, Fungsi Utilitas & Perankingan Akhir MARCOS"

                    >
                        <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-[#ACC1BB]/55 px-4 py-2.5 text-xs text-[#3D524F]">
                            <span>
                                Total Ideal (S<sub>AI</sub>):{" "}
                                <strong className="text-[#19434A]">
                                    {formatNumber(marcos.ideal_sum, 4)}
                                </strong>
                            </span>
                            <span aria-hidden="true" className="h-3.5 w-px bg-[#ACC1BB]" />
                            <span>
                                Total Anti-Ideal (S<sub>AAI</sub>):{" "}
                                <strong className="text-[#19434A]">
                                    {formatNumber(marcos.anti_ideal_sum, 4)}
                                </strong>
                            </span>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[840px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="w-16 px-3 py-2.5 text-center font-semibold">Rank</th>
                                        <th className="px-3 py-2.5 font-semibold">Nama Drone</th>
                                        <th className="px-3 py-2.5 text-right font-semibold">Rule-Based</th>
                                        <th className="px-3 py-2.5 text-right font-semibold">S<sub>i</sub></th>
                                        <th className="px-3 py-2.5 text-right font-semibold">K<sub>i</sub><sup>&minus;</sup></th>
                                        <th className="px-3 py-2.5 text-right font-semibold">K<sub>i</sub><sup>+</sup></th>
                                        <th className="px-3 py-2.5 text-right font-semibold">f(K<sub>i</sub><sup>&minus;</sup>)</th>
                                        <th className="px-3 py-2.5 text-right font-semibold">f(K<sub>i</sub><sup>+</sup>)</th>
                                        <th className="px-3 py-2.5 text-right font-bold text-[#19434A]">
                                            f(K<sub>i</sub>) Akhir
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {rankingRows.map((row) => (
                                        <tr
                                            key={row.drone_id}
                                            className={
                                                row.rank === 1
                                                    ? " font-medium"
                                                    : "hover:bg-[#F9FBFA]"
                                            }
                                        >
                                            <td className="px-3 py-2.5 text-center font-bold text-[#1B424C]">
                                                #{row.rank}
                                            </td>
                                            <td className="px-3 py-2.5 font-medium text-[#19434A]">
                                                {row.name}
                                            </td>
                                            <td className="px-3 py-2.5 text-right tabular-nums text-[#374C30]">
                                                {formatNumber(row.percentage, 2)}%
                                            </td>
                                            <td className="px-3 py-2.5 text-right tabular-nums">
                                                {formatNumber(row.sum_value, 4)}
                                            </td>
                                            <td className="px-3 py-2.5 text-right tabular-nums">
                                                {formatNumber(row.k_minus, 4)}
                                            </td>
                                            <td className="px-3 py-2.5 text-right tabular-nums">
                                                {formatNumber(row.k_plus, 4)}
                                            </td>
                                            <td className="px-3 py-2.5 text-right tabular-nums">
                                                {formatNumber(row.f_minus, 4)}
                                            </td>
                                            <td className="px-3 py-2.5 text-right tabular-nums">
                                                {formatNumber(row.f_plus, 4)}
                                            </td>
                                            <td className="px-3 py-2.5 text-right font-bold tabular-nums text-[#1B424C]">
                                                {formatNumber(row.marcos_score, 4)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </StepBlock>
                )}

                {/* TAHAP 5: Rank Aggregation (Mean Rank) */}
                {marcos && showStep("mean_rank") && (
                    <StepBlock

                        title="Hasil Akhir Rank Aggregation (Mean Rank)"

                    >
                        <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-[#ACC1BB]/55 px-4 py-2.5 text-xs text-[#3D524F]">
                            <span>
                                Rumus:{" "}
                                <strong className="text-[#19434A]">
                                    Mean Rank = (R<sub>RB</sub> + R<sub>MARCOS</sub>) / 2
                                </strong>
                            </span>
                            <span aria-hidden="true" className="h-3.5 w-px bg-[#ACC1BB]" />
                            <span>
                                Total Kandidat Terurut:{" "}
                                <strong className="text-[#1B424C]">
                                    {rankAggregationRows.length} drone
                                </strong>
                            </span>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-[#ACC1BB]/60">
                            <table className="w-full min-w-[860px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-[#ACC1BB]/55 text-[#374C30]">
                                        <th className="w-24 px-3 py-2.5 text-center font-semibold">
                                            Rank Akhir
                                        </th>
                                        <th className="px-3 py-2.5 font-semibold">
                                            Nama Drone
                                        </th>
                                        <th className="px-3 py-2.5 text-right font-semibold">
                                            Harga
                                        </th>
                                        <th className="px-3 py-2.5 text-right font-semibold">
                                            Rule-Based
                                        </th>
                                        <th className="px-3 py-2.5 text-center font-semibold">
                                            R<sub>RB</sub>
                                        </th>
                                        <th className="px-3 py-2.5 text-right font-semibold">
                                            f(K<sub>i</sub>) MARCOS
                                        </th>
                                        <th className="px-3 py-2.5 text-center font-semibold">
                                            R<sub>MARCOS</sub>
                                        </th>
                                        <th className="px-3 py-2.5 text-center font-semibold">
                                            Total Rank
                                        </th>
                                        <th className="w-28 bg-[#EEF4F2] px-3 py-2.5 text-center font-bold text-[#19434A]">
                                            Mean Rank
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ACC1BB]/35 text-[#3D524F]">
                                    {rankAggregationRows.length > 0 ? (
                                        rankAggregationRows.map((row) => (
                                            <tr
                                                key={row.drone_id}
                                                className={
                                                    row.rank === 1
                                                        ? " font-medium"
                                                        : "bg-white hover:bg-[#F9FBFA]"
                                                }
                                            >
                                                <td className="px-3 py-2.5 text-center font-bold text-[#1B424C]">
                                                    #{row.rank}
                                                </td>
                                                <td className="px-3 py-2.5 font-medium text-[#19434A]">
                                                    {row.name}
                                                </td>
                                                <td className="px-3 py-2.5 text-right tabular-nums">
                                                    {row.price !== null
                                                        ? formatRupiah(row.price)
                                                        : "-"}
                                                </td>
                                                <td className="px-3 py-2.5 text-right tabular-nums text-[#374C30]">
                                                    {formatNumber(row.percentage, 2)}%
                                                </td>
                                                <td className="px-3 py-2.5 text-center font-semibold text-[#374C30]">
                                                    #{row.rank_rb}
                                                </td>
                                                <td className="px-3 py-2.5 text-right tabular-nums text-[#19434A]">
                                                    {formatNumber(row.marcos_score, 4)}
                                                </td>
                                                <td className="px-3 py-2.5 text-center font-semibold text-[#19434A]">
                                                    #{row.rank_marcos}
                                                </td>
                                                <td className="px-3 py-2.5 text-center tabular-nums">
                                                    {row.total_rank}
                                                </td>
                                                <td className="px-3 py-2.5 text-center font-bold tabular-nums text-[#1B424C]">
                                                    {Number.isInteger(Number(row.mean_rank))
                                                        ? Number(row.mean_rank)
                                                        : formatNumber(row.mean_rank, 1)}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={9}
                                                className="px-4 py-6 text-center text-xs text-[#3D524F]"
                                            >
                                                Belum ada kandidat untuk dilakukan agregasi peringkat.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </StepBlock>
                )}
            </div>
        </section>
    );
}
