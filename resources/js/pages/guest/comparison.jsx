import GuestLayout from "../../layouts/guestlayout";
import ShowcaseHero from "../../components/guest/showcase/herosection";
import InputProduct from "../../components/guest/comparison/inputproduct";
import DetailComparison from "../../components/guest/comparison/detailcomparison";

export default function Comparison({
    droneOptions = [],
    categories = [],
    selected = {},
    comparedDrones = null,
    insightsByCategory = {},
}) {
    return (
        <GuestLayout>
            <section className="w-full bg-white pt-28 pb-20 font-poppins">
                <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                    <ShowcaseHero />

                    <div className="mt-10">
                        <h1 className="text-4xl font-bold text-[#19434A]">
                            Komparasi{" "}
                            <span className="italic text-[#374C30]">Drone</span>
                        </h1>
                    </div>

                    <InputProduct
                        droneOptions={droneOptions}
                        categories={categories}
                        initialDrone1={selected?.drone_1 ?? ""}
                        initialDrone2={selected?.drone_2 ?? ""}
                        initialCategoryId={selected?.category_id ?? ""}
                    />

                    <DetailComparison
                        comparedDrones={comparedDrones}
                        categories={categories}
                        insightsByCategory={insightsByCategory}
                        initialCategoryId={selected?.category_id ?? ""}
                    />
                </div>
            </section>
        </GuestLayout>
    );
}
