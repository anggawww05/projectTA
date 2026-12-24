import { Check, HelpCircle, X } from "lucide-react";
import Headline from "./headline";

const DEFAULT_RULE_EVALUATION = {
    category: "Travel",
    percentage: 75,
    score: 12,
    maxScore: 16,
    rules: [
        {
            label: "Berat <= 250 gram",
            points: 5,
            status: "passed",
        },
        {
            label: "Jumlah Baterai >= 2 unit",
            points: 4,
            status: "passed",
        },
        {
            label: "Durasi Terbang >= 25 menit",
            points: 3,
            status: "passed",
        },
        {
            label: "Fitur Active Track",
            points: 4,
            status: "failed",
        },
    ],
};

function resolveStatus(rule) {
    if (rule.status) {
        return rule.status;
    }
    if (rule.passed === true) {
        return "passed";
    }
    if (rule.passed === false) {
        return "failed";
    }
    return "unknown";
}

export default function RuleChecklistSection({ ruleEvaluation }) {
    const data = ruleEvaluation ?? DEFAULT_RULE_EVALUATION;
    const rules = Array.isArray(data.rules) ? data.rules : [];

    const passedCount = rules.filter(
        (rule) => resolveStatus(rule) === "passed"
    ).length;

    return (
        <section className="flex h-full flex-col justify-between rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
            <div>
                <Headline
                    title="Kesesuaian"
                    highlight="Rule"
                    meta={`Kategori ${data.category ?? "Travel"}`}
                />

                {/* Ringkasan skor kategori */}
                <div className="mt-5 flex items-center justify-between rounded-xl border border-[#ACC1BB]/55 bg-[#F6F9F8] px-4 py-3">
                    <div>
                        <p className="text-sm font-semibold text-[#19434A]">
                            Skor Rule-Based
                        </p>
                        <p className="mt-0.5 text-xs text-[#3D524F]">
                            {passedCount} dari {rules.length} aturan terpenuhi
                            {data.score !== undefined && data.maxScore !== undefined
                                ? ` (${data.score}/${data.maxScore} poin)`
                                : ""}
                        </p>
                    </div>
                    <span className="text-xl font-bold text-[#19434A]">
                        {data.percentage != null
                            ? `${Number(data.percentage).toFixed(0)}%`
                            : "-"}
                    </span>
                </div>

                {/* Daftar Rule: Hijau terpenuhi, Merah tidak terpenuhi */}
                <ul className="mt-4 flex flex-col gap-2.5">
                    {rules.map((rule, index) => {
                        const status = resolveStatus(rule);
                        const isPassed = status === "passed";
                        const isFailed = status === "failed";

                        const rowStyle = isPassed
                            ? "border-emerald-200 bg-emerald-50/70"
                            : isFailed
                                ? "border-rose-200 bg-rose-50/70"
                                : "border-dashed border-amber-200 bg-amber-50/70";

                        const iconWrapStyle = isPassed
                            ? "bg-emerald-600 text-white"
                            : isFailed
                                ? "bg-rose-600 text-white"
                                : "bg-amber-500 text-white";

                        const statusTextStyle = isPassed
                            ? "text-emerald-700"
                            : isFailed
                                ? "text-rose-700"
                                : "text-amber-800";

                        const statusLabel = isPassed
                            ? "Terpenuhi"
                            : isFailed
                                ? "Tidak Terpenuhi"
                                : "UNKNOWN";

                        return (
                            <li
                                key={rule.label ?? index}
                                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 ${rowStyle}`}
                            >
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${iconWrapStyle}`}
                                    >
                                        {isPassed ? (
                                            <Check className="h-3 w-3" strokeWidth={2.5} />
                                        ) : isFailed ? (
                                            <X className="h-3 w-3" strokeWidth={2.5} />
                                        ) : (
                                            <HelpCircle className="h-3 w-3" strokeWidth={2.25} />
                                        )}
                                    </span>

                                    <p className="truncate text-sm font-medium text-[#19434A]">
                                        {rule.label}
                                    </p>
                                </div>

                                <span
                                    className={`shrink-0 text-xs font-semibold ${statusTextStyle}`}
                                >
                                    {statusLabel}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>

        </section>
    );
}
