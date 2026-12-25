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

function formatVideoThreshold(rawVal) {
    const cleaned = String(rawVal ?? "").trim();
    const lower = cleaned.toLowerCase();

    if (lower.includes("8k")) return "8K";
    if (lower.includes("4k60") || lower.includes("4k 60")) return "4K 60fps";
    if (lower.includes("4k")) return "4K";

    const num = Number(cleaned.replace(",", "."));
    if (!Number.isNaN(num) && num > 0) {
        if (num >= 4300) return "8K";
        if (num >= 2500) return "4K 60fps";
        if (num >= 2100) return "4K 30fps";
        if (num >= 1000) return "Full HD 1080p";
    }

    return cleaned;
}

export function formatFriendlyRuleLabel(rawLabel) {
    if (!rawLabel || typeof rawLabel !== "string") return rawLabel ?? "-";

    const match = rawLabel.trim().match(/^(.+?)\s*(<=|>=|!=|=|<|>)\s*(.+)$/);
    if (!match) return rawLabel;

    const [, rawName, op, rawVal] = match;
    const nameKey = rawName.trim().toLowerCase();
    const val = rawVal.trim();
    const valLower = val.toLowerCase();

    // Aturan Boolean ("... = Ya" / "... = Tidak")
    if (op === "=" && (valLower === "ya" || valLower === "tidak")) {
        const isYes = valLower === "ya";
        const booleanMap = {
            "propeller guard": isYes
                ? "Dilengkapi Propeller Guard"
                : "Tanpa Propeller Guard",
            "goggle support": isYes
                ? "Mendukung Goggle FPV"
                : "Tanpa dukungan Goggle FPV",
            "manual mode": isYes
                ? "Mendukung Manual Mode"
                : "Tanpa Manual Mode",
            "log profile": isYes
                ? "Mendukung Log Profile"
                : "Tanpa Log Profile",
            "active track": isYes
                ? "Mendukung Active Track"
                : "Tanpa Active Track",
            "gesture control": isYes
                ? "Mendukung Gesture Control"
                : "Tanpa Gesture Control",
            "quick shot": isYes ? "Mendukung Quick Shot" : "Tanpa Quick Shot",
            hyperlapse: isYes ? "Mendukung Hyperlapse" : "Tanpa Hyperlapse",
            "low light": isYes ? "Mendukung Low Light" : "Tanpa Low Light",
        };

        return (
            booleanMap[nameKey] ??
            (isYes ? `Mendukung ${rawName.trim()}` : `Tanpa ${rawName.trim()}`)
        );
    }

    const opTextMap = {
        "<=": "maksimal",
        ">=": "minimal",
        "<": "kurang dari",
        ">": "lebih dari",
        "=": "sebesar",
        "!=": "selain",
    };
    const opText = opTextMap[op] ?? op;

    if (nameKey === "price" || nameKey === "harga") {
        const num = Number(val.replace(",", "."));
        const formatted = !Number.isNaN(num) ? formatRupiah(num) : val;
        return `Harga ${opText} ${formatted}`;
    }
    if (nameKey === "weight" || nameKey === "berat") {
        const withUnit = /gram|gr|g$/i.test(val) ? val : `${val} gram`;
        return `Berat ${opText} ${withUnit}`;
    }
    if (nameKey === "flight time" || nameKey === "durasi terbang") {
        const withUnit = /menit|min$/i.test(val) ? val : `${val} menit`;
        return `Durasi terbang ${opText} ${withUnit}`;
    }
    if (nameKey.includes("wind")) {
        const withUnit = /m\/s/i.test(val) ? val : `${val} m/s`;
        return `Ketahanan angin ${opText} ${withUnit}`;
    }
    if (nameKey === "max speed" || nameKey.includes("kecepatan")) {
        const withUnit = /m\/s|km\/h/i.test(val) ? val : `${val} m/s`;
        return `Kecepatan ${opText} ${withUnit}`;
    }
    if (nameKey === "sensor size" || nameKey.includes("sensor")) {
        const isNamed = /mft|aps|super|full|inci|inch|"/i.test(val);
        return `Ukuran sensor ${opText} ${isNamed ? val : `${val} inci`}`;
    }
    if (nameKey === "photo resolution" || nameKey.includes("foto")) {
        const withUnit = /mp$/i.test(val) ? val : `${val} MP`;
        return `Resolusi foto ${opText} ${withUnit}`;
    }
    if (nameKey === "video resolution" || nameKey.includes("video")) {
        return `Resolusi video ${opText} ${formatVideoThreshold(val)}`;
    }
    if (nameKey === "battery count" || nameKey.includes("baterai")) {
        const withUnit = /unit|baterai/i.test(val) ? val : `${val} unit`;
        return `Jumlah baterai ${opText} ${withUnit}`;
    }
    if (nameKey === "release year" || nameKey.includes("rilis")) {
        return `Tahun rilis ${opText} ${val}`;
    }
    if (nameKey === "volume dimension" || nameKey.includes("volume")) {
        return `Volume dimensi ${opText} ${val}`;
    }

    return `${rawName.trim()} ${opText} ${val}`;
}
