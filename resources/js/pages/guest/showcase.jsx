import { Link, router } from "@inertiajs/react";
import GuestLayout from "../../layouts/guestlayout";
import Search from "../../components/guest/search";
import ShowcaseHero from "../../components/guest/showcase/herosection";
import Card from "../../components/guest/card";
import { useState } from "react";
import Pagination from "../../components/guest/showcase/pagination";

export default function Showcase({ drones = [], searchQuery = "" }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [search, setSearch] = useState(searchQuery);

    const handleSearch = (value) => {
        setSearch(value);
        setCurrentPage(1);
        router.get(
            "/showcase",
            value ? { q: value } : {},
            { preserveState: true, replace: true }
        );
    };

    const totalPages = Math.max(1, Math.ceil(drones.length / 8));
    const currentResults = drones.slice((currentPage - 1) * 8, currentPage * 8);

    const formatRupiah = (price) => {
        if (price === null || price === undefined) {
            return "Harga tidak tersedia";
        }

        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(Number(price));
    };

    return (
        <GuestLayout>
            <section className="w-full pt-28 pb-20">
                <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                    <ShowcaseHero />

                    <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="">
                            <h1 className="text-4xl font-bold text-[#272727]">
                                Etalase <span className="text-[#19434A] italic">Drone</span>
                            </h1>

                            <p className="mt-3 text-gray-600">
                                Temukan berbagai pilihan drone
                                beserta informasi spesifikasinya.
                            </p>
                        </div>

                        <Search
                            placeholder="Cari drone..."
                            value={search}
                            onChange={handleSearch}
                        />

                    </div>


                    <div className="flex justify-end text-gray-600 mt-6">
                        Menampilkan {currentResults.length} dari {drones.length} produk
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {currentResults.length > 0 ? (
                            currentResults.map((drone, index) => {
                                const variants = ["teal", "forest", "sage"];
                                const itemNumber = String(
                                    (currentPage - 1) * 8 + index + 1
                                ).padStart(2, "0");

                                const droneId = drone.id ?? drone.drone_id;
                                const detailHref = droneId
                                    ? `/recommendation/result/detail-product?drone_id=${droneId}`
                                    : "/recommendation/result/detail-product";

                                return (
                                    <Link
                                        key={droneId ?? index}
                                        href={detailHref}
                                        className="block h-full"
                                    >
                                        <Card
                                            title={drone.name}
                                            subheadline={formatRupiah(drone.price)}
                                            image={drone.image}
                                            number={itemNumber}
                                            variant={variants[index % variants.length]}
                                        />
                                    </Link>
                                );
                            })
                        ) : (
                            <div className="col-span-full rounded-[28px_10px_28px_10px] border border-[#ACC1BB]/75 bg-white p-8 text-center">
                                <p className="text-[#3D524F]">
                                    Tidak ada alternatif drone.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {totalPages > 1 && (
                    <div className="mt-12">
                        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                    </div>
                )}

            </section>
        </GuestLayout>
    );
}
