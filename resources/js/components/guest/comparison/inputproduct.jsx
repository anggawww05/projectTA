import { router } from "@inertiajs/react";
import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";
import { formatRupiah } from "../result/formatters";

export default function InputProduct({
    droneOptions = [],
    categories = [],
    initialDrone1 = "",
    initialDrone2 = "",
    initialCategoryId = "",
}) {
    const [drone1, setDrone1] = useState(initialDrone1);
    const [drone2, setDrone2] = useState(initialDrone2);
    const [categoryId, setCategoryId] = useState(initialCategoryId);
    const [error, setError] = useState("");

    const handleCompare = (e) => {
        e.preventDefault();

        if (!drone1 || !drone2) {
            setError("Pilih 2 drone untuk dibandingkan.");
            return;
        }

        if (String(drone1) === String(drone2)) {
            setError("Pilih 2 drone yang berbeda.");
            return;
        }

        setError("");

        const params = {
            drone_1: Number(drone1),
            drone_2: Number(drone2),
        };

        if (categoryId) {
            params.category_id = Number(categoryId);
        }

        router.get("/komparasi", params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <section className="mt-8 rounded-2xl border border-[#ACC1BB]/75 p-5 sm:p-6">
            <form
                onSubmit={handleCompare}
                className="grid grid-cols-1 items-end gap-4 md:grid-cols-12"
            >
                <div className="flex flex-col gap-1.5 md:col-span-4">
                    <label
                        htmlFor="compare-drone-1"
                        className="text-lg font-semibold text-[#374C30]"
                    >
                        Drone 1
                    </label>
                    <select
                        id="compare-drone-1"
                        value={drone1}
                        onChange={(e) => {
                            setDrone1(e.target.value);
                            setError("");
                        }}
                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                    >
                        <option value="">Pilih drone pertama...</option>
                        {droneOptions.map((item) => (
                            <option
                                key={item.id}
                                value={String(item.id)}
                                disabled={String(item.id) === String(drone2)}
                            >
                                {item.name}
                                {/* {item.price !== null && item.price !== undefined
                                    ? ` — ${formatRupiah(item.price)}`
                                    : ""} */}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-4">
                    <label
                        htmlFor="compare-drone-2"
                        className="text-lg font-semibold text-[#374C30]"
                    >
                        Drone 2
                    </label>
                    <select
                        id="compare-drone-2"
                        value={drone2}
                        onChange={(e) => {
                            setDrone2(e.target.value);
                            setError("");
                        }}
                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                    >
                        <option value="">Pilih drone kedua...</option>
                        {droneOptions.map((item) => (
                            <option
                                key={item.id}
                                value={String(item.id)}
                                disabled={String(item.id) === String(drone1)}
                            >
                                {item.name}
                                {/* {item.price !== null && item.price !== undefined
                                    ? ` — ${formatRupiah(item.price)}`
                                    : ""} */}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label
                        htmlFor="compare-category"
                        className="text-lg font-semibold text-[#374C30]"
                    >
                        Kategori Insight
                    </label>
                    <select
                        id="compare-category"
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={String(cat.id)}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="md:col-span-2">
                    <button
                        type="submit"
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B424C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <ArrowLeftRight className="h-4 w-4" />
                        <span>Bandingkan</span>
                    </button>
                </div>
            </form>

            {error && (
                <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {error}
                </p>
            )}
        </section>
    );
}
