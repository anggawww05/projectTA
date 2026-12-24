import Headline from "./headline";
import Spesification from "./spesification";

const DEFAULT_SPECS = [
    { label: "Berat", value: "249 gram" },
    { label: "Durasi Terbang", value: "34 menit" },
    { label: "Jarak Transmisi", value: "10 km" },
    { label: "Kecepatan Maksimum", value: "16 m/s" },
    { label: "Resolusi Video", value: "4K 60fps" },
    { label: "Resolusi Foto", value: "48 MP" },
    { label: "Jumlah Baterai", value: "3 unit" },
    { label: "Tahun Produksi", value: "2024" },
];

export default function SpesificationSection({ specs }) {
    const items =
        Array.isArray(specs) && specs.length > 0 ? specs : DEFAULT_SPECS;

    return (
        <section className="h-full rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
            <Headline title="Spesifikasi" highlight="Drone" />

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {items.map((spec) => (
                    <Spesification
                        key={spec.label}
                        label={spec.label}
                        value={spec.value}
                    />
                ))}
            </div>
        </section>
    );
}
