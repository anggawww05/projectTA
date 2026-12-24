import { useState } from "react";
import Sidebar from "../components/admin/sidebar";
import Header from "../components/admin/header";
import Footer from "../components/admin/footer";

export default function AdminLayout({ title = "Dashboard", children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-[#F9FBFA] text-[#19434A]">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <Header
                    title={title}
                    onOpenSidebar={() => setSidebarOpen(true)}
                />

                <main className="flex-1 p-6 lg:p-8">{children}</main>

                <Footer />
            </div>
        </div>
    );
}
