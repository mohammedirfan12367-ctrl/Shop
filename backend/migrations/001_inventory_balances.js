import mongoose from "mongoose";
import stockItemsModel from "../models/stockItemsSchema.js";
import stockModel from "../models/stockSchema.js";
import usedStockModel from "../models/usedStockSchema.js";
import inventoryBalanceModel from "../models/inventoryBalanceSchema.js";

export async function migrate() {
    const catalog = await stockItemsModel.findOne();
    if (!catalog?.stock?.length) {
        return { migrated: 0, reason: "No stock catalog" };
    }

    const [purchases, used] = await Promise.all([
        stockModel.find({}).lean(),
        usedStockModel.findOne().lean(),
    ]);

    let migrated = 0;
    for (let index = 0; index < catalog.stock.length; index += 1) {
        const item = catalog.stock[index];
        const purchased = purchases.reduce((total, purchase) =>
            total + (Number(purchase.quantities?.[index]) || 0), 0);
        const consumed = Number(used?.quantities?.[index]) || 0;
        await inventoryBalanceModel.updateOne(
            { item },
            {
                $set: { item, availableQuantity: Math.max(0, purchased - consumed) },
                $setOnInsert: { version: 0 },
            },
            { upsert: true }
        );
        migrated += 1;
    }
    return { migrated };
}
