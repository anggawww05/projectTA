import { useForm, usePage } from "@inertiajs/react";
import { Upload } from "lucide-react";
import { useRef } from "react";

export default function ImportData({ totalCount = 0 }) {
    const fileInputRef = useRef(null);
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        file: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.file || processing) return;

        if (totalCount > 0) {
            const confirmed = window.confirm(
                `Upload CSV baru akan langsung mengganti seluruh ${totalCount} data drone yang ada di database. Lanjutkan?`
            );
            if (!confirmed) return;
        }

        post("/manage-drone/import", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset("file");
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
            },
        });
    };

    return (
        <div className="rounded-xl border border-[#ACC1BB]/70 bg-white p-4 sm:p-5">
            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                    <label
                        htmlFor="drone-csv-input"
                        className="shrink-0 text-sm font-semibold text-[#19434A]"
                    >
                        Import Excel
                    </label>
                    <input
                        ref={fileInputRef}
                        id="drone-csv-input"
                        type="file"
                        accept=".xlsx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,application/vnd.ms-excel"
                        onChange={(e) =>
                            setData("file", e.target.files?.[0] ?? null)
                        }
                        className="block w-full text-xs text-[#3D524F] file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-[#ACC1BB] file:bg-[#F3F7F5] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#19434A] hover:file:bg-[#E7F0EC]"
                    />
                </div>

                <button
                    type="submit"
                    disabled={processing || !data.file}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B424C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#374C30] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                        {processing ? "Mengimpor..." : "Upload & Ganti Dataset"}
                    </span>
                </button>
            </form>

            {/* <p className="mt-2.5 text-[11px] text-[#3D524F]/85">
                Mendukung file Excel{" "}
                <span className="font-semibold text-[#19434A]">.xlsx</span>{" "}
                (termasuk sheet{" "}
                <span className="font-mono font-semibold text-[#19434A]">
                    drone_images
                </span>
                ) dan <span className="font-semibold text-[#19434A]">.csv</span>.
                Mengunggah file baru akan langsung mengganti seluruh data di
                database.
            </p> */}

            {errors.file && (
                <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {errors.file}
                </p>
            )}

            {flash?.success && (
                <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                    {flash.success}
                </p>
            )}
        </div>
    );
}
