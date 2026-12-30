export const isNonNegativeNumber = (value) =>
    typeof value === "number" && Number.isFinite(value) && value >= 0;

export const normalizeUsedItems = (usedItems) => {
    if (!Array.isArray(usedItems)) {
        return null;
    }

    const normalized = new Map();
    for (const entry of usedItems) {
        if (!entry || typeof entry.item !== "string" ||
            !Number.isInteger(entry.qty) || entry.qty < 1) {
            return null;
        }

        const item = entry.item.trim();
        if (!item) {
            return null;
        }
        normalized.set(item, (normalized.get(item) || 0) + entry.qty);
    }

    return [...normalized].map(([item, qty]) => ({ item, qty }));
};
