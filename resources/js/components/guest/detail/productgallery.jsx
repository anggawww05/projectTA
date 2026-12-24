import { useState } from "react";

const DEFAULT_PHOTOS = [
    {
        id: "main",
        label: "Foto Utama",
        isMain: true,
        src: null,
        variant: "teal",
    },
    {
        id: "side",
        label: "Tampak Samping",
        isMain: false,
        src: null,
        variant: "forest",
    },
    {
        id: "top",
        label: "Tampak Atas",
        isMain: false,
        src: null,
        variant: "sage",
    },
    {
        id: "camera",
        label: "Detail Kamera",
        isMain: false,
        src: null,
        variant: "teal-alt",
    },
];

function PlaceholderPreview({ variant, label, large = false }) {
    const shapes = {
        teal: (
            <>
                <div className="absolute -top-12 -right-10 h-56 w-56 rounded-[52%_48%_60%_40%/44%_56%_44%_56%] bg-[#1B424C]/85" />
                <div className="absolute -bottom-14 -left-10 h-48 w-52 rounded-[58%_42%_46%_54%/54%_46%_54%_46%] bg-[#374C30]/75" />
                <div className="absolute right-12 bottom-10 h-20 w-20 rounded-full border border-[#ACC1BB]" />
            </>
        ),
        forest: (
            <>
                <div className="absolute -top-12 -left-10 h-56 w-56 rounded-[62%_38%_52%_48%/46%_58%_42%_54%] bg-[#374C30]/85" />
                <div className="absolute -right-10 -bottom-12 h-48 w-48 rounded-[44%_56%_62%_38%/52%_44%_56%_48%] bg-[#ACC1BB]/70" />
                <div className="absolute top-10 right-12 h-20 w-20 rounded-full border border-[#1B424C]/35" />
            </>
        ),
        sage: (
            <>
                <div className="absolute -top-10 -right-12 h-56 w-56 rounded-[54%_46%_42%_58%/58%_44%_56%_42%] bg-[#ACC1BB]/75" />
                <div className="absolute -bottom-14 left-10 h-48 w-48 rounded-[60%_40%_56%_44%/44%_60%_40%_56%] bg-[#19434A]/85" />
                <div className="absolute top-10 left-12 h-16 w-16 rounded-full border border-[#374C30]/40" />
            </>
        ),
        "teal-alt": (
            <>
                <div className="absolute -bottom-12 -right-10 h-52 w-56 rounded-[48%_52%_56%_44%/54%_46%_54%_46%] bg-[#19434A]/85" />
                <div className="absolute -top-10 left-10 h-44 w-44 rounded-[58%_42%_46%_54%/46%_54%_46%_54%] bg-[#ACC1BB]/65" />
                <div className="absolute bottom-10 left-12 h-16 w-16 rounded-full border border-[#374C30]/40" />
            </>
        ),
    };

    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F2F7F5]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {shapes[variant] ?? shapes.teal}
            </div>
            <span
                className={`relative z-10 rounded-full border border-[#ACC1BB]/80 bg-white/90 font-semibold text-[#19434A] ${
                    large ? "px-4 py-1.5 text-xs" : "px-2 py-0.5 text-[10px]"
                }`}
            >
                {label}
            </span>
        </div>
    );
}

export default function ProductGallery({
    photos,
    productName = "Drone",
    score = null,
}) {
    const galleryItems =
        Array.isArray(photos) && photos.length > 0 ? photos : DEFAULT_PHOTOS;

    // Pastikan foto yang tampil pertama adalah main photo (isMain: true atau index 0)
    const initialIndex = Math.max(
        0,
        galleryItems.findIndex((item) => item.isMain)
    );

    const [activeIndex, setActiveIndex] = useState(initialIndex);
    const activePhoto = galleryItems[activeIndex] ?? galleryItems[0];

    return (
        <div className="flex w-full flex-col gap-3">
            {/* Bagian Atas: Preview Foto Utama */}
            <div className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-[#ACC1BB]/75 bg-[#F2F7F5] sm:h-[420px]">
                {activePhoto?.src ? (
                    <img
                        src={activePhoto.src}
                        alt={`${productName} - ${activePhoto.label ?? "Preview"}`}
                        className="h-full w-full object-contain p-6"
                    />
                ) : (
                    <PlaceholderPreview
                        variant={activePhoto?.variant}
                        label={activePhoto?.label ?? "Foto Utama"}
                        large
                    />
                )}

                {activePhoto?.isMain && (
                    <span className="absolute top-4 left-4 z-20 rounded-full bg-[#1B424C] px-3 py-1 text-[11px] font-semibold text-white">
                        Foto Utama
                    </span>
                )}

                {score !== null && score !== undefined && (
                    <div className="absolute right-4 bottom-4 z-20 flex flex-col items-center justify-center rounded-2xl bg-[#1B424C] px-4 py-2 text-white">
                        <span className="text-xs font-normal text-[#ACC1BB]">
                            Skor
                        </span>
                        <span className="text-lg font-bold">
                            {Number(score).toFixed(3)}
                        </span>
                    </div>
                )}
            </div>

            {/* Bagian Bawah: Opsi Pilihan Foto Lainnya */}
            <div className="grid grid-cols-4 gap-3 sm:flex sm:flex-wrap sm:gap-3">
                {galleryItems.map((photo, index) => {
                    const isSelected = index === activeIndex;

                    return (
                        <button
                            key={photo.id ?? index}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Pilih ${photo.label ?? `Foto ${index + 1}`}`}
                            aria-pressed={isSelected}
                            className={`relative h-20 w-full cursor-pointer overflow-hidden rounded-xl border-2 bg-[#F2F7F5] transition-all sm:h-20 sm:w-28 ${
                                isSelected
                                    ? "border-[#1B424C] ring-2 ring-[#ACC1BB]/50"
                                    : "border-[#ACC1BB]/50 opacity-75 hover:border-[#374C30] hover:opacity-100"
                            }`}
                        >
                            {photo.src ? (
                                <img
                                    src={photo.src}
                                    alt={photo.label ?? `Foto ${index + 1}`}
                                    className="h-full w-full object-contain p-2"
                                />
                            ) : (
                                <PlaceholderPreview
                                    variant={photo.variant}
                                    label={photo.isMain ? "Utama" : `Foto ${index + 1}`}
                                />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
