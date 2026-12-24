export default function HeadlineSection({ title, highlight, align = 'left' }) {
    const isRight = align === 'right';

    return (
        <div
            className={`flex w-full items-center gap-4 ${
                isRight ? 'flex-row-reverse' : 'flex-row'
            }`}
        >
            <div className="flex shrink-0 items-center gap-3">
                <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#374C30]"
                />
                <h2 className="text-2xl font-bold tracking-tight text-[#19434A] sm:text-3xl">
                    {title}{' '}
                    <span className="font-semibold italic text-[#374C30]">
                        {highlight}
                    </span>
                </h2>
            </div>

            <div className="flex flex-1 items-center gap-2">
                <div className="h-[2px] flex-1 rounded-full bg-[#ACC1BB]" />
                <div className="h-[2px] w-10 rounded-full bg-[#1B424C]" />
            </div>
        </div>
    );
}
