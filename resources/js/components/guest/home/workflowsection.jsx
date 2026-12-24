// import HeadlineSection from './headlinesection';

function RuleBasedVisual() {
    return (
        <div
            aria-hidden="true"
            className="flex h-24 w-full flex-col justify-center gap-2 rounded-xl bg-[#F6F9F8] px-5 transition-transform duration-300 hover:-translate-y-1"
        >
            <div className="flex items-center justify-between text-xs font-medium text-[#3D524F]">
                <span>Skor aturan</span>
                <span className="font-semibold tabular-nums text-[#19434A]">85%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#ACC1BB]/40">
                <div className="h-full w-[85%] rounded-full bg-[#1B424C]" />
            </div>
        </div>
    );
}

function ThresholdVisual() {
    const bars = [
        { height: 82, pass: true },
        { height: 36, pass: false },
        { height: 68, pass: true },
        { height: 28, pass: false },
    ];

    return (
        <div
            aria-hidden="true"
            className="relative flex h-24 w-full items-end justify-between gap-3 rounded-xl bg-[#F6F9F8] px-6 pb-3 pt-4 transition-transform duration-300 hover:-translate-y-1"
        >
            <div className="pointer-events-none absolute inset-x-4 top-[50%] flex items-center gap-2">
                <div className="flex-1 border-t border-dashed border-[#374C30]" />
                <span className="text-[10px] font-semibold tabular-nums text-[#374C30]">
                    60%
                </span>
            </div>

            <div className="relative z-10 flex h-16 flex-1 items-end justify-around gap-3 pr-6">
                {bars.map((bar, idx) => (
                    <div
                        key={idx}
                        className={`w-5 rounded-t ${bar.pass ? 'bg-[#1B424C]' : 'bg-[#ACC1BB]/45'
                            }`}
                        style={{ height: `${bar.height}%` }}
                    />
                ))}
            </div>
        </div>
    );
}

function MarcosVisual() {
    const ranks = [
        { label: '#1', width: 'w-full', color: 'bg-[#1B424C]' },
        { label: '#2', width: 'w-3/4', color: 'bg-[#374C30]' },
        { label: '#3', width: 'w-1/2', color: 'bg-[#ACC1BB]' },
    ];

    return (
        <div
            aria-hidden="true"
            className="flex h-24 w-full flex-col justify-center gap-2.5 rounded-xl bg-[#F6F9F8] px-5 transition-transform duration-300 hover:-translate-y-1"
        >
            {ranks.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                    <span className="w-5 text-[11px] font-semibold text-[#19434A]">
                        {item.label}
                    </span>
                    <div className="flex-1">
                        <div className={`h-2 rounded-full ${item.width} ${item.color}`} />
                    </div>
                </div>
            ))}
        </div>
    );
}

const STEPS = [
    {
        number: '01',
        title: 'Rule-Based',
        // short: 'Cek kesesuaian fitur kategori',
        nodeBg: 'bg-[#1B424C]',
        Visual: RuleBasedVisual,
    },
    {
        number: '02',
        title: 'Threshold',
        // short: 'Saring kandidat sesuai batas',
        nodeBg: 'bg-[#374C30]',
        Visual: ThresholdVisual,
    },
    {
        number: '03',
        title: 'MARCOS',
        // short: 'Ranking 10 spesifikasi numerik',
        nodeBg: 'bg-[#19434A]',
        Visual: MarcosVisual,
    },
];

export default function WorkflowSection() {
    return (
        <section className="relative w-full py-10">
            <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
                <div className="text-center">
                    <h2 className="text-2xl font-bold tracking-tight text-[#19434A] sm:text-3xl">
                        Alur{' '}
                        <span className="font-semibold italic text-[#374C30]">
                            Sistem
                        </span>
                    </h2>
                </div>

                <div className="relative mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
                    {/* Garis alur horizontal penghubung (desktop) */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-5 right-[16%] left-[16%] hidden h-[2px] bg-[#ACC1BB]/75 md:block"
                    />

                    {STEPS.map((item) => {
                        const VisualComponent = item.Visual;

                        return (
                            <div
                                key={item.number}
                                className="relative flex flex-col items-center text-center"
                            >
                                <div
                                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold tracking-wider text-white ring-4 ring-white ${item.nodeBg}`}
                                >
                                    {item.number}
                                </div>

                                <div className="mt-6 w-full max-w-[260px]">
                                    <VisualComponent />
                                </div>

                                <h3 className="mt-5 text-lg font-bold tracking-tight text-[#19434A]">
                                    {item.title}
                                </h3>
                                {/* <p className="mt-1 text-sm text-[#3D524F]">
                                                    {item.short}
                                                </p> */}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
