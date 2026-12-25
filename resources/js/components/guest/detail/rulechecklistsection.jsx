import { Check, X } from "lucide-react";
import { formatFriendlyRuleLabel } from "../result/formatters";
import Headline from "./headline";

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

export default function RuleChecklistSection({ ruleEvaluation }) {
    const data = ruleEvaluation ?? {};
    const rules = Array.isArray(data.rules) ? data.rules : [];

    return (
        <section className="flex h-full flex-col justify-between rounded-2xl border border-[#ACC1BB]/75 bg-white p-6 font-poppins">
            <div>
                <Headline
                    title="Kesesuaian"
                    highlight="Rule"
                    meta={`Kategori ${data.category ?? "Travel"}`}
                />

                {/* Daftar Rule: style seragam dengan Insight Kesesuaian Kategori di halaman komparasi */}
                <div className="mt-4 overflow-hidden rounded-xl border border-[#ACC1BB]/60 bg-white">
                    <table className="w-full border-collapse text-left text-lg sm:text-sm">
                        <thead>
                            <tr className="border-b border-[#ACC1BB]/55 font-semibold">
                                <th className="px-4 py-3">Skor Rule-Based</th>
                                <th className="w-28 px-4 py-3 text-right">{data.percentage != null
                                    ? `${Number(data.percentage).toFixed(0)}%`
                                    : "-"}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ACC1BB]/35">
                            {rules.length > 0 ? (
                                rules.map((rule, index) => (
                                    <tr
                                        key={`${rule.label ?? "rule"}-${index}`}
                                        className="hover:bg-[#F9FBFA]"
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-600">
                                            {formatFriendlyRuleLabel(rule.label)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <RuleStatusCell
                                                status={resolveStatus(rule)}
                                            />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={2}
                                        className="px-4 py-6 text-center text-xs text-gray-600"
                                    >
                                        Belum ada aturan aktif untuk kategori ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
