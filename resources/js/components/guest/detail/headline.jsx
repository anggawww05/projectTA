export default function Headline({
    title = "Spesifikasi",
    highlight = "Drone",
    meta = null,
}) {
    return (
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ACC1BB]/55 pb-3.5">
            <h2 className="text-xl font-bold text-[#19434A] sm:text-2xl">
                {title}
                {highlight && (
                    <>
                        {" "}
                        <span className="font-semibold italic text-[#374C30]">
                            {highlight}
                        </span>
                    </>
                )}
            </h2>

            {meta && (
                <span className="text-sm font-medium text-[#374C30]">
                    {meta}
                </span>
            )}
        </div>
    );
}
