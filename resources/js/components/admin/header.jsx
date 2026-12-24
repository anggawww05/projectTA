import { Menu } from "lucide-react";

export default function Header({ title = "Admin", onOpenSidebar }) {
    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ACC1BB]/55 bg-white px-6 lg:px-8">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onOpenSidebar}
                    aria-label="Buka menu"
                    className="rounded-lg border border-[#ACC1BB]/70 p-2 text-[#19434A] lg:hidden"
                >
                    <Menu className="h-4 w-4" />
                </button>
                <h1 className="text-lg font-bold text-[#19434A]">{title}</h1>
            </div>
        </header>
    );
}
