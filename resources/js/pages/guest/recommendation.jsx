import GuestLayout from "../../layouts/guestlayout";
import ShowcaseHero from "../../components/guest/showcase/herosection";
import Tabel from "../../components/guest/recommendation/tabel";

export default function Recommendation({
    categories = [],
    criteriaByCategory = {},
}) {
    return (
        <GuestLayout>
            <section className="w-full bg-white pt-28 pb-20">
                <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                    <ShowcaseHero />

                    <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-[#19434A]">
                                Rekomendasi{" "}
                                <span className="italic text-[#374C30]">
                                    Drone
                                </span>
                            </h1>

                            <p className="mt-3 text-[#3D524F]">
                                Tentukan kategori, batas anggaran, dan bobot kriteria sesuai kebutuhan Anda.
                            </p>
                        </div>

                    </div>

                    <Tabel
                        categories={categories}
                        criteriaByCategory={criteriaByCategory}
                    />
                </div>
            </section>
        </GuestLayout>
    );
}
