import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { formatRupiah } from "../guest/result/formatters";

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

export default function Table({ drones = [], showActions = true }) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalItems = drones.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const rows = drones.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handleDelete = (drone) => {
        const confirmed = window.confirm(`Hapus data drone "${drone.name}"?`);
        if (!confirmed) return;

        router.post(
            "/manage-drone/delete",
            { id: drone.id },
            { preserveScroll: true }
        );
    };

    return (
        <div className="overflow-hidden rounded-xl border border-[#ACC1BB]/70 bg-white font-poppins">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-[#ACC1BB]/55 bg-[#F6F9F8] text-xs font-semibold text-[#374C30]">
                            <th className="w-12 px-4 py-3">No</th>
                            <th className="px-4 py-3">Drone ID</th>
                            <th className="px-4 py-3">Nama Drone</th>
                            <th className="px-4 py-3">Harga</th>
                            <th className="px-4 py-3">Berat</th>
                            <th className="px-4 py-3">Flight Time</th>
                            <th className="px-4 py-3">Max Speed</th>
                            <th className="px-4 py-3">Rilis</th>
                            {showActions && (
                                <th className="px-4 py-3 text-right">Aksi</th>
                            )}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#ACC1BB]/40 text-[#3D524F]">
                        {rows.length > 0 ? (
                            rows.map((drone, index) => (
                                <tr
                                    key={drone.id ?? index}
                                    className="hover:bg-[#F9FBFA]"
                                >
                                    <td className="px-4 py-3 text-xs text-[#3D524F]">
                                        {startIndex + index + 1}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-[#3D524F]">
                                        <CellValue value={drone.drone_id} />
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-[#19434A]">
                                            {drone.name}
                                        </div>
                                        {drone.brand && (
                                            <div className="text-xs text-[#3D524F]/80">
                                                {drone.brand}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        {drone.price !== null &&
                                            drone.price !== undefined &&
                                            drone.price !== "" ? (
                                            formatRupiah(drone.price)
                                        ) : (
                                            <CellValue value={null} />
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <CellValue
                                            value={drone.weight}
                                            suffix=" g"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <CellValue
                                            value={drone.flight_time}
                                            suffix=" min"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <CellValue
                                            value={drone.max_speed}
                                            suffix=" m/s"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <CellValue value={drone.release_year} />
                                    </td>
                                    {showActions && (
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-2 text-xs font-medium">
                                                <Link
                                                    href={`/manage-drone/detail?id=${drone.id}`}
                                                    className="rounded-lg border border-[#ACC1BB]/80 px-2.5 py-1 text-[#19434A] hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                                                >
                                                    Detail
                                                </Link>
                                                <Link
                                                    href={`/manage-drone/edit?id=${drone.id}`}
                                                    className="rounded-lg border border-[#ACC1BB]/80 px-2.5 py-1 text-[#374C30] hover:border-[#374C30] hover:bg-[#F3F7F5]"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(drone)
                                                    }
                                                    className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 text-rose-700 hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={showActions ? 9 : 8}
                                    className="px-4 py-10 text-center text-sm text-[#3D524F]"
                                >
                                    Belum ada data drone.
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
    );
}
