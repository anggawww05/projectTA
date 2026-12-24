import { Head, Link } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../layouts/adminlayout";

export default function AddCriteria({ categories = [] }) {
    const [name, setName] = useState("");
    const [type, setType] = useState("benefit");
    const [weight, setWeight] = useState("");
    const [categoryId, setCategoryId] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        // Logika simpan CRUD disiapkan pada tahap berikutnya
    };

    return (
        <AdminLayout title="Tambah Kriteria">
            <Head title="Tambah Kriteria — Admin" />

            <div className="flex flex-col gap-5 font-poppins">
                <div>
                    <Link
                        href="/manage-criteria"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Kembali</span>
                    </Link>
                </div>

                <section className="max-w-screen rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
                    <div className="border-b border-[#ACC1BB]/45 pb-4">
                        <h2 className="text-base font-bold text-[#19434A] sm:text-lg">
                            Form{" "}
                            <span className="font-semibold italic text-[#374C30]">
                                Tambah Kriteria
                            </span>
                        </h2>
                        {/* <p className="mt-1 text-xs text-[#3D524F]">
                            Tambahkan kriteria teknis numerik beserta tipe dan bobotnya
                            untuk perangkingan MARCOS.
                        </p> */}

                    </div>

                    <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="rule-category"
                                className="text-xs font-semibold text-[#19434A]"
                            >
                                Kategori Kebutuhan
                            </label>
                            <select
                                id="rule-category"
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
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
                                htmlFor="criteria-name"
                                className="text-xs font-semibold text-[#19434A]"
                            >
                                Nama Kriteria
                            </label>
                            <input
                                id="criteria-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Contoh: Price, Weight, Max Speed, Flight Time"
                                className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="criteria-type"
                                    className="text-xs font-semibold text-[#19434A]"
                                >
                                    Tipe Kriteria
                                </label>
                                <select
                                    id="criteria-type"
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                >
                                    <option value="benefit">
                                        Benefit (Semakin besar semakin baik)
                                    </option>
                                    <option value="cost">
                                        Cost (Semakin kecil semakin baik)
                                    </option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="criteria-weight"
                                    className="text-xs font-semibold text-[#19434A]"
                                >
                                    Bobot Kriteria (%)
                                </label>
                                <div className="relative">
                                    <input
                                        id="criteria-weight"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={weight}
                                        onChange={(e) =>
                                            setWeight(e.target.value)
                                        }
                                        placeholder="Contoh: 15"
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                                    />
                                    <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#3D524F]">
                                        %
                                    </span>
                                </div>
                                <p className="text-[11px] text-[#3D524F]">
                                    Masukkan persentase 0–100 (total ideal per
                                    kategori 100%; MARCOS otomatis menormalisasi
                                    ke 1.0).
                                </p>
                            </div>
                        </div>

                        <div className="mt-2 flex items-center justify-end gap-2 border-t border-[#ACC1BB]/45 pt-4">
                            <Link
                                href="/manage-criteria"
                                className="rounded-xl border border-[#ACC1BB] bg-white px-4 py-2 text-xs font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                className="cursor-pointer rounded-xl bg-[#1B424C] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                            >
                                Simpan Kriteria
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
