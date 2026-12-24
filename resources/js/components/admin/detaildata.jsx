import { Link } from "@inertiajs/react";
import { Check, HelpCircle, X } from "lucide-react";
import { formatRupiah } from "../guest/result/formatters";

function UnknownBadge() {
    return (
        <span className="inline-block w-fit rounded border border-dashed border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
            UNKNOWN
        </span>
    );
}

function SpecItem({ label, value, fullWidth = false }) {
    const isUnknown = value === null || value === undefined || value === "";

    return (
        <div
            className={`flex flex-col gap-1 rounded-xl border border-[#ACC1BB]/55 bg-[#F6F9F8] px-4 py-3.5 ${fullWidth ? "sm:col-span-2" : ""
                }`}
        >
            <span className="text-xs font-normal text-[#3D524F]">{label}</span>
            {isUnknown ? (
                <div className="mt-0.5">
                    <UnknownBadge />
                </div>
            ) : (
                <p className="text-sm font-semibold text-[#19434A] sm:text-base">
                    {value}
                </p>
            )}
        </div>
    );
}

function SectionHeading({ title, highlight, meta = null }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ACC1BB]/45 pb-3">
            <h2 className="text-base font-bold text-[#19434A] sm:text-lg">
                {title}{" "}
                <span className="font-semibold italic text-[#374C30]">
                    {highlight}
                </span>
            </h2>
            {meta && (
                <span className="rounded-full border border-[#ACC1BB]/70 bg-[#F3F7F5] px-2.5 py-0.5 text-xs font-medium text-[#374C30]">
                    {meta}
                </span>
            )}
        </div>
    );
}

function parseInTheBoxItems(raw) {
    if (!raw || typeof raw !== "string") return [];

    const text = raw.trim();
    if (!text) return [];

    let parts;
    if (/\r?\n/.test(text)) {
        parts = text.split(/\r?\n+/);
    } else if (/[;•]/.test(text)) {
        parts = text.split(/[;•]+/);
    } else {
        parts = text.split(/,(?![^()]*\))/);
    }

    return parts
        .map((item) => item.replace(/^[\s\-–—•*]+|^\d+[.)]\s*/g, "").trim())
        .filter(Boolean);
}

