import { useEffect, useState } from "react";
import GuestLayout from "../../layouts/guestlayout";

export default function Temp({
    recommendations = [],
    category,
}) {
    const [selectedDrone, setSelectedDrone] = useState(null);

    useEffect(() => {
        if (!selectedDrone) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setSelectedDrone(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedDrone]);

    const passedRules = (selectedDrone?.rules ?? []).filter(
        (rule) => rule.status === "passed"
    );
    const failedRules = (selectedDrone?.rules ?? []).filter(
        (rule) => rule.status !== "passed"
    );

    return (
        <GuestLayout>
            <section className="mx-auto max-w-7xl px-6 pt-28 pb-20">
                <h1 className="text-3xl font-bold text-[#19434A]">
                    Hasil Rule-Based
                </h1>

                <p className="mt-2 text-sm text-gray-600">
                    Kategori: <span className="font-semibold text-[#19434A]">{category}</span> &middot; Klik baris atau tombol Detail untuk melihat rincian aturan.
                </p>

                <div className="mt-8 overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-[#19434A] text-white">
                                <th className="p-3 text-left">No.</th>
                                <th className="p-3 text-left">Nama Drone</th>
                                <th className="p-3 text-center">Skor</th>
                                <th className="p-3 text-center">Persentase</th>
                                <th className="p-3 text-center">Detail Rule</th>
                            </tr>
                        </thead>

                        <tbody>
                            {recommendations.map((drone, index) => (
                                <tr
                                    key={drone.drone_id}
                                    onClick={() => setSelectedDrone(drone)}
                                    className="cursor-pointer border-b border-gray-200 hover:bg-gray-50"
                                >
                                    <td className="p-3">
                                        {index + 1}
                                    </td>

                                    <td className="p-3 font-medium text-[#19434A]">
                                        {drone.name}
                                    </td>

                                    <td className="p-3 text-center font-mono">
                                        {drone.score}/{drone.max_score}
                                    </td>

                                    <td className="p-3 text-center font-mono font-semibold">
                                        {Number(drone.percentage).toFixed(2)}%
                                    </td>

                                    <td className="p-3 text-center">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedDrone(drone);
                                            }}
                                            className="cursor-pointer rounded border border-[#19434A]/40 px-3 py-1 text-xs font-medium text-[#19434A] hover:bg-[#19434A] hover:text-white"
                                        >
                                            Lihat
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Popup sederhana rincian aturan cocok / tidak cocok */}
            {selectedDrone && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setSelectedDrone(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-gray-200 pb-3">
                            <div>
                                <h2 className="text-lg font-bold text-[#19434A]">
                                    {selectedDrone.name}
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-600">
                                    Kategori: {category} &middot; Skor:{" "}
                                    <span className="font-mono font-semibold text-[#19434A]">
                                        {selectedDrone.score}/{selectedDrone.max_score} ({Number(selectedDrone.percentage).toFixed(2)}%)
                                    </span>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedDrone(null)}
                                className="cursor-pointer rounded px-2 py-1 text-sm font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col gap-5 text-xs">
                            {/* Rule yang Cocok */}
                            <div>
                                <h3 className="font-semibold text-emerald-700">
                                    Cocok ({passedRules.length})
                                </h3>
                                {passedRules.length > 0 ? (
                                    <table className="mt-2 w-full border-collapse border border-gray-200">
                                        <thead>
                                            <tr className="bg-emerald-50 text-left text-emerald-900">
                                                <th className="border-b border-gray-200 px-3 py-2">Aturan</th>
                                                <th className="border-b border-gray-200 px-3 py-2">Nilai Drone</th>
                                                <th className="border-b border-gray-200 px-3 py-2 text-right">Poin</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {passedRules.map((rule, idx) => (
                                                <tr key={idx} className="border-b border-gray-100">
                                                    <td className="px-3 py-2 font-medium text-gray-800">
                                                        {rule.label}
                                                    </td>
                                                    <td className="px-3 py-2 font-mono text-gray-600">
                                                        {rule.actual}
                                                    </td>
                                                    <td className="px-3 py-2 text-right font-mono font-semibold text-emerald-700">
                                                        +{rule.points}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <p className="mt-1 text-gray-500">
                                        Tidak ada aturan yang cocok.
                                    </p>
                                )}
                            </div>

                            {/* Rule yang Tidak Cocok / Unknown */}
                            <div>
                                <h3 className="font-semibold text-rose-700">
                                    Tidak Cocok ({failedRules.length})
                                </h3>
                                {failedRules.length > 0 ? (
                                    <table className="mt-2 w-full border-collapse border border-gray-200">
                                        <thead>
                                            <tr className="bg-rose-50 text-left text-rose-900">
                                                <th className="border-b border-gray-200 px-3 py-2">Aturan</th>
                                                <th className="border-b border-gray-200 px-3 py-2">Nilai Drone</th>
                                                <th className="border-b border-gray-200 px-3 py-2 text-center">Keterangan</th>
                                                <th className="border-b border-gray-200 px-3 py-2 text-right">Poin</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {failedRules.map((rule, idx) => (
                                                <tr key={idx} className="border-b border-gray-100">
                                                    <td className="px-3 py-2 font-medium text-gray-800">
                                                        {rule.label}
                                                    </td>
                                                    <td className="px-3 py-2 font-mono text-gray-600">
                                                        {rule.actual}
                                                    </td>
                                                    <td className="px-3 py-2 text-center text-gray-600">
                                                        {rule.status === "unknown"
                                                            ? "Data kosong"
                                                            : "Tidak memenuhi"}
                                                    </td>
                                                    <td className="px-3 py-2 text-right font-mono text-gray-400">
                                                        0 / {rule.points}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <p className="mt-1 text-gray-500">
                                        Semua aturan terpenuhi.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end border-t border-gray-200 pt-3">
                            <button
                                type="button"
                                onClick={() => setSelectedDrone(null)}
                                className="cursor-pointer rounded bg-[#19434A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#374C30]"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </GuestLayout>
    );
}
