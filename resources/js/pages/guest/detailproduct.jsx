import { ChevronLeftIcon } from "lucide-react";
import GuestLayout from "../../layouts/guestlayout";
import BackButton from "../../components/guest/universal/backbutton";
import ProductGallery from "../../components/guest/detail/productgallery";
import SpesificationSection from "../../components/guest/detail/spesificationsection";
import RuleChecklistSection from "../../components/guest/detail/rulechecklistsection";
import RelatedDronesRow from "../../components/guest/detail/relateddronesrow";
import { formatRupiah } from "../../components/guest/result/formatters";

const DEFAULT_PRODUCT = {
    name: "DJI Mini 4 Pro Fly More Combo with RC 2 Controller",
    price: 14990000,
    marcos_score: 0.784,
    description:
        "Drone ringkas di bawah 250 gram yang dirancang untuk portabilitas tinggi dengan kemampuan perekaman 4K, stabilisasi gimbal 3-axis, dan paket tiga baterai untuk durasi terbang lebih panjang.",
};

function parseInTheBox(raw) {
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

export default function DetailProduct({
    drone = null,
    photos = null,
    specs = null,
    ruleEvaluation = null,
    relatedDrones = null,
    context = null,
}) {
    const product = drone ?? DEFAULT_PRODUCT;
    const activeCategory = ruleEvaluation?.category ?? "Travel";
    const inTheBoxItems = parseInTheBox(product.in_the_box);

    // Bangun galeri jika backend mengirim drone.image tunggal tanpa array photos
    const resolvedPhotos =
        photos ??
        (drone?.image
            ? [
                {
                    id: "main",
                    label: "Foto Utama",
                    isMain: true,
                    src: drone.image,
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
            ]
            : null);

    return (
        <GuestLayout>
            <section className="w-full bg-white pt-28 pb-20">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 lg:px-10">
                    {/* Baris Tombol Kembali */}
                    <div>
                        <BackButton
                            icon={<ChevronLeftIcon className="h-4 w-4 text-white" />}
                            text="Kembali"
                        />
                    </div>

                    {/* Bagian 1: Galeri E-Commerce (Main Photo + Pilihan Foto) & Info Produk */}
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                        <div className="lg:col-span-7">
                            <ProductGallery
                                key={product.id ?? product.name}
                                photos={resolvedPhotos}
                                productName={product.name}
                                score={product.marcos_score}
                            />
                        </div>

                        <div className="flex flex-col gap-5 lg:col-span-5">
                            <div>
                                <h1 className="text-2xl font-bold leading-snug text-[#19434A] sm:text-3xl">
                                    {product.name}
                                </h1>

                                <p className="mt-2 text-xl font-semibold text-[#374C30] sm:text-2xl">
                                    {formatRupiah(product.price)}
                                </p>
                            </div>

                            <div className="flex max-h-[500px] flex-col rounded-2xl border border-[#ACC1BB]/65 p-5">
                                <h2 className="shrink-0 text-base font-semibold">
                                    Deskripsi Produk
                                </h2>
                                <div className="mt-2 flex-1 overflow-y-auto pr-2">
                                    <p className="whitespace-pre-line text-justify text-sm leading-7 text-gray-600">
                                        {product.description || "Deskripsi produk belum tersedia."}
                                    </p>

                                    <div className="mt-5">
                                        <h3 className="text-base font-semibold">
                                            In The Box
                                        </h3>
                                        {inTheBoxItems.length > 0 ? (
                                            <ul className="mt-2 space-y-1.5 text-sm leading-6 text-gray-600">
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
                                            <p className="mt-1.5 text-sm text-gray-600">
                                                Paket pembelian tidak terdata.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bagian 2: Spesifikasi Drone & Kesesuaian Rule Kategori Berdampingan */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <SpesificationSection specs={specs} />
                        </div>
                        <div className="lg:col-span-5">
                            <RuleChecklistSection ruleEvaluation={ruleEvaluation} />
                        </div>
                    </div>

                    {/* Bagian 3: Etalase Drone 1 Baris Horizontal Scroll (Urut Skor Rule-Based) */}
                    <RelatedDronesRow
                        drones={relatedDrones}
                        category={activeCategory}
                        categoryId={context?.category_id ?? ruleEvaluation?.category_id ?? null}
                        maxPrice={context?.max_price ?? null}
                    />
                </div>
            </section>
        </GuestLayout>
    );
}
