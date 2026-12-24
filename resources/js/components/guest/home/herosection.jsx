import { Link } from '@inertiajs/react';

export default function HeroSection() {
    return (
        <section className="relative w-full pt-28 pb-20 lg:pt-36 lg:pb-28">
            <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
                <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
                    {/* Kolom Kiri: Tipografi Utama (Kombinasi Hijau Pakem) */}
                    <div className="lg:col-span-7">
                        {/* <div className="inline-flex items-center gap-3">
                            <span className="h-[2px] w-10 bg-[#374C30]" />
                            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#374C30]">
                                Desrone
                            </span>
                        </div> */}

                        <div className="mt-6 space-y-1">
                            <h1 className="text-5xl font-light leading-[1.08] tracking-tight text-[#374C30] sm:text-6xl lg:text-[72px]">
                                Your{' '}
                                <span className="font-bold text-[#1B424C]">
                                    Needs
                                </span>
                                <span className="text-[#ACC1BB]">.</span>
                            </h1>
                            <h1 className="text-5xl font-light leading-[1.08] tracking-tight text-[#1B424C]/80 sm:text-6xl lg:text-[72px]">
                                Your{' '}
                                <span className="font-bold italic text-[#374C30]">
                                    Choice
                                </span>
                                <span className="text-[#ACC1BB]">.</span>
                            </h1>
                            <h1 className="text-5xl font-light leading-[1.08] tracking-tight text-[#374C30] sm:text-6xl lg:text-[72px]">
                                Your{' '}
                                <span className="font-bold text-[#19434A]">
                                    Drone
                                </span>
                                <span className="text-[#374C30]">.</span>
                            </h1>
                        </div>

                        <p className="mt-8 max-w-xl border-l-2 border-[#ACC1BB] pl-5 text-lg leading-relaxed text-[#3D524F] sm:text-xl">
                            Temukan rekomendasi{' '}
                            <span className="font-bold italic text-[#1B424C]">
                                Drone
                            </span>{' '}
                            yang disesuaikan dengan{' '}
                            <span className="font-semibold text-[#19434A]">
                                kebutuhan
                            </span>
                            ,{' '}
                            <span className="font-semibold text-[#374C30]">
                                preferensi
                            </span>
                            , dan{' '}
                            <span className="font-semibold text-[#1B424C]">
                                budget
                            </span>{' '}
                            Anda.
                        </p>

                        <div className="mt-10 flex flex-wrap items-center gap-4">
                            <Link
                                href="/recommendation"
                                className="inline-flex items-center justify-center rounded-full bg-[#1B424C] px-7 py-3 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#374C30]"
                            >
                                Mulai Rekomendasi
                            </Link>
                            <Link
                                href="/showcase"
                                className="inline-flex items-center justify-center rounded-full border border-[#1B424C]/35 bg-white px-7 py-3 text-sm font-medium text-[#19434A] transition-colors duration-300 hover:border-[#374C30] hover:bg-[#F3F7F5]"
                            >
                                Lihat Etalase
                            </Link>
                        </div>
                    </div>

                    {/* Kolom Kanan: Komposisi Shape Abstrak Elegan Berwarna Hijau Pakem */}
                    <div
                        aria-hidden="true"
                        className="relative mx-auto flex h-[320px] w-full max-w-[440px] items-center justify-center sm:h-[400px] lg:col-span-5 lg:h-[460px] lg:max-w-none"
                    >
                        {/* Lapisan 1: Shape organik sage besar */}
                        <div className="absolute h-[290px] w-[290px] rounded-[64%_36%_56%_44%/42%_58%_42%_58%] bg-[#ACC1BB]/40 sm:h-[360px] sm:w-[360px]" />

                        {/* Lapisan 2: Shape organik deep teal-green asimetris */}
                        <div className="absolute -translate-x-5 translate-y-4 h-[230px] w-[250px] rounded-[42%_58%_66%_34%/56%_38%_62%_44%] bg-[#1B424C] sm:h-[285px] sm:w-[305px]" />

                        {/* Lapisan 3: Shape organik forest olive overlapping */}
                        <div className="absolute translate-x-10 -translate-y-8 h-[175px] w-[190px] rounded-[58%_42%_38%_62%/46%_64%_36%_54%] bg-[#374C30]/90 sm:h-[215px] sm:w-[235px]" />

                        {/* Lapisan 4: Shape dalam sage lembut sebagai ruang negatif */}
                        <div className="absolute -translate-x-12 -translate-y-12 h-[110px] w-[110px] rounded-[60%_40%_45%_55%/52%_48%_52%_48%] bg-[#EBF2F0] sm:h-[132px] sm:w-[132px]" />

                        {/* Kontur garis abstrak elegan */}
                        <div className="absolute h-[330px] w-[310px] rotate-6 rounded-[52%_48%_40%_60%/58%_42%_58%_42%] border border-[#19434A]/25 sm:h-[410px] sm:w-[390px]" />
                        <div className="absolute translate-x-6 translate-y-10 h-[250px] w-[270px] -rotate-6 rounded-[44%_56%_58%_42%/46%_54%_46%_54%] border border-[#ACC1BB] sm:h-[310px] sm:w-[330px]" />

                        {/* Titik aksen geometris kecil */}
                        <div className="absolute top-8 right-10 h-4 w-4 rounded-full bg-[#374C30]" />
                        <div className="absolute bottom-10 left-8 h-3 w-3 rounded-full bg-[#ACC1BB]" />
                        <div className="absolute bottom-16 right-6 h-2.5 w-2.5 rounded-full border border-[#1B424C]" />
                    </div>
                </div>
            </div>
        </section>
    );
}
