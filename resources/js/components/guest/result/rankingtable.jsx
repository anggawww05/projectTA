import { Link } from "@inertiajs/react";

export default function RankingTable({
    droneId,
    categoryId,
    maxPrice,
    rank,
    rankRb = null,
    rankMarcos = null,
    meanRank = null,
    title,
    subheadline,
    score,
    percentage,
    image,
}) {
    const query = new URLSearchParams();
    if (droneId !== null && droneId !== undefined) {
        query.set("drone_id", String(droneId));
    }
    if (categoryId !== null && categoryId !== undefined) {
        query.set("category_id", String(categoryId));
    }
    if (maxPrice !== null && maxPrice !== undefined) {
        query.set("max_price", String(maxPrice));
    }
    const detailHref = query.toString()
        ? `/recommendation/result/detail-product?${query.toString()}`
        : "/recommendation/result/detail-product";

    const isTopOne = Number(rank) === 1;
    const isTopThree = Number(rank) >= 1 && Number(rank) <= 3;

    const rankBadgeClass = isTopOne
        ? "bg-[#1B424C] text-white"
        : isTopThree
            ? "bg-[#374C30] text-white"
            : "border border-[#ACC1BB] bg-[#F2F7F5] text-[#19434A]";

    const formattedMeanRank =
        meanRank !== null && meanRank !== undefined
            ? Number.isInteger(Number(meanRank))
                ? String(Number(meanRank))
                : Number(meanRank).toFixed(1)
            : "-";

    return (
        <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#ACC1BB]/75 bg-white p-4 transition-colors duration-200 hover:border-[#1B424C] sm:px-6 sm:py-5 md:flex-row md:items-center">
            {/* Kiri: Rank Akhir + Visual + Nama & Harga */}
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold tabular-nums ${rankBadgeClass}`}
                >
                    #{rank}
                </div>

                {/* Thumbnail atau shape abstrak hijau halus */}
                <div className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-white sm:block">
                    {image ? (
                        <img
                            src={image}
                            alt={title}
                            className="h-full w-full object-contain p-2"
                        />
                    ) : (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                            <div className="absolute -top-5 -right-4 h-16 w-16 rounded-[52%_48%_60%_40%/44%_56%_44%_56%] bg-[#1B424C]/80" />
                            <div className="absolute -bottom-5 -left-3 h-12 w-14 rounded-[58%_42%_46%_54%/54%_46%_54%_46%] bg-[#ACC1BB]/75" />
                        </div>
                    )}
                </div>

                <div className="min-w-0">
                    <h2 className="truncate text-base font-bold tracking-tight text-[#19434A] sm:text-lg">
                        {title}
                    </h2>
                    <p className="mt-0.5 text-sm font-medium tabular-nums text-[#3D524F]">
                        {subheadline}
                    </p>
                </div>
            </div>

            {/* Kanan: Rule-Based, MARCOS, Mean Rank + Tautan Detail */}
            <div className="flex flex-wrap items-center justify-between gap-5 border-t border-[#ACC1BB]/40 pt-3 md:justify-end md:border-t-0 md:pt-0">
                {/* <div className="flex items-center gap-4 sm:gap-5">
                    {percentage !== null && percentage !== undefined && (
                        <div className="text-left md:text-right">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#374C30]">
                                Rule-Based
                            </p>
                            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#374C30]">
                                {Number(percentage).toFixed(0)}%
                                {rankRb !== null && (
                                    <span className="ml-1 text-[11px] font-normal text-[#3D524F]">
                                        (#{rankRb})
                                    </span>
                                )}
                            </p>
                        </div>
                    )}

                    {percentage !== null && percentage !== undefined && (
                        <span
                            aria-hidden="true"
                            className="h-8 w-px bg-[#ACC1BB]/55"
                        />
                    )}

                    <div className="text-left md:text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3D524F]">
                            MARCOS f(Ki)
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#19434A]">
                            {score != null ? Number(score).toFixed(4) : "-"}
                            {rankMarcos !== null && (
                                <span className="ml-1 text-[11px] font-normal text-[#3D524F]">
                                    (#{rankMarcos})
                                </span>
                            )}
                        </p>
                    </div>

                    {meanRank !== null && meanRank !== undefined && (
                        <>
                            <span
                                aria-hidden="true"
                                className="h-8 w-px bg-[#ACC1BB]/55"
                            />
                            <div className="text-left md:text-right">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1B424C]">
                                    Mean Rank
                                </p>
                                <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#1B424C]">
                                    {formattedMeanRank}
                                </p>
                            </div>
                        </>
                    )}
                </div> */}

                <Link
                    href={detailHref}
                    className="inline-flex items-center rounded-full border border-[#ACC1BB] bg-white px-4 py-1.5 text-xs font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                >
                    Detail
                </Link>
            </div>
        </article>
    );
}
