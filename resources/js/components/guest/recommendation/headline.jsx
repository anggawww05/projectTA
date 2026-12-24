export default function Headline({ step, headline, description }) {
    return (
        <div className="mb-6 flex flex-col gap-1 border-b border-[#ACC1BB]/50 pb-4">
            <div className="flex items-center gap-2.5">
                {step && (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1B424C] text-[11px] font-bold text-white">
                        {step}
                    </span>
                )}
                <h3 className="text-lg font-bold tracking-tight text-[#19434A] sm:text-xl">
                    {headline}
                </h3>
            </div>
            {description && (
                <p className="text-sm text-[#3D524F]">{description}</p>
            )}
        </div>
    );
}
