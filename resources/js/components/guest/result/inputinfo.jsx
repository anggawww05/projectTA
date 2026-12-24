import { router } from "@inertiajs/react";
import { Boxes, SlidersHorizontal, Wallet } from "lucide-react";
import Button from "../universal/button";

export default function InputInfo({ category, price }) {
    return (
        <section className="mt-8 w-full rounded-2xl border border-[#ACC1BB]/75 bg-[#F6F9F8] p-5 sm:px-6">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                <div className="flex flex-wrap items-center gap-6 sm:gap-10">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ACC1BB]/60 bg-white">
                            <Boxes className="h-5 w-5 text-[#1B424C]" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#374C30]">
                                Kategori Penggunaan
                            </span>
                            <p className="text-base font-bold text-[#19434A] sm:text-lg">
                                {category}
                            </p>
                        </div>
                    </div>

                    <span
                        aria-hidden="true"
                        className="hidden h-9 w-px bg-[#ACC1BB]/60 sm:block"
                    />

                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ACC1BB]/60 bg-white">
                            <Wallet className="h-5 w-5 text-[#1B424C]" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#374C30]">
                                Biaya Maksimum
                            </span>
                            <p className="text-base font-bold tabular-nums text-[#19434A] sm:text-lg">
                                {price}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-auto md:shrink-0">
                    <Button
                        icon={<SlidersHorizontal className="h-4 w-4 text-white" />}
                        text="Ubah Preferensi"
                        onClick={() => router.get("/recommendation")}
                    />
                </div>
            </div>
        </section>
    );
}