export default function DetailData({ drone = null, images = [] }) {
    if (!drone) {
        return (
            <div className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-8 text-center">
                <p className="text-base font-semibold text-[#19434A]">
                    Data drone tidak ditemukan.
                </p>
                <p className="mt-1 text-sm text-[#3D524F]">
                    Data mungkin sudah dihapus atau ID tidak valid.
                </p>
                <Link
                    href="/manage-drone"
                    className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                >
                    Kembali ke Manage Drone
                </Link>
            </div>
        );
    }

    const specs = [
        {
            label: "Berat",
            value:
                drone.weight !== null && drone.weight !== undefined
                    ? `${drone.weight} gram`
                    : null,
        },
        {
            label: "Durasi Terbang",
            value:
                drone.flight_time !== null && drone.flight_time !== undefined
                    ? `${drone.flight_time} menit`
                    : null,
        },
        {
            label: "Kecepatan Maksimum",
            value:
                drone.max_speed !== null && drone.max_speed !== undefined
                    ? `${drone.max_speed} m/s`
                    : null,
        },
        {
            label: "Ketahanan Angin Maksimum",
            value:
                drone.max_wind_resistance !== null &&
                    drone.max_wind_resistance !== undefined
                    ? `${drone.max_wind_resistance} m/s`
                    : null,
        },
        {
            label: "Ukuran Sensor",
            value: drone.sensor_size,
        },
        {
            label: "Resolusi Foto",
            value: drone.photo_resolution,
        },
        {
            label: "Resolusi Video",
            value: drone.video_resolution,
        },
        {
            label: "Tahun Rilis",
            value:
                drone.release_year !== null && drone.release_year !== undefined
                    ? String(drone.release_year)
                    : null,
        },
        {
            label: "Volume / Dimensi",
            value: drone.volume_dimension,
            fullWidth: true,
        },
    ];

    const booleanFeatures = [
        { label: "Propeller Guard", value: drone.propeller_guard },
        { label: "Goggle Support", value: drone.goggle_support },
        { label: "Manual Mode", value: drone.manual_mode },
        { label: "Log Profile", value: drone.log_profile },
        { label: "Active Track", value: drone.active_track },
        { label: "Gesture Control", value: drone.gesture_control },
        { label: "Quick Shot", value: drone.quick_shot },
        { label: "Hyperlapse", value: drone.hyperlapse },
    ];

    const availableCount = booleanFeatures.filter(
        (feature) => feature.value === true || feature.value === 1
    ).length;

    const hasPrice =
        drone.price !== null && drone.price !== undefined && drone.price !== "";
    const inTheBoxItems = parseInTheBoxItems(drone.in_the_box);

    return (
        <div className="flex flex-col gap-6">
            {/* Bagian 1: Ringkasan Utama Produk */}
            <section className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
                <div className="flex flex-wrap items-center gap-2">
                    {drone.brand && (
                        <span className="rounded-full border border-[#ACC1BB]/80 bg-[#F3F7F5] px-3 py-0.5 text-xs font-semibold text-[#374C30]">
                            {drone.brand}
                        </span>
                    )}
                    <span className="rounded-full border border-[#ACC1BB]/60 bg-white px-3 py-0.5 font-mono text-xs text-[#3D524F]">
                        ID: {drone.drone_id ?? `#${drone.id}`}
                    </span>
                </div>

                <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                    <h1 className="text-2xl font-bold leading-snug text-[#19434A] sm:text-3xl">
                        {drone.name}
                    </h1>

                    <div className="shrink-0">
                        {hasPrice ? (
                            <p className="text-xl font-semibold text-[#374C30] sm:text-2xl">
                                {formatRupiah(drone.price)}
                            </p>
                        ) : (
                            <UnknownBadge />
                        )}
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="flex h-48 flex-col rounded-xl border border-[#ACC1BB]/55 bg-[#F6F9F8] p-4">
                        <h2 className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[#374C30]">
                            Deskripsi Produk
                        </h2>
                        <div className="mt-2 flex-1 overflow-y-auto pr-2">
                            {drone.description ? (
                                <p className="whitespace-pre-line text-justify text-sm leading-7 text-[#3D524F]">
                                    {drone.description}
                                </p>
                            ) : (
                                <UnknownBadge />
                            )}
                        </div>
                    </div>

                    <div className="flex h-48 flex-col rounded-xl border border-[#ACC1BB]/55 bg-[#F6F9F8] p-4">
                        <h2 className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[#374C30]">
                            Isi Paket (In The Box)
                        </h2>
                        <div className="mt-2 flex-1 overflow-y-auto pr-2">
                            {inTheBoxItems.length > 0 ? (
                                <ul className="space-y-1.5 text-sm leading-6 text-[#3D524F]">
                                    {inTheBoxItems.map((item, idx) => (
                                        <li
                                            key={`${item}-${idx}`}
                                            className="flex items-start gap-2.5"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#374C30]"
                                            />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <UnknownBadge />
                            )}
                        </div>
                    </div>
                </div>

                {Array.isArray(images) && images.length > 0 && (
                    <div className="mt-5 border-t border-[#ACC1BB]/45 pt-5">
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#374C30]">
                            Galeri Gambar ({images.length})
                        </h2>
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {images.map((img, idx) => (
                                <a
                                    key={img.id ?? img.image_id ?? idx}
                                    href={img.image_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group overflow-hidden rounded-xl border border-[#ACC1BB]/60 bg-[#F6F9F8] p-2 transition-colors hover:border-[#1B424C]"
                                >
                                    <img
                                        src={img.image_url}
                                        alt={`${drone.name} — gambar ${idx + 1}`}
                                        loading="lazy"
                                        className="aspect-4/3 w-full rounded-lg object-contain bg-white"
                                    />
                                    {img.image_id && (
                                        <p className="mt-1.5 truncate text-center font-mono text-[10px] text-[#3D524F]">
                                            {img.image_id}
                                        </p>
                                    )}
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            {/* Bagian 2: Spesifikasi Teknis & Fitur Boolean Berdampingan */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Spesifikasi Teknis */}
                <section className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-6 lg:col-span-7">
                    <SectionHeading title="Spesifikasi" highlight="Teknis" />

                    <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        {specs.map((spec) => (
                            <SpecItem
                                key={spec.label}
                                label={spec.label}
                                value={spec.value}
                                fullWidth={spec.fullWidth}
                            />
                        ))}
                    </div>
                </section>

                {/* Fitur Boolean */}
                <section className="rounded-2xl border border-[#ACC1BB]/75 bg-white p-6 lg:col-span-5">
                    <SectionHeading
                        title="Fitur"
                        highlight="Pendukung"
                        meta={`${availableCount}/${booleanFeatures.length} tersedia`}
                    />

                    <ul className="mt-5 flex flex-col gap-2.5">
                        {booleanFeatures.map((feature) => {
                            const isNull =
                                feature.value === null ||
                                feature.value === undefined;
                            const isTrue =
                                !isNull &&
                                (feature.value === true ||
                                    feature.value === 1 ||
                                    feature.value === "1");

                            const rowStyle = isNull
                                ? "border-dashed border-amber-200 bg-amber-50/70"
                                : isTrue
                                    ? "border-emerald-200 bg-emerald-50/70"
                                    : "border-rose-200 bg-rose-50/70";

                            const iconWrapStyle = isNull
                                ? "bg-amber-500 text-white"
                                : isTrue
                                    ? "bg-emerald-600 text-white"
                                    : "bg-rose-600 text-white";

                            const labelStyle = isNull
                                ? "text-amber-800"
                                : isTrue
                                    ? "text-emerald-700"
                                    : "text-rose-700";

                            const statusText = isNull
                                ? "UNKNOWN"
                                : isTrue
                                    ? "Tersedia"
                                    : "Tidak Tersedia";

                            return (
                                <li
                                    key={feature.label}
                                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 ${rowStyle}`}
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${iconWrapStyle}`}
                                        >
                                            {isNull ? (
                                                <HelpCircle
                                                    className="h-3 w-3"
                                                    strokeWidth={2.25}
                                                />
                                            ) : isTrue ? (
                                                <Check
                                                    className="h-3 w-3"
                                                    strokeWidth={2.5}
                                                />
                                            ) : (
                                                <X
                                                    className="h-3 w-3"
                                                    strokeWidth={2.5}
                                                />
                                            )}
                                        </span>
                                        <span className="truncate text-sm font-medium text-[#19434A]">
                                            {feature.label}
                                        </span>
                                    </div>

                                    <span
                                        className={`shrink-0 text-xs font-semibold ${labelStyle}`}
                                    >
                                        {statusText}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>
        </div>
    );
}
