function formatPercentLabel(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return "0%";
    return Number.isInteger(num)
        ? `${num}%`
        : `${num.toFixed(1).replace(/\.0$/, "")}%`;
}

export default function Slider({
    id,
    headline,
    value = 0,
    min = 1,
    max = 50,
    step = 0.5,
    onChange,
    disabled = false,
}) {
    return (
        <div className="flex w-full min-w-0 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
                <label
                    htmlFor={id}
                    className="truncate text-xs font-semibold text-[#19434A]"
                >
                    {headline}
                </label>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#374C30]">
                    {formatPercentLabel(value)}
                </span>
            </div>

            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                disabled={disabled}
                onChange={(e) => onChange?.(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#1B424C] disabled:cursor-not-allowed disabled:opacity-45"
            />
        </div>
    );
}
