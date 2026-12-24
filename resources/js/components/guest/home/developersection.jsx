import { Link } from '@inertiajs/react';
import HeadlineSection from './headlinesection';

export default function DeveloperSection() {
    return (
        <section className="relative w-full py-24">
            <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                <HeadlineSection title="Tentang" highlight="Developer" align="right" />

                <div className="mt-14 grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
                    {/* Kolom Kiri: Identitas & deskripsi ringkas langsung di kanvas putih */}
                    <div className="order-2 text-center md:order-1 md:col-span-7 md:text-left">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#374C30]">
                            Developer
                        </p>
                        <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#19434A] sm:text-3xl">
                            Anak Agung Gede Angga Putra Wibawa
                        </h3>

                        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#3D524F] md:mx-0">
                            Pengembang Desrone, sistem pendukung keputusan pemilihan drone
                            berbasis metode Rule-Based dan MARCOS untuk membantu pengguna
                            menentukan pilihan sesuai spesifikasi dan kebutuhan.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-[#ACC1BB]/60 pt-5 md:justify-start">
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#374C30]">
                                    NIM
                                </p>
                                <p className="mt-1 text-base font-semibold text-[#1B424C]">
                                    2308561099
                                </p>
                            </div>

                            <span
                                aria-hidden="true"
                                className="hidden h-9 w-px bg-[#ACC1BB]/60 sm:block"
                            />

                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#374C30]">
                                    Penjaluran
                                </p>
                                <p className="mt-1 text-base font-semibold text-[#1B424C]">
                                    Knowledge &amp; Discovery (J2)
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: Potret lingkaran tanpa kotak pembungkus */}
                    <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:justify-end">
                        <Link
                            href="/"
                            className="block rounded-full ring-1 ring-[#ACC1BB] ring-offset-8 ring-offset-white transition-transform duration-300 hover:-translate-y-1"
                        >
                            <img
                                src="/images/gambar-tentangdev.png"
                                alt="Anak Agung Gede Angga Putra Wibawa"
                                className="h-52 w-52 rounded-full object-cover sm:h-60 sm:w-60"
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
