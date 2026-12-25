import HeadlineSection from './headlinesection';

const STEPS = [
    {
        number: '01',
        title: 'Input Preferensi Pengguna',
        nodeBg: 'bg-[#1B424C]',
    },
    {
        number: '02',
        title: 'Perhitungan Kecocokan Rule-Based',
        nodeBg: 'bg-[#374C30]',
    },
    {
        number: '03',
        title: 'Penyaringan Threshold & Anggaran',
        nodeBg: 'bg-[#1B424C]',
    },
    {
        number: '04',
        title: 'Perankingan MARCOS',
        nodeBg: 'bg-[#374C30]',
    },
    {
        number: '05',
        title: 'Agregasi Peringkat (Mean Rank)',
        nodeBg: 'bg-[#1B424C]',
    },
];

export default function WorkflowSection() {
    return (
        <section className="relative w-full py-12 font-poppins">
            <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                <HeadlineSection title="Alur" highlight="Algoritma" />

                <div className="relative mt-10 w-full">
                    {/* Garis poros vertikal: kiri di mobile, tengah di desktop */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-5 bottom-5 left-[19px] w-px bg-[#ACC1BB]/80 md:left-1/2 md:-translate-x-1/2"
                    />

                    <ol className="flex flex-col gap-3">
                        {STEPS.map((step, index) => {
                            const isLeft = index % 2 === 0;

                            return (
                                <li
                                    key={step.number}
                                    className="relative grid grid-cols-[auto_1fr] items-center gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-0"
                                >
                                    {/* Kolom Kiri (Desktop: langkah ganjil) */}
                                    <div className="hidden md:flex md:items-center">
                                        {isLeft && (
                                            <>
                                                <div className="w-full rounded-xl border border-[#ACC1BB]/75 bg-white px-5 py-3.5 text-right transition-colors duration-200 hover:border-[#1B424C]">
                                                    <h3 className="text-sm font-semibold text-[#19434A] lg:text-base">
                                                        {step.title}
                                                    </h3>
                                                </div>
                                                <span
                                                    aria-hidden="true"
                                                    className="h-px w-8 shrink-0 bg-[#ACC1BB]/80"
                                                />
                                            </>
                                        )}
                                    </div>

                                    {/* Titik Nomor Tengah */}
                                    <div
                                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold tracking-wider text-white ring-4 ring-white ${step.nodeBg}`}
                                    >
                                        {step.number}
                                    </div>

                                    {/* Kolom Kanan (Desktop: langkah genap; Mobile: semua langkah) */}
                                    <div className="flex items-center">
                                        {!isLeft && (
                                            <span
                                                aria-hidden="true"
                                                className="hidden h-px w-8 shrink-0 bg-[#ACC1BB]/80 md:block"
                                            />
                                        )}
                                        <div
                                            className={`w-full rounded-xl border border-[#ACC1BB]/75 bg-white px-5 py-3.5 text-left transition-colors duration-200 hover:border-[#1B424C] ${isLeft ? 'md:hidden' : ''
                                                }`}
                                        >
                                            <h3 className="text-sm font-semibold text-[#19434A] lg:text-base">
                                                {step.title}
                                            </h3>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </div>
        </section>
    );
}
