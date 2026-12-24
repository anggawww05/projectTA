import HeadlineSection from './headlinesection';

const SERVICES = [
    {
        // id: '01',
        title: 'Informasi',
        highlight: 'Drone',
        subheadline:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam',
        variant: 'teal',
    },
    {
        // id: '02',
        title: 'Informasi',
        highlight: 'Drone',
        subheadline:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam',
        variant: 'forest',
    },
    {
        // id: '03',
        title: 'Informasi',
        highlight: 'Drone',
        subheadline:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam',
        variant: 'sage',
    },
];

function ServiceShapeAccent({ variant }) {
    if (variant === 'forest') {
        return (
            <div
                aria-hidden="true"
                className="relative h-40 w-full overflow-hidden rounded-[20px_6px_20px_6px] bg-[#F2F7F5]"
            >
                <div className="absolute -top-10 -left-8 h-40 w-40 rounded-[62%_38%_52%_48%/46%_58%_42%_54%] bg-[#374C30]/85" />
                <div className="absolute -right-8 -bottom-10 h-36 w-36 rounded-[44%_56%_62%_38%/52%_44%_56%_48%] bg-[#ACC1BB]/65" />
                <div className="absolute top-6 right-8 h-16 w-16 rounded-full border border-[#1B424C]/35" />
            </div>
        );
    }

    if (variant === 'sage') {
        return (
            <div
                aria-hidden="true"
                className="relative h-40 w-full overflow-hidden rounded-[20px_6px_20px_6px] bg-[#F2F7F5]"
            >
                <div className="absolute -right-10 -top-8 h-44 w-44 rounded-[54%_46%_42%_58%/58%_44%_56%_42%] bg-[#ACC1BB]/75" />
                <div className="absolute -bottom-12 left-6 h-36 w-36 rounded-[60%_40%_56%_44%/44%_60%_40%_56%] bg-[#19434A]/85" />
                <div className="absolute top-5 left-7 h-12 w-12 rounded-[52%_48%_40%_60%/58%_42%_58%_42%] border border-[#374C30]/45" />
            </div>
        );
    }

    return (
        <div
            aria-hidden="true"
            className="relative h-40 w-full overflow-hidden rounded-[20px_6px_20px_6px] bg-[#F2F7F5]"
        >
            <div className="absolute -top-10 -right-6 h-40 w-40 rounded-[48%_52%_60%_40%/42%_58%_42%_58%] bg-[#1B424C]/90" />
            <div className="absolute -bottom-10 -left-6 h-32 w-36 rounded-[58%_42%_46%_54%/54%_46%_54%_46%] bg-[#374C30]/75" />
            <div className="absolute bottom-5 right-8 h-14 w-14 rounded-full border border-[#ACC1BB]" />
        </div>
    );
}

export default function ServiceSection() {
    return (
        <section className="relative w-full py-24 pb-28">
            <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
                <HeadlineSection title="Fitur" highlight="Website" />

                <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
                    {SERVICES.map((service, index) => (
                        <article
                            key={service.id}
                            className={`group flex flex-col justify-between rounded-[28px_10px_28px_10px] border border-[#ACC1BB]/75 bg-white p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#1B424C] ${index === 1 ? 'md:translate-y-6' : ''
                                }`}
                        >
                            <div>
                                <ServiceShapeAccent variant={service.variant} />

                                <div className="mt-6 flex items-baseline justify-between gap-2 px-1">
                                    <h3 className="text-xl font-bold tracking-tight text-[#19434A]">
                                        {service.title}{' '}
                                        <span className="font-semibold italic text-[#374C30]">
                                            {service.highlight}
                                        </span>
                                    </h3>
                                    <span className="text-xs font-semibold tracking-widest text-[#ACC1BB] transition-colors group-hover:text-[#374C30]">
                                        {service.id}
                                    </span>
                                </div>

                                <p className="mt-3 px-1 text-justify text-sm leading-7 text-[#3D524F] sm:text-base">
                                    {service.subheadline}
                                </p>
                            </div>

                            {/* <div className="mt-6 flex items-center gap-2 px-1 pt-4 border-t border-[#ACC1BB]/40">
                                <span className="h-[2px] w-8 rounded-full bg-[#1B424C] transition-all duration-300 group-hover:w-14" />
                                <span className="h-[2px] w-3 rounded-full bg-[#374C30]" />
                            </div> */}
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
