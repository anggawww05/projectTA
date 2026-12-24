function CardShapeAccent({ variant = 'teal' }) {
    if (variant === 'forest') {
        return (
            <>
                <div className="absolute -top-10 -left-8 h-36 w-36 rounded-[62%_38%_52%_48%/46%_58%_42%_54%] bg-[#374C30]/85" />
                <div className="absolute -right-8 -bottom-10 h-32 w-32 rounded-[44%_56%_62%_38%/52%_44%_56%_48%] bg-[#ACC1BB]/65" />
                <div className="absolute top-5 right-6 h-14 w-14 rounded-full border border-[#1B424C]/35" />
            </>
        );
    }

    if (variant === 'sage') {
        return (
            <>
                <div className="absolute -top-8 -right-10 h-40 w-40 rounded-[54%_46%_42%_58%/58%_44%_56%_42%] bg-[#ACC1BB]/75" />
                <div className="absolute -bottom-12 left-5 h-32 w-32 rounded-[60%_40%_56%_44%/44%_60%_40%_56%] bg-[#19434A]/85" />
                <div className="absolute top-5 left-6 h-11 w-11 rounded-[52%_48%_40%_60%/58%_42%_58%_42%] border border-[#374C30]/45" />
            </>
        );
    }

    return (
        <>
            <div className="absolute -top-10 -right-6 h-36 w-36 rounded-[48%_52%_60%_40%/42%_58%_42%_58%] bg-[#1B424C]/90" />
            <div className="absolute -bottom-10 -left-6 h-28 w-32 rounded-[58%_42%_46%_54%/54%_46%_54%_46%] bg-[#374C30]/75" />
            <div className="absolute right-6 bottom-5 h-12 w-12 rounded-full border border-[#ACC1BB]" />
        </>
    );
}

export default function Card({
    title,
    highlight,
    subheadline,
    image,
    number,
    variant = 'teal',
}) {
    return (
        <article className="group flex h-full w-full min-w-0 flex-col justify-between rounded-[28px_10px_28px_10px] border border-[#ACC1BB]/75 bg-white p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#1B424C]">
            <div>
                {/* Area Visual Atas: Foto produk jika tersedia, atau shape abstrak hijau pakem */}
                <div className="relative h-40 w-full overflow-hidden rounded-[20px_6px_20px_6px] bg-[#F2F7F5]">
                    {image ? (
                        <img
                            src={image}
                            alt={title}
                            className="relative z-10 h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                            <CardShapeAccent variant={variant} />
                        </div>
                    )}
                </div>

                <div className="mt-5 flex items-start justify-between gap-2 px-1">
                    <h3 className="line-clamp-2 text-lg font-bold leading-snug tracking-tight text-[#19434A]">
                        {title}
                        {highlight && (
                            <>
                                {' '}
                                <span className="font-semibold italic text-[#374C30]">
                                    {highlight}
                                </span>
                            </>
                        )}
                    </h3>

                    {/* {number && (
                        <span className="shrink-0 pt-0.5 text-xs font-semibold tracking-widest text-[#ACC1BB] transition-colors group-hover:text-[#374C30]">
                            {number}
                        </span>
                    )} */}
                </div>

                {subheadline && (
                    <p className="mt-2 px-1 text-sm font-medium text-[#3D524F]">
                        {subheadline}
                    </p>
                )}
            </div>

            {/* <div className="mt-5 flex items-center gap-2 border-t border-[#ACC1BB]/40 px-1 pt-4">
                <span className="h-[2px] w-8 rounded-full bg-[#1B424C] transition-all duration-300 group-hover:w-14" />
                <span className="h-[2px] w-3 rounded-full bg-[#374C30]" />
            </div> */}
        </article>
    );
}
