import { Link } from '@inertiajs/react';
import HeadlineSection from './headlinesection';

export default function AboutSection() {
    return (
        <section className="relative w-full py-24">
            <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                    {/* Kolom Kiri (5 kolom): Logo besar + nama brand */}
                    <div className="flex flex-col items-center justify-center lg:col-span-5">
                        <Link
                            href="/"
                            className="group flex flex-col items-center gap-4"
                        >
                            <img
                                src="/images/logo-tentangkami.png"
                                alt="Logo Desrone"
                                className="h-60 w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1 sm:h-72 lg:h-80"
                            />
                            <p className="text-3xl sm:text-4xl">
                                Des
                                <span className="font-bold italic text-[#1B424C]">
                                    rone
                                </span>
                            </p>
                        </Link>
                    </div>

                    {/* Kolom Kanan (7 kolom): Judul + Narasi dengan kombinasi warna hijau pakem */}
                    <div className="lg:col-span-7">
                        <HeadlineSection title="Tentang" highlight="Kami" />

                        <div className="mt-8 rounded-[28px_8px_28px_8px] border border-[#ACC1BB]/60 bg-white/90 p-7 sm:p-9">
                            <p className="text-justify text-base leading-8 text-[#3D524F] md:text-lg">

                                Desrone merupakan sistem pendukung keputusan berbasis website yang dikembangkan untuk membantu pengguna dalam mencari, membandingkan, dan menentukan pilihan drone berdasarkan kebutuhan serta preferensi pengguna. Sistem ini menggunakan metode Rule-Based dan MARCOS untuk menghasilkan rekomendasi drone yang sesuai dengan kebutuhan. Desrone dikembangkan sebagai output dari peneltiian tugas akhir (Skripsi), Program Studi Informatika, Universitas Udayana.
                            </p>

                            <div className="mt-6 flex items-center gap-3">
                                <span className="h-1.5 w-10 rounded-full bg-[#1B424C]" />
                                <span className="h-1.5 w-5 rounded-full bg-[#374C30]" />
                                <span className="h-1.5 w-2.5 rounded-full bg-[#ACC1BB]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
