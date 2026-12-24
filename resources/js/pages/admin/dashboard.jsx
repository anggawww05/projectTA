import { Head, Link } from "@inertiajs/react";
import AdminLayout from "../../layouts/adminlayout";
import Table from "../../components/admin/table";

export default function Dashboard({
    stats = {
        totalDrones: 0,
        totalCategories: 0,
        incompleteDrones: 0,
    },
    recentDrones = [],
}) {
    const cards = [
        { label: "Total Drone", value: stats.totalDrones ?? 0 },
        { label: "Kategori", value: stats.totalCategories ?? 0 },
        { label: "Data Belum Lengkap", value: stats.incompleteDrones ?? 0 },
    ];

    return (
        <AdminLayout title="Dashboard">
            <Head title="Dashboard Admin" />

            <div className="flex flex-col gap-6">
                {/* Ringkasan angka */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {cards.map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-[#ACC1BB]/70 bg-white p-5"
                        >
                            <p className="text-xs font-medium text-[#3D524F]">
                                {card.label}
                            </p>
                            <p className="mt-2 text-3xl font-bold text-[#19434A]">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Daftar drone terbaru */}
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#19434A]">
                            Drone Terbaru
                        </h2>
                        <Link
                            href="/manage-drone"
                            className="rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                        >
                            Kelola Drone
                        </Link>
                    </div>

                    <Table drones={recentDrones} showActions={false} />
                </div>
            </div>
        </AdminLayout>
    );
}
