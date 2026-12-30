import test from "node:test";
import assert from "node:assert/strict";
import { forecastReorderInsights } from "../utils/reorderForecast.js";

test("reorder forecast calculates demand and reorder quantity", () => {
    const now = new Date("2026-12-30T00:00:00Z");
    const recent = new Date("2026-12-29T00:00:00Z");
    const insights = forecastReorderInsights({
        now,
        stockItems: ["Battery", "Bulb"],
        purchases: [{ quantities: [10, 20] }],
        usedQuantities: [8, 5],
        transactions: [
            { createdAt: recent, usedItems: [{ item: "Battery", qty: 3 }] },
            { createdAt: recent, usedItems: [{ item: "Battery", qty: 2 }] },
        ],
    });

    const battery = insights.find((insight) => insight.item === "Battery");
    assert.equal(battery.available, 2);
    assert.equal(battery.recent30DayDemand, 5);
    assert.equal(battery.projected30DayDemand, 5);
    assert.equal(battery.reorderQuantity, 3);
    assert.equal(battery.confidence, "low");
});

test("reorder forecast never recommends a negative quantity", () => {
    const insights = forecastReorderInsights({
        stockItems: ["Battery"],
        purchases: [{ quantities: [50] }],
        usedQuantities: [10],
        transactions: [],
    });

    assert.equal(insights[0].reorderQuantity, 0);
    assert.equal(insights[0].confidence, "low");
});
