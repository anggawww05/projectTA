import { Link, usePage } from "@inertiajs/react";
import { ArrowUpRight, Database, LayoutDashboard, X } from "lucide-react";

const MENU_ITEMS = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "Kelola Drone",
        href: "/manage-drone",
        icon: Database,
    },
    {
        label: "Kelola Kategori",
        href: "/manage-category",
        icon: Database,
    },
    {
        label: "Kelola Aturan (Rule-Based)",
        href: "/manage-rule",
        icon: Database,
    },
    {
        label: "Kelola Kriteria (MARCOS)",
        href: "/manage-criteria",
        icon: Database,
    },
];

export default function Sidebar({ isOpen, onClose }) {
    const { url } = usePage();
    const pathname = url.split("?")[0];

    const isActive = (href) =>
        pathname === href || pathname.startsWith(`${href}/`);

    return (
        <>
            {/* Overlay mobile */}
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/25 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-[#ACC1BB]/60 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Logo */}
                <div className="flex h-16 items-center justify-between gap-2 border-b border-[#ACC1BB]/50 px-5">
                    <Link href="/dashboard" className="flex flex-1 items-center justify-between">
                        <img
                            src="/images/logo-warna.png"
                            alt="Desrone"
                            className="h-6 w-auto object-contain"
                        />
                        <p className="text-xs font-semibold text-[#374C30]">
                            Admin
                        </p>
                    </Link>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup menu"
                        className="text-[#19434A] lg:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigasi */}
                <nav className="flex flex-1 flex-col gap-1 p-4">
                    {MENU_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${active
                                    ? "bg-[#1B424C] text-white"
                                    : "text-[#3D524F] hover:bg-[#F3F7F5] hover:text-[#19434A]"
                                    }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* <div className="border-t border-[#ACC1BB]/50 p-4">
                    <Link
                        href="/"
                        className="flex items-center justify-between rounded-xl border border-[#ACC1BB]/70 px-3.5 py-2 text-xs font-medium text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                    >
                        <span>Halaman Utama</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                </div> */}
            </aside>
        </>
    );
}
