import Pagination from "../showcase/pagination";

export default function ResultPagination({
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    totalResults,
    onPageChange,
}) {
    if (totalResults <= 0) {
        return null;
    }

    return (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#ACC1BB]/50 pt-6 sm:flex-row">
            <p className="text-sm text-[#3D524F]">
                Menampilkan{" "}
                <span className="font-semibold text-[#19434A]">
                    {startIndex + 1}–{Math.min(endIndex, totalResults)}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-[#19434A]">
                    {totalResults}
                </span>{" "}
                hasil
            </p>

            {totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                />
            )}
        </div>
    );
}
