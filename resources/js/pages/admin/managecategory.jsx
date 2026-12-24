import { Head, Link, router } from "@inertiajs/react";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../layouts/adminlayout";

const ITEMS_PER_PAGE = 10;

function CellValue({ value, suffix = "" }) {
    if (value === null || value === undefined || value === "") {
        return (
            <span className="inline-block rounded border border-dashed border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                UNKNOWN
            </span>
        );
    }

    return (
        <span>
            {value}
            {suffix}
        </span>
    );
}

export default function ManageCategory({ categories = [], searchQuery = "" }) {
    const [search, setSearch] = useState(searchQuery);
    const [currentPage, setCurrentPage] = useState(1);

    const totalItems = categories.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const rows = categories.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = search.trim();

        router.get(
            "/manage-category",
            trimmed ? { q: trimmed } : {},
            { preserveState: true, replace: true }
        );
    };

    return (
        <AdminLayout title="Kelola Kategori">
            <Head title="Kelola Kategori — Admin" />

            <div className="flex flex-col gap-5 font-poppins">
                {/* Baris judul, pencarian & tambah kategori */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <h2 className="text-base font-bold text-[#19434A]">
                        Daftar Kategori{" "}
                        <span className="font-normal text-[#3D524F]">
                            ({categories.length})
                        </span>
                    </h2>

                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <form
                            onSubmit={handleSearch}
                            className="flex w-full items-center gap-2 sm:w-auto"
                        >
                            <div className="relative flex-1 sm:w-64">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3D524F]/70" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama kategori..."
                                    className="w-full rounded-xl border border-[#ACC1BB] bg-white py-2 pr-3 pl-9 text-sm text-[#19434A] placeholder:text-[#3D524F]/60 outline-none focus:border-[#1B424C]"
                                />
                            </div>
                            <button
                                type="submit"
                                className="cursor-pointer rounded-xl border border-[#ACC1BB] bg-white px-4 py-2 text-xs font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                            >
                                Cari
                            </button>
                        </form>

                        <Link
                            href="/manage-category/add"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Tambah Kategori</span>
                        </Link>
                    </div>
                </div>

                {/* Tabel data kategori */}
                <div className="overflow-hidden rounded-xl border border-[#ACC1BB]/70 bg-white font-poppins">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-[#ACC1BB]/55 bg-[#F6F9F8] text-xs font-semibold text-[#374C30]">
                                    <th className="w-12 px-4 py-3">No</th>
                                    <th className="px-4 py-3">Nama Kategori</th>
                                    <th className="px-4 py-3">Threshold Rule-Based</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#ACC1BB]/40 text-[#3D524F]">
                                {rows.length > 0 ? (
                                    rows.map((category, index) => (
                                        <tr
                                            key={category.id ?? index}
                                            className="hover:bg-[#F9FBFA]"
                                        >
                                            <td className="px-4 py-3 text-xs text-[#3D524F]">
                                                {startIndex + index + 1}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-[#19434A]">
                                                {category.name}
                                            </td>
                                            <td className="px-4 py-3">
                                                <CellValue
                                                    value={
                                                        category.threshold !== null &&
                                                        category.threshold !== undefined
                                                            ? Number(category.threshold)
                                                            : null
                                                    }
                                                    suffix="%"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-2 text-xs font-medium">
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer rounded-lg border border-[#ACC1BB]/80 px-2.5 py-1 text-[#374C30] hover:border-[#374C30] hover:bg-[#F3F7F5]"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-sm text-[#3D524F]"
                                        >
                                            Belum ada data kategori.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {totalItems > ITEMS_PER_PAGE && (
                        <div className="flex items-center justify-between border-t border-[#ACC1BB]/50 bg-white px-4 py-3 text-xs text-[#3D524F]">
                            <span>
                                {startIndex + 1}–
                                {Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} dari{" "}
                                {totalItems} data
                            </span>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setCurrentPage(safePage - 1)}
                                    className="cursor-pointer rounded-lg border border-[#ACC1BB] px-3 py-1 font-medium text-[#19434A] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sebelumnya
                                </button>
                                <span className="font-medium text-[#19434A]">
                                    {safePage} / {totalPages}
                                </span>
                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage(safePage + 1)}
                                    className="cursor-pointer rounded-lg border border-[#ACC1BB] px-3 py-1 font-medium text-[#19434A] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Berikutnya
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
