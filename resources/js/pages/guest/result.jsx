import { useState } from "react";
import GuestLayout from "../../layouts/guestlayout";
import ShowcaseHero from "../../components/guest/showcase/herosection";
import ResultHeader from "../../components/guest/result/resultheader";
import InputInfo from "../../components/guest/result/inputinfo";
import RankingList from "../../components/guest/result/rankinglist";
import ResultPagination from "../../components/guest/result/resultpagination";
import ProcessCalculation from "../../components/guest/result/processcalculation";
import { formatRupiah } from "../../components/guest/result/formatters";

const ITEMS_PER_PAGE = 20;

export default function Result({
    recommendations = [],
    processData = null,
    inputInfo = {},
}) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalResults = recommendations.length;
    const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentResults = recommendations.slice(startIndex, endIndex);

    return (
        <GuestLayout>
            <section className="w-full bg-white pt-28 pb-20">
                <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                    <ShowcaseHero />
                    <ResultHeader />
                    <InputInfo
                        category={inputInfo?.category ?? "-"}
                        price={formatRupiah(inputInfo?.max_price)}
                    />
                    <RankingList
                        items={currentResults}
                        totalCount={totalResults}
                        categoryId={inputInfo?.category_id}
                        maxPrice={inputInfo?.max_price}
                    />
                    <ResultPagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        startIndex={startIndex}
                        endIndex={endIndex}
                        totalResults={totalResults}
                        onPageChange={setCurrentPage}
                    />
                    <ProcessCalculation processData={processData} />
                </div>
            </section>
        </GuestLayout>
    );
}
