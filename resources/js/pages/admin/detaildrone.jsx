import { Head, Link } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import AdminLayout from "../../layouts/adminlayout";
import DetailData from "../../components/admin/detaildata";

export default function DetailDrone({ drone = null, images = [] }) {
    return (
        <AdminLayout title="Detail Drone">
            <Head
                title={
                    drone?.name
                        ? `${drone.name} — Detail Drone`
                        : "Detail Drone — Admin"
                }
            />

            <div className="flex flex-col gap-5">
                <div>
                    <Link
                        href="/manage-drone"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Kembali</span>
                    </Link>
                </div>

                <DetailData drone={drone} images={images} />
            </div>
        </AdminLayout>
    );
}
