import { Head, Link, useForm } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import AdminLayout from "../../layouts/adminlayout";

function formatPercent(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return "0";
    return Number.isInteger(num)
        ? String(num)
        : num.toFixed(2).replace(/\.?0+$/, "");
}

export default function EditCriteria({
    criteria = null,
    categories = [],
    otherWeightsByCategory = {},
}) {
    const { data, setData, post, processing, errors } = useForm({
        id: criteria?.id ?? "",
        category_id:
            criteria?.category_id !== null && criteria?.category_id !== undefined
                ? String(criteria.category_id)
                : "",
        name: criteria?.name ?? "",
        attribute: criteria?.attribute ?? "",
        type: criteria?.type ? String(criteria.type).toLowerCase() : "benefit",
        weight:
            criteria?.weight !== null && criteria?.weight !== undefined
                ? formatPercent(criteria.weight)
                : "",
    });

    const otherWeight = data.category_id
        ? Number(otherWeightsByCategory[data.category_id] ?? 0)
        : 0;
    const currentInputWeight =
        data.weight !== "" && !Number.isNaN(Number(data.weight))
            ? Number(data.weight)
            : 0;
    const projectedTotal = Number((otherWeight + currentInputWeight).toFixed(2));
    const projectedDiff = Number((100 - projectedTotal).toFixed(2));
    const isExactHundred = Math.abs(projectedDiff) < 0.01;

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/manage-criteria/edit", {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Edit Kriteria (MARCOS)">
            <Head title="Edit Kriteria — Admin" />

            <div className="flex flex-col gap-5 font-poppins">
                <div>
                    <Link
                        href="/manage-criteria"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Kembali</span>
                    </Link>
                </div>

                {!criteria ? (
                    <div className="max-w-2xl rounded-2xl border border-[#ACC1BB]/75 bg-white p-8 text-center">
                        <p className="text-base font-semibold text-[#19434A]">
                            Data kriteria tidak ditemukan.
                        </p>
                        <p className="mt-1 text-sm text-[#3D524F]">
                            Pilih kriteria dari halaman Kelola Kriteria untuk
                            mengubahnya.
                        </p>
                        <Link
                            href="/manage-criteria"
                            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                        >
                            Kembali ke Kelola Kriteria
                        </Link>
                    </div>
                ) : (
                    <section className="max-w-screen rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
                        <div className="border-b border-[#ACC1BB]/45 pb-4">
                            <h2 className="text-base font-bold text-[#19434A] sm:text-lg">
                                Form{" "}
                                <span className="font-semibold italic text-[#374C30]">
                                    Edit Kriteria
                                </span>
                            </h2>
                            <p className="mt-1 text-xs text-[#3D524F]">
                                Perbarui kategori, nama, atribut, tipe
                                (benefit/cost), atau persentase bobot kriteria #
                                {criteria.id}.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-5 flex flex-col gap-4"
                        >
                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="edit-criteria-category"
                                    className="text-xs font-semibold text-[#19434A]"
                                >
                                    Kategori Kebutuhan
                                </label>
                                <select
                                    id="edit-criteria-category"
                                    value={data.category_id}
                                    onChange={(e) =>
                                        setData("category_id", e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                >
                                    <option value="">Pilih kategori...</option>
                                    {categories.map((cat) => (
                                        <option
                                            key={cat.id}
                                            value={String(cat.id)}
                                        >
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && (
                                    <p className="text-xs text-rose-600">
                                        {errors.category_id}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-criteria-name"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Nama Kriteria
                                    </label>
                                    <input
                                        id="edit-criteria-name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        placeholder="Contoh: Price, Weight, Flight Time"
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-rose-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-criteria-attribute"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Atribut Kolom Drone
                                    </label>
                                    <input
                                        id="edit-criteria-attribute"
                                        type="text"
                                        value={data.attribute}
                                        onChange={(e) =>
                                            setData("attribute", e.target.value)
                                        }
                                        placeholder="Contoh: price, weight, flight_time"
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#19434A] placeholder:font-poppins placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                                    />
                                    {errors.attribute && (
                                        <p className="text-xs text-rose-600">
                                            {errors.attribute}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-criteria-type"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Tipe Kriteria
                                    </label>
                                    <select
                                        id="edit-criteria-type"
                                        value={data.type}
                                        onChange={(e) =>
                                            setData("type", e.target.value)
                                        }
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                    >
                                        <option value="benefit">
                                            Benefit (Semakin besar semakin baik)
                                        </option>
                                        <option value="cost">
                                            Cost (Semakin kecil semakin baik)
                                        </option>
                                    </select>
                                    {errors.type && (
                                        <p className="text-xs text-rose-600">
                                            {errors.type}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-criteria-weight"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Bobot Kriteria (%)
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="edit-criteria-weight"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={data.weight}
                                            onChange={(e) =>
                                                setData("weight", e.target.value)
                                            }
                                            placeholder="Contoh: 15"
                                            className="w-full rounded-xl border border-[#ACC1BB] bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                                        />
                                        <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#3D524F]">
                                            %
                                        </span>
                                    </div>
                                    {errors.weight && (
                                        <p className="text-xs text-rose-600">
                                            {errors.weight}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {data.category_id && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ACC1BB]/60 bg-[#F6F9F8] px-4 py-3 text-xs text-[#3D524F]">
                                    <span>
                                        Estimasi Total Bobot Kategori:{" "}
                                        <span className="font-semibold text-[#19434A]">
                                            {formatPercent(projectedTotal)}%
                                        </span>{" "}
                                        <span className="text-[11px] text-[#3D524F]/80">
                                            (kriteria lain:{" "}
                                            {formatPercent(otherWeight)}%)
                                        </span>
                                    </span>
                                    {isExactHundred ? (
                                        <span className="text-[11px] font-semibold text-emerald-700">
                                            Tepat 100%
                                        </span>
                                    ) : projectedDiff > 0 ? (
                                        <span className="text-[11px] font-medium text-amber-700">
                                            Kurang {formatPercent(projectedDiff)}%
                                            dari 100%
                                        </span>
                                    ) : (
                                        <span className="text-[11px] font-medium text-rose-700">
                                            Kelebihan{" "}
                                            {formatPercent(
                                                Math.abs(projectedDiff)
                                            )}
                                            % dari 100%
                                        </span>
                                    )}
                                </div>
                            )}

                            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[#ACC1BB]/45 pt-4">
                                <Link
                                    href="/manage-criteria"
                                    className="rounded-xl border border-[#ACC1BB] bg-white px-4 py-2 text-xs font-semibold text-[#19434A] transition-colors hover:border-[#1B424C] hover:bg-[#F3F7F5]"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="cursor-pointer rounded-xl bg-[#1B424C] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}
