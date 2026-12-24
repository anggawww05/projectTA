export default function Spesification({ label, value }) {
    const isUnknown = value === null || value === undefined || value === "";

    return (
        <div className="flex flex-col gap-1 rounded-xl border border-[#ACC1BB]/55 bg-[#F6F9F8] px-4 py-3.5">
            <span className="text-xs font-normal text-[#3D524F]">{label}</span>
            {isUnknown ? (
                <span className="mt-0.5 inline-block w-fit rounded border border-dashed border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                    UNKNOWN
                </span>
            ) : (
                <p className="text-base font-semibold text-[#19434A]">{value}</p>
            )}
        </div>
    );
}
