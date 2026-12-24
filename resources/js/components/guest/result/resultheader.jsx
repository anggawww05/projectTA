export default function ResultHeader() {
    return (
        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                <h1 className="text-4xl font-bold text-[#19434A]">
                    Hasil Rekomendasi{" "}
                    <span className="italic text-[#374C30]">Drone</span>
                </h1>

                <p className="mt-3 text-[#3D524F]">
                    Daftar peringkat drone berdasarkan kesesuaian kategori dan skor preferensi MARCOS.
                </p>
            </div>
        </div>
    );
}
