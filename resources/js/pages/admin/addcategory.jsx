import { Head, Link } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../layouts/adminlayout";

export default function AddCategory() {
    const [name, setName] = useState("");
    const [threshold, setThreshold] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        // Logika simpan CRUD disiapkan pada tahap berikutnya
    };

    return (
        <AdminLayout title="Tambah Kategori">
            <Head title="Tambah Kategori — Admin" />

            <div className="flex flex-col gap-5 font-poppins">
                <div>
                    <Link
                        href="/manage-category"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Kembali</span>
                    </Link>
                </div>

                <section className="max-w-2xl rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
                    <div className="border-b border-[#ACC1BB]/45 pb-4">
                        <h2 className="text-base font-bold text-[#19434A] sm:text-lg">
                            Form{" "}
                            <span className="font-semibold italic text-[#374C30]">
                                Tambah Kategori
                            </span>
                        </h2>
                        <p className="mt-1 text-xs text-[#3D524F]">
                            Masukkan nama kategori kebutuhan pengguna dan ambang batas
                            kelayakan Rule-Based.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="category-name"
                                className="text-xs font-semibold text-[#19434A]"
                            >
                                Nama Kategori
                            </label>
                            <input
                                id="category-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Contoh: Pemula, Travel, Profesional, Action / FPV"
                                className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="category-threshold"
                                className="text-xs font-semibold text-[#19434A]"
                            >
                                Threshold Kelayakan (%)
                            </label>
                            <input
                                id="category-threshold"
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                value={threshold}
                                onChange={(e) => setThreshold(e.target.value)}
                                placeholder="Contoh: 60"
                                className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                            />
                            <p className="text-[11px] text-[#3D524F]/80">
                                Rentang 0–100%. Drone dengan skor Rule-Based di bawah
                                threshold tidak lanjut ke perangkingan MARCOS.
                            </p>
                        </div>

                        <div className="mt-2 flex items-center justify-end gap-2 border-t border-[#ACC1BB]/45 pt-4">
                            <Link
                                href="/manage-category"
                                className="rounded-xl border border-[#ACC1BB] bg-white px-4 py-2 text-xs font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                className="cursor-pointer rounded-xl bg-[#1B424C] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                            >
                                Simpan Kategori
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
