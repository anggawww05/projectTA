import { Link } from "@inertiajs/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import Card from "../card";
import { formatRupiah } from "../result/formatters";

const DEFAULT_RELATED_DRONES = [
    {
        id: 1,
        name: "DJI Mini 4 Pro Fly More Combo",
        price: 14990000,
        percentage: 100,
        image: null,
    },
    {
        id: 2,
        name: "DJI Mini 3 Pro (DJI RC)",
        price: 12490000,
        percentage: 92,
        image: null,
    },
    {
        id: 3,
        name: "Potensic ATOM 3-Axis Gimbal",
        price: 5490000,
        percentage: 85,
        image: null,
    },
    {
        id: 4,
        name: "DJI Air 3 Fly More Combo",
        price: 19490000,
        percentage: 75,
        image: null,
    },
    {
        id: 5,
        name: "Autel EVO Nano+ Premium Bundle",
        price: 11900000,
        percentage: 69,
        image: null,
    },
    {
        id: 6,
        name: "DJI Avata 2 Fly More Combo",
        price: 16990000,
        percentage: 54,
        image: null,
    },
];

export default function RelatedDronesRow({
    drones,
    category = "Travel",
    categoryId = null,
    maxPrice = null,
}) {
    const scrollRef = useRef(null);

    const source =
        Array.isArray(drones) && drones.length > 0
            ? drones
            : DEFAULT_RELATED_DRONES;

    // Urutkan berdasarkan skor Rule-Based terbesar ke terkecil
    const sortedDrones = [...source].sort((a, b) => {
        const scoreA = Number(a.percentage ?? a.rule_based_score ?? a.score ?? 0);
        const scoreB = Number(b.percentage ?? b.rule_based_score ?? b.score ?? 0);
        return scoreB - scoreA;
    });

    const handleScroll = (direction) => {
        const container = scrollRef.current;
        if (!container) return;

        const offset = direction === "left" ? -320 : 320;
        container.scrollBy({ left: offset, behavior: "smooth" });
    };

    const variants = ["teal", "forest", "sage"];

    return (
        <section className="mt-8 border-t border-[#ACC1BB]/55 pt-10">
            <div className="">
                <div>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#19434A] sm:text-3xl">
                        Drone Lainnya
                    </h2>
                </div>

                {/* <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => handleScroll("left")}
                        aria-label="Geser kiri"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ACC1BB] bg-white text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleScroll("right")}
                        aria-label="Geser kanan"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ACC1BB] bg-white text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                    <Link
                        href="/showcase"
                        className="ml-2 rounded-full border border-[#ACC1BB] px-4 py-1.5 text-xs font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                    >
                        Lihat Semua &rarr;
                    </Link>
                </div> */}
            </div>

            {/* 1 Baris Horizontal Scroll */}
            <div
                ref={scrollRef}
                className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
            >
                {sortedDrones.map((drone, index) => {
                    const ruleScore =
                        drone.percentage ?? drone.rule_based_score ?? null;
                    const targetId = drone.drone_id ?? drone.id;
                    const params = new URLSearchParams();
                    if (targetId !== null && targetId !== undefined) {
                        params.set("drone_id", String(targetId));
                    }
                    if (categoryId !== null && categoryId !== undefined) {
                        params.set("category_id", String(categoryId));
                    }
                    if (maxPrice !== null && maxPrice !== undefined) {
                        params.set("max_price", String(maxPrice));
                    }
                    const detailHref = params.toString()
                        ? `/recommendation/result/detail-product?${params.toString()}`
                        : "/recommendation/result/detail-product";

                    return (
                        <Link
                            key={targetId ?? index}
                            href={detailHref}
                            className="relative block w-[265px] shrink-0 snap-start sm:w-[280px]"
                        >
                            {ruleScore !== null && (
                                <span className="pointer-events-none absolute top-8 right-8 z-20 rounded-full bg-[#1B424C] px-2.5 py-0.5 text-xs font-semibold text-white">
                                    {Number(ruleScore).toFixed(0)}%
                                </span>
                            )}

                            <Card
                                title={drone.name}
                                subheadline={formatRupiah(drone.price)}
                                image={drone.image}
                                variant={variants[index % variants.length]}
                            />
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
