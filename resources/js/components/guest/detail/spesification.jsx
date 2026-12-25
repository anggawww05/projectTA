export default function Spesification({ label, value }) {
    const isUnknown = value === null || value === undefined || value === "";

    return (
        <div className="flex flex-col gap-1 rounded-xl border border-[#ACC1BB]/55 px-4 py-3.5">
            <span className="text-xs font-normal text-[#3D524F]">{label}</span>
            {isUnknown ? (
                <span className="text-base font-semibold">
                    Tidak Terdata
                </span>
            ) : (
                <p className="text-base font-semibold">{value}</p>
            )}
        </div>
    );
}
