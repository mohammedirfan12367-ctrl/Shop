const DAY_MS = 24 * 60 * 60 * 1000;

export const forecastReorderInsights = ({
    stockItems,
    purchases,
    transactions,
    usedQuantities,
    horizonDays = 30,
    now = new Date(),
}) => {
    const horizonStart = new Date(now.getTime() - horizonDays * DAY_MS);
    const purchased = purchases.reduce((totals, purchase) => {
        (purchase.quantities || []).forEach((quantity, index) => {
            totals[index] = (totals[index] || 0) + (Number(quantity) || 0);
        });
        return totals;
    }, []);

    const demand = Array(stockItems.length).fill(0);
    const recentTransactionCount = Array(stockItems.length).fill(0);

    transactions.forEach((transaction) => {
        const transactionDate = new Date(transaction.createdAt);
        if (transactionDate < horizonStart || transactionDate > now) {
            return;
        }
        (transaction.usedItems || []).forEach(({ item, qty }) => {
            const index = stockItems.findIndex((stockItem) =>
                stockItem.toLowerCase().trim() === String(item).toLowerCase().trim()
            );
            if (index >= 0) {
                demand[index] += Number(qty) || 0;
                recentTransactionCount[index] += 1;
            }
        });
    });

    return stockItems.map((item, index) => {
        const available = Math.max(0, (purchased[index] || 0) - (usedQuantities[index] || 0));
        const dailyDemand = demand[index] / horizonDays;
        const projected30DayDemand = Math.ceil(dailyDemand * 30);
        const reorderQuantity = Math.max(0, projected30DayDemand - available);
        const confidence = recentTransactionCount[index] >= 10
            ? "high"
            : recentTransactionCount[index] >= 3
                ? "medium"
                : "low";

        return {
            item,
            available,
            recent30DayDemand: demand[index],
            projected30DayDemand,
            reorderQuantity,
            confidence,
            method: "30-day moving-average demand minus available inventory",
        };
    }).sort((left, right) => right.reorderQuantity - left.reorderQuantity);
};
