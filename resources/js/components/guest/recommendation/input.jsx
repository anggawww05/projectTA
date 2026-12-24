export default function Input({
    headline,
    placeholder,
    type = "text",
    value,
    onChange,
    options = [],
}) {
    const className =
        "w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none transition-colors focus:border-[#1B424C] focus:ring-2 focus:ring-[#ACC1BB]/35";

    return (
        <div className="flex w-full min-w-0 flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#374C30]">
                {headline}
            </label>

            {type === "select" ? (
                <select value={value} onChange={onChange} className={className}>
                    <option value="">{placeholder}</option>

                    {options.map((option) => (
                        <option key={option.id} value={option.id}>
                            {option.name}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    min={type === "number" ? 1 : undefined}
                    className={className}
                />
            )}
        </div>
    );
}
