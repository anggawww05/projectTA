import { Check, X } from "lucide-react";

const SPEC_ROWS = [
    { key: "brand", label: "Merek", type: "text" },
    { key: "weight", label: "Berat", type: "text" },
    { key: "flight_time", label: "Durasi Terbang", type: "text" },
    { key: "max_speed", label: "Kecepatan Maksimum", type: "text" },
    { key: "max_wind_resistance", label: "Ketahanan Angin", type: "text" },
    { key: "sensor_size", label: "Ukuran Sensor", type: "text" },
    { key: "photo_resolution", label: "Resolusi Foto", type: "text" },
    { key: "video_resolution", label: "Resolusi Video", type: "text" },
    { key: "battery_count", label: "Jumlah Baterai", type: "text" },
    { key: "release_year", label: "Tahun Rilis", type: "text" },
    { key: "volume_dimension", label: "Volume / Dimensi", type: "text" },
    { key: "propeller_guard", label: "Propeller Guard", type: "boolean" },
    { key: "goggle_support", label: "Goggle Support", type: "boolean" },
    { key: "manual_mode", label: "Manual Mode", type: "boolean" },
    { key: "log_profile", label: "Log Profile", type: "boolean" },
    { key: "active_track", label: "Active Track", type: "boolean" },
    { key: "gesture_control", label: "Gesture Control", type: "boolean" },
    { key: "quick_shot", label: "Quick Shot", type: "boolean" },
    { key: "hyperlapse", label: "Hyperlapse", type: "boolean" },
    { key: "low_light", label: "Low Light", type: "boolean" },
];

function SpecCell({ value, type }) {
    if (value === null || value === undefined || value === "") {
        return <span className="text-[#3D524F]/60">Tidak terdata</span>;
    }

    if (type === "boolean") {
        return value ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1B424C]">
                <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={2.5} />
                <span>Ya</span>
            </span>
        ) : (
            <span className="inline-flex items-center gap-1.5 text-[#3D524F]/65">
                <X className="h-3.5 w-3.5 text-rose-600" strokeWidth={2.5} />
                <span>Tidak</span>
            </span>
        );
    }

    return <span className="tabular-nums text-[#19434A]">{value}</span>;
}

export default function SpecComparison({ drone1, drone2 }) {
    if (!drone1 || !drone2) {
        return null;
    }

    return (
        <section aria-label="Perbandingan Spesifikasi">
            <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-xl font-bold text-[#19434A]">
                    Spesifikasi{" "}
                    <span className="font-semibold italic text-[#374C30]">
                        Teknis
                    </span>
                </h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#ACC1BB]/60 bg-white font-poppins">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#ACC1BB]/55 text-md font-semibold text-[#374C30]">
                                <th className="w-56 px-4 py-3">Spesifikasi</th>
                                <th className="px-4 py-3 text-[#19434A]">
                                    {drone1.name}
                                </th>
                                <th className="px-4 py-3 text-[#19434A]">
                                    {drone2.name}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ACC1BB]/35 text-xs sm:text-sm">
                            {SPEC_ROWS.map((row) => (
                                <tr key={row.key} className="hover:bg-[#F9FBFA]">
                                    <td className="px-4 py-3 font-medium text-[#3D524F]">
                                        {row.label}
                                    </td>
                                    <td className="px-4 py-3">
                                        <SpecCell
                                            value={drone1.specs?.[row.key]}
                                            type={row.type}
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <SpecCell
                                            value={drone2.specs?.[row.key]}
                                            type={row.type}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
