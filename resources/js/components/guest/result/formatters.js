export function formatRupiah(price) {
    if (price === null || price === undefined) {
        return "Harga tidak tersedia";
    }

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(price));
}
