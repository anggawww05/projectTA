import { Link } from '@inertiajs/react';
import HeadlineSection from './headlinesection';

export default function AboutSection() {
    return (
        <section className="relative w-full py-24">
            <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    {/* Kolom Kiri (5 kolom): Logo dalam bingkai shape organik hijau */}
                    <div className="relative flex items-center justify-center lg:col-span-5">
                        <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[360px] sm:w-[360px]">
                            {/* Lapisan shape abstrak hijau pakem */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 rounded-[58%_42%_46%_54%/44%_56%_44%_56%] bg-[#F2F7F5]"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-3 rotate-6 rounded-[44%_56%_60%_40%/52%_42%_58%_48%] border border-[#ACC1BB]"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-2 -bottom-2 h-24 w-24 rounded-[62%_38%_52%_48%/48%_60%_40%_52%] bg-[#1B424C]/12"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-4 left-4 h-3.5 w-3.5 rounded-full bg-[#374C30]"
                            />

                            <Link
                                href="/"
                                className="relative z-10 flex items-center justify-center p-8"
                            >
                                <img
                                    src="/images/logo-tentangkami.png"
                                    alt="Logo"
                                    className="h-52 w-auto object-contain transition-transform duration-300 hover:-translate-y-1.5 sm:h-60"
                                />
                            </Link>
                        </div>
                    </div>

                    {/* Kolom Kanan (7 kolom): Judul + Narasi dengan kombinasi warna hijau pakem */}
                    <div className="lg:col-span-7">
                        <HeadlineSection title="Tentang" highlight="Kami" />

                        <div className="mt-8 rounded-[28px_8px_28px_8px] border border-[#ACC1BB]/60 bg-white/90 p-7 sm:p-9">
                            <p className="text-justify text-base leading-8 text-[#3D524F] md:text-lg">
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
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
