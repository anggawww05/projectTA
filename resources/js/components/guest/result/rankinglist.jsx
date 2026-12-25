import RankingTable from "./rankingtable";
import { formatRupiah } from "./formatters";

export default function RankingList({
    items = [],
    totalCount = 0,
    categoryId = null,
    maxPrice = null,
}) {
    if (items.length === 0) {
        return (
            <div className="mt-6 rounded-2xl border border-[#ACC1BB]/75 bg-[#F6F9F8] p-10 text-center">
                <p className="text-sm font-medium text-[#19434A]">
                    Tidak ada drone yang memenuhi preferensi dan batas harga yang dipilih.
                </p>
                <p className="mt-1 text-xs text-[#3D524F]">
                    Lihat rincian proses perhitungan di bawah atau ubah kategori / batas biaya maksimum Anda.
                </p>
            </div>
        );
    }

    return (
        <div className="mt-8">
            {/* <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ACC1BB]/55 pb-3">
                <h2 className="text-base font-bold tracking-tight text-[#19434A] sm:text-lg">
                    Peringkat{" "}
                    <span className="font-semibold italic text-[#374C30]">
                        Rekomendasi
                    </span>
                </h2>
                <div className="flex items-center gap-3 text-xs text-[#3D524F]">
                    <span className="font-mono font-medium text-[#19434A]">
                        Mean Rank (RB + MARCOS)
                    </span>
                    <span aria-hidden="true" className="h-3 w-px bg-[#ACC1BB]/70" />
                    <span className="tabular-nums">
                        {totalCount || items.length} drone
                    </span>
                </div>
            </div> */}

            <div className="mt-4 flex flex-col gap-3">
                {items.map((drone, index) => (
                    <RankingTable
                        key={drone.drone_id ?? drone.id ?? index}
                        droneId={drone.drone_id ?? drone.id}
                        categoryId={categoryId}
                        maxPrice={maxPrice}
                        title={drone.name}
                        subheadline={formatRupiah(drone.price)}
                        rank={drone.rank}
                        rankRb={drone.rank_rb}
                        rankMarcos={drone.rank_marcos}
                        meanRank={drone.mean_rank}
                        score={drone.marcos_score}
                        percentage={drone.percentage}
                        image={drone.image}
                    />
                ))}
            </div>
        </div>
    );
}
