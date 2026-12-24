import { Head, router } from "@inertiajs/react";
import { Search, Trash2 } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../layouts/adminlayout";
import ImportData from "../../components/admin/importdata";
import Table from "../../components/admin/table";

export default function ManageDrone({ drones = [], searchQuery = "" }) {
    const [search, setSearch] = useState(searchQuery);
    const [deletingAll, setDeletingAll] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = search.trim();

        router.get(
            "/manage-drone",
            trimmed ? { q: trimmed } : {},
            { preserveState: true, replace: true }
        );
    };

    const handleDeleteAll = () => {
        if (drones.length === 0 || deletingAll) return;

        const confirmed = window.confirm(
            `Yakin ingin menghapus SELURUH dataset (${drones.length} data drone) dari database? Tindakan ini tidak dapat dibatalkan.`
        );

        if (!confirmed) return;

        setDeletingAll(true);
        router.post(
            "/manage-drone/delete-all",
            {},
            {
                preserveScroll: true,
                onFinish: () => setDeletingAll(false),
            }
        );
    };

    return (
        <AdminLayout title="Manage Drone">
            <Head title="Manage Drone" />

            <div className="flex flex-col gap-5">
                {/* Baris judul, pencarian & hapus dataset */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <h2 className="text-base font-bold text-[#19434A]">
                        Daftar Drone{" "}
                        <span className="font-normal text-[#3D524F]">
                            ({drones.length} Data)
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
                                    placeholder="Cari nama, merek, atau ID..."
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

                        <button
                            type="button"
                            onClick={handleDeleteAll}
                            disabled={drones.length === 0 || deletingAll}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>
                                {deletingAll ? "Menghapus..." : "Hapus Dataset"}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Import CSV (Excel) — mengganti seluruh dataset di database */}
                <ImportData totalCount={drones.length} />

                {/* Tabel data drone */}
                <Table drones={drones} />
            </div>
        </AdminLayout>
    );
}
