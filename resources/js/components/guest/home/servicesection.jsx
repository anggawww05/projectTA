import HeadlineSection from './headlinesection';

const SERVICES = [
    {
        id: '01',
        title: 'Pencarian',
        highlight: 'Drone',
        subheadline:
            'Jelajahi Drone melalui pencarian berdasarkan nama produk',
        badgeBg: 'bg-[#1B424C]',
    },
    {
        id: '02',
        title: 'Rekomendasi',
        highlight: 'Drone',
        subheadline:
            'Dapatkan rekomendasi drone berdasarkan preferensi dan kebutuhan pengguna',
        badgeBg: 'bg-[#374C30]',
    },
    {
        id: '03',
        title: 'Komparasi',
        highlight: 'Drone',
        subheadline:
            'Pilih dua jenis drone untuk dibandingkan',
        badgeBg: 'bg-[#19434A]',
    },
];

export default function ServiceSection() {
    return (
        <section className="relative w-full py-10 pb-28">
            <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">


                <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
                    {SERVICES.map((service, index) => (
                        <article
                            key={service.id}
                            className={`group flex flex-col justify-between rounded-[28px_10px_28px_10px] border border-[#ACC1BB]/75 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#1B424C] ${index === 1 ? 'md:translate-y-6' : ''
                                }`}
                        >
                            <div className="flex items-start gap-4">
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold tracking-wider text-white ${service.badgeBg}`}
                                >
                                    {service.id}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="text-xl font-bold leading-snug tracking-tight text-[#19434A]">
                                        {service.title}{' '}
                                        <span className="font-semibold italic text-[#374C30]">
                                            {service.highlight}
                                        </span>
                                    </h3>

                                    <p className="mt-2 text-sm leading-7 text-[#3D524F] sm:text-base">
                                        {service.subheadline}
                                    </p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
