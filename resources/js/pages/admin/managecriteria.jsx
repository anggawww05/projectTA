import { Head, Link, router, usePage } from "@inertiajs/react";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../layouts/adminlayout";

const ITEMS_PER_PAGE = 10;

function formatPercent(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return null;
    return Number.isInteger(num)
        ? String(num)
        : num.toFixed(2).replace(/\.?0+$/, "");
}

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

function TypeBadge({ type }) {
    if (!type) {
        return <CellValue value={null} />;
    }

    const normalized = String(type).toLowerCase();
    const isCost = normalized === "cost";

    return (
        <span
            className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium uppercase ${
                isCost
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
        >
            {normalized}
        </span>
    );
}

export default function ManageCriteria({
    criterias = [],
    categories = [],
    searchQuery = "",
    selectedCategoryId = "",
}) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(searchQuery);
    const [categoryId, setCategoryId] = useState(selectedCategoryId);
    const [currentPage, setCurrentPage] = useState(1);

    const totalItems = criterias.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const rows = criterias.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const totalWeight = criterias.reduce(
        (sum, item) => sum + (Number(item.weight) || 0),
        0
    );
    const weightDiff = Number((100 - totalWeight).toFixed(2));
    const isExactHundred = Math.abs(weightDiff) < 0.01;

    const activeCategoryName = categoryId
        ? categories.find((cat) => String(cat.id) === String(categoryId))
              ?.name ?? null
        : null;

    const applyFilter = (nextSearch, nextCategoryId) => {
        const params = {};
        const trimmed = nextSearch.trim();

        if (trimmed) params.q = trimmed;
        if (nextCategoryId) params.category_id = nextCategoryId;

        router.get("/manage-criteria", params, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        applyFilter(search, categoryId);
    };

    const handleCategoryChange = (value) => {
        setCategoryId(value);
        setCurrentPage(1);
        applyFilter(search, value);
    };

    return (
        <AdminLayout title="Kelola Kriteria (MARCOS)">
            <Head title="Kelola Kriteria — Admin" />

            <div className="flex flex-col gap-5 font-poppins">
                {/* Baris judul, filter kategori, pencarian & tambah kriteria */}
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                    <h2 className="text-base font-bold text-[#19434A]">
                        Daftar Kriteria{" "}
                        <span className="font-normal text-[#3D524F]">
                            ({criterias.length})
                        </span>
                    </h2>

                    <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto">
                        <select
                            value={categoryId}
                            onChange={(e) =>
                                handleCategoryChange(e.target.value)
                            }
                            aria-label="Filter kategori"
                            className="rounded-xl border border-[#ACC1BB] bg-white px-3 py-2 text-xs font-medium text-[#19434A] outline-none focus:border-[#1B424C]"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={String(cat.id)}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>

                        <form
                            onSubmit={handleSearch}
                            className="flex flex-1 items-center gap-2 sm:flex-initial"
                        >
                            <div className="relative flex-1 sm:w-56">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3D524F]/70" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau tipe..."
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
                            href="/manage-criteria/add"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Tambah Kriteria</span>
                        </Link>
                    </div>
                </div>

                {flash?.success && (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
                        {flash.success}
                    </p>
                )}

                {flash?.error && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                        {flash.error}
                    </p>
                )}

                {/* Ringkasan total bobot */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ACC1BB]/70 bg-white px-4 py-3 text-xs text-[#3D524F]">
                    <span>
                        Total Bobot Kriteria
                        {activeCategoryName ? ` (${activeCategoryName})` : ""}:{" "}
                        <span className="font-semibold text-[#19434A]">
                            {formatPercent(totalWeight)}%
                        </span>
                    </span>
                    {activeCategoryName ? (
                        isExactHundred ? (
                            <span className="text-[11px] font-semibold text-emerald-700">
                                Total bobot sudah tepat 100%.
                            </span>
                        ) : weightDiff > 0 ? (
                            <span className="text-[11px] font-medium text-amber-700">
                                Kurang {formatPercent(weightDiff)}% lagi untuk
                                mencapai 100% (MARCOS tetap menormalisasi
                                otomatis).
                            </span>
                        ) : (
                            <span className="text-[11px] font-medium text-rose-700">
                                Kelebihan {formatPercent(Math.abs(weightDiff))}%
                                dari 100% (MARCOS tetap menormalisasi otomatis).
                            </span>
                        )
                    ) : (
                        <span className="text-[11px] text-[#3D524F]/80">
                            Pilih filter kategori untuk memeriksa kecukupan
                            total bobot 100% per kategori.
                        </span>
                    )}
                </div>

                {/* Tabel data kriteria */}
                <div className="overflow-hidden rounded-xl border border-[#ACC1BB]/70 bg-white font-poppins">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-[#ACC1BB]/55 bg-[#F6F9F8] text-xs font-semibold text-[#374C30]">
                                    <th className="w-12 px-4 py-3">No</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Nama Kriteria</th>
                                    <th className="px-4 py-3">Tipe</th>
                                    <th className="px-4 py-3">Bobot</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#ACC1BB]/40 text-[#3D524F]">
                                {rows.length > 0 ? (
                                    rows.map((criteria, index) => (
                                        <tr
                                            key={criteria.id ?? index}
                                            className="hover:bg-[#F9FBFA]"
                                        >
                                            <td className="px-4 py-3 text-xs text-[#3D524F]">
                                                {startIndex + index + 1}
                                            </td>
                                            <td className="px-4 py-3">
                                                {criteria.category?.name ? (
                                                    <span className="inline-block rounded-full border border-[#ACC1BB]/80 bg-[#F3F7F5] px-2.5 py-0.5 text-xs font-medium text-[#374C30]">
                                                        {criteria.category.name}
                                                    </span>
                                                ) : (
                                                    <CellValue
                                                        value={
                                                            criteria.category_id
                                                        }
                                                    />
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-[#19434A]">
                                                <div>{criteria.name}</div>
                                                {criteria.attribute && (
                                                    <div className="text-xs font-normal text-[#3D524F]/75">
                                                        {criteria.attribute}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <TypeBadge
                                                    type={criteria.type}
                                                />
                                            </td>
                                            <td className="px-4 py-3 font-medium text-[#19434A]">
                                                <CellValue
                                                    value={
                                                        criteria.weight !==
                                                            null &&
                                                        criteria.weight !==
                                                            undefined
                                                            ? formatPercent(
                                                                  criteria.weight
                                                              )
                                                            : null
                                                    }
                                                    suffix="%"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-2 text-xs font-medium">
                                                    <Link
                                                        href={`/manage-criteria/edit?id=${criteria.id}`}
                                                        className="rounded-lg border border-[#ACC1BB]/80 px-2.5 py-1 text-[#374C30] hover:border-[#374C30] hover:bg-[#F3F7F5]"
                                                    >
                                                        Edit
                                                    </Link>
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
                                            colSpan={6}
                                            className="px-4 py-10 text-center text-sm text-[#3D524F]"
                                        >
                                            Belum ada data kriteria.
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
                                {Math.min(
                                    startIndex + ITEMS_PER_PAGE,
                                    totalItems
                                )}{" "}
                                dari {totalItems} data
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
