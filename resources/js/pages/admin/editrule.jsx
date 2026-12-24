import { Head, Link, useForm } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../layouts/adminlayout";

function formatAttributeLabel(attribute) {
    if (!attribute) return "";
    return attribute
        .split("_")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

export default function EditRule({
    rule = null,
    categories = [],
    criterias = [],
    booleanCriterias = [],
    operatorOptions = [],
    poinOptions = [],
}) {
    const initialType =
        rule?.boolean_criteria_id !== null &&
        rule?.boolean_criteria_id !== undefined
            ? "boolean"
            : "numeric";

    const [criteriaType, setCriteriaType] = useState(initialType);

    const { data, setData, post, processing, errors } = useForm({
        id: rule?.id ?? "",
        category_id:
            rule?.category_id !== null && rule?.category_id !== undefined
                ? String(rule.category_id)
                : "",
        criteria_id:
            rule?.criteria_id !== null && rule?.criteria_id !== undefined
                ? String(rule.criteria_id)
                : "",
        boolean_criteria_id:
            rule?.boolean_criteria_id !== null &&
            rule?.boolean_criteria_id !== undefined
                ? String(rule.boolean_criteria_id)
                : "",
        operator_option_id:
            rule?.operator_option_id !== null &&
            rule?.operator_option_id !== undefined
                ? String(rule.operator_option_id)
                : "",
        value:
            rule?.value !== null && rule?.value !== undefined
                ? String(rule.value)
                : "",
        poin_option_id:
            rule?.poin_option_id !== null && rule?.poin_option_id !== undefined
                ? String(rule.poin_option_id)
                : "",
    });

    const equalsOperator = operatorOptions.find((opt) => opt.value === "=");
    const availableOperators =
        criteriaType === "boolean" && equalsOperator
            ? [equalsOperator]
            : operatorOptions;

    const filteredCriterias = data.category_id
        ? criterias.filter(
              (item) =>
                  item.category_id === undefined ||
                  item.category_id === null ||
                  String(item.category_id) === String(data.category_id)
          )
        : criterias;

    const handleCriteriaTypeChange = (nextType) => {
        if (nextType === criteriaType) return;
        setCriteriaType(nextType);

        if (nextType === "boolean") {
            setData((prev) => ({
                ...prev,
                criteria_id: "",
                operator_option_id: equalsOperator
                    ? String(equalsOperator.id)
                    : prev.operator_option_id,
                value:
                    prev.value === "0" || prev.value === "1" ? prev.value : "",
            }));
        } else {
            setData((prev) => ({
                ...prev,
                boolean_criteria_id: "",
                value:
                    prev.value === "0" || prev.value === "1" ? "" : prev.value,
            }));
        }
    };

    const handleCategoryChange = (nextCategoryId) => {
        setData((prev) => ({
            ...prev,
            category_id: nextCategoryId,
            criteria_id: "",
        }));
    };

    const handleBooleanCriteriaChange = (nextId) => {
        setData((prev) => ({
            ...prev,
            boolean_criteria_id: nextId,
            criteria_id: "",
            operator_option_id:
                nextId && !prev.operator_option_id && equalsOperator
                    ? String(equalsOperator.id)
                    : prev.operator_option_id,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/manage-rule/edit", {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Edit Aturan (Rule-Based)">
            <Head title="Edit Aturan — Admin" />

            <div className="flex flex-col gap-5 font-poppins">
                <div>
                    <Link
                        href="/manage-rule"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Kembali</span>
                    </Link>
                </div>

                {!rule ? (
                    <div className="max-w-2xl rounded-2xl border border-[#ACC1BB]/75 bg-white p-8 text-center">
                        <p className="text-base font-semibold text-[#19434A]">
                            Data aturan tidak ditemukan.
                        </p>
                        <p className="mt-1 text-sm text-[#3D524F]">
                            Pilih aturan dari halaman Kelola Aturan untuk
                            mengubahnya.
                        </p>
                        <Link
                            href="/manage-rule"
                            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30]"
                        >
                            Kembali ke Kelola Aturan
                        </Link>
                    </div>
                ) : (
                    <section className="max-w-screen rounded-2xl border border-[#ACC1BB]/75 bg-white p-6">
                        <div className="border-b border-[#ACC1BB]/45 pb-4">
                            <h2 className="text-base font-bold text-[#19434A] sm:text-lg">
                                Form{" "}
                                <span className="font-semibold italic text-[#374C30]">
                                    Edit Aturan
                                </span>
                            </h2>
                            <p className="mt-1 text-xs text-[#3D524F]">
                                Perbarui kategori, kriteria, operator, nilai
                                pembanding, atau poin skor aturan #{rule.id}.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-5 flex flex-col gap-4"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-rule-category"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Kategori Kebutuhan
                                    </label>
                                    <select
                                        id="edit-rule-category"
                                        value={data.category_id}
                                        onChange={(e) =>
                                            handleCategoryChange(e.target.value)
                                        }
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                    >
                                        <option value="">
                                            Pilih kategori...
                                        </option>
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

                                <div className="flex flex-col gap-1.5">
                                    <span className="text-xs font-semibold text-[#19434A]">
                                        Jenis Kriteria
                                    </span>
                                    <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#ACC1BB] bg-[#F6F9F8] p-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCriteriaTypeChange(
                                                    "numeric"
                                                )
                                            }
                                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                                criteriaType === "numeric"
                                                    ? "bg-[#1B424C] text-white"
                                                    : "text-[#3D524F] hover:text-[#19434A]"
                                            }`}
                                        >
                                            Kriteria Numerik
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCriteriaTypeChange(
                                                    "boolean"
                                                )
                                            }
                                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                                criteriaType === "boolean"
                                                    ? "bg-[#1B424C] text-white"
                                                    : "text-[#3D524F] hover:text-[#19434A]"
                                            }`}
                                        >
                                            Kriteria Boolean
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {criteriaType === "numeric" ? (
                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="edit-rule-criteria"
                                            className="text-xs font-semibold text-[#19434A]"
                                        >
                                            Kriteria Numerik
                                        </label>
                                        <select
                                            id="edit-rule-criteria"
                                            value={data.criteria_id}
                                            onChange={(e) =>
                                                setData(
                                                    "criteria_id",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                        >
                                            <option value="">
                                                {filteredCriterias.length > 0
                                                    ? "Pilih kriteria numerik (opsional)..."
                                                    : "Belum ada data kriteria"}
                                            </option>
                                            {filteredCriterias.map((item) => (
                                                <option
                                                    key={item.id}
                                                    value={String(item.id)}
                                                >
                                                    {item.name}
                                                    {item.attribute
                                                        ? ` (${item.attribute})`
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.criteria_id && (
                                            <p className="text-xs text-rose-600">
                                                {errors.criteria_id}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="edit-rule-boolean-criteria"
                                            className="text-xs font-semibold text-[#19434A]"
                                        >
                                            Kriteria Boolean
                                        </label>
                                        <select
                                            id="edit-rule-boolean-criteria"
                                            value={data.boolean_criteria_id}
                                            onChange={(e) =>
                                                handleBooleanCriteriaChange(
                                                    e.target.value
                                                )
                                            }
                                            className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                        >
                                            <option value="">
                                                {booleanCriterias.length > 0
                                                    ? "Pilih kriteria boolean (opsional)..."
                                                    : "Belum ada data kriteria boolean"}
                                            </option>
                                            {booleanCriterias.map((item) => (
                                                <option
                                                    key={item.id}
                                                    value={String(item.id)}
                                                >
                                                    {formatAttributeLabel(
                                                        item.attribute
                                                    )}{" "}
                                                    ({item.attribute})
                                                </option>
                                            ))}
                                        </select>
                                        {errors.boolean_criteria_id && (
                                            <p className="text-xs text-rose-600">
                                                {errors.boolean_criteria_id}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-rule-operator"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Operator Kondisi
                                    </label>
                                    <select
                                        id="edit-rule-operator"
                                        value={data.operator_option_id}
                                        onChange={(e) =>
                                            setData(
                                                "operator_option_id",
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                    >
                                        <option value="">
                                            Pilih operator (opsional)...
                                        </option>
                                        {availableOperators.map((opt) => (
                                            <option
                                                key={opt.id}
                                                value={String(opt.id)}
                                            >
                                                {opt.label ?? opt.value}
                                            </option>
                                        ))}
                                    </select>
                                    {criteriaType === "boolean" && (
                                        <p className="text-[11px] text-[#3D524F]">
                                            Kriteria boolean otomatis
                                            menggunakan operator sama dengan
                                            (=).
                                        </p>
                                    )}
                                    {errors.operator_option_id && (
                                        <p className="text-xs text-rose-600">
                                            {errors.operator_option_id}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-rule-value"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Nilai Pembanding (Value)
                                    </label>
                                    {criteriaType === "boolean" ? (
                                        <select
                                            id="edit-rule-value"
                                            value={data.value}
                                            onChange={(e) =>
                                                setData("value", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                        >
                                            <option value="">
                                                Pilih nilai boolean
                                                (opsional)...
                                            </option>
                                            <option value="1">
                                                1 — Ya / Tersedia
                                            </option>
                                            <option value="0">
                                                0 — Tidak / Tidak Tersedia
                                            </option>
                                        </select>
                                    ) : (
                                        <input
                                            id="edit-rule-value"
                                            type="text"
                                            value={data.value}
                                            onChange={(e) =>
                                                setData("value", e.target.value)
                                            }
                                            placeholder="Opsional, mis. 250 atau 30"
                                            className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] placeholder:text-[#3D524F]/55 outline-none focus:border-[#1B424C]"
                                        />
                                    )}
                                    {errors.value && (
                                        <p className="text-xs text-rose-600">
                                            {errors.value}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-rule-poin"
                                        className="text-xs font-semibold text-[#19434A]"
                                    >
                                        Skor / Poin Aturan
                                    </label>
                                    <select
                                        id="edit-rule-poin"
                                        value={data.poin_option_id}
                                        onChange={(e) =>
                                            setData(
                                                "poin_option_id",
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-[#ACC1BB] bg-white px-3.5 py-2.5 text-sm text-[#19434A] outline-none focus:border-[#1B424C]"
                                    >
                                        <option value="">
                                            Pilih poin (opsional)...
                                        </option>
                                        {poinOptions.map((poin) => (
                                            <option
                                                key={poin.id}
                                                value={String(poin.id)}
                                            >
                                                {poin.value} poin
                                            </option>
                                        ))}
                                    </select>
                                    {errors.poin_option_id && (
                                        <p className="text-xs text-rose-600">
                                            {errors.poin_option_id}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[#ACC1BB]/45 pt-4">
                                <Link
                                    href="/manage-rule"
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
