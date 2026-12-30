import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import stockItemsModel from "../models/stockItemsSchema.js";
import stockModel from "../models/stockSchema.js";
import inventoryBalanceModel from "../models/inventoryBalanceSchema.js";
import inventoryMovementModel from "../models/inventoryMovementSchema.js";
import transactionModel from "../models/transactionSchema.js";
import idempotencyKeyModel from "../models/idempotencyKeySchema.js";
import usedStockModel from "../models/usedStockSchema.js";
import { recordStockPurchase, recordCustomerTransaction } from "../services/inventoryService.js";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { migrate } from "../migrations/001_inventory_balances.js";

const mongoUri = process.env.MONGODB_TEST_URI;
let memorySet;

test("MongoDB inventory transaction prevents oversell and replays idempotently", async () => {
    if (mongoUri) {
        await mongoose.connect(mongoUri);
    } else {
        memorySet = await MongoMemoryReplSet.create({
            replSet: { count: 1, name: "rs0", storageEngine: "wiredTiger" },
        });
        await mongoose.connect(memorySet.getUri("ShopTest"));
    }
    try {
        await Promise.all([
            stockItemsModel.deleteMany({}),
            stockModel.deleteMany({}),
            inventoryBalanceModel.deleteMany({}),
            inventoryMovementModel.deleteMany({}),
            transactionModel.deleteMany({}),
            idempotencyKeyModel.deleteMany({}),
            usedStockModel.deleteMany({}),
        ]);
        await stockItemsModel.create({ stock: ["Battery"] });

        await recordStockPurchase({
            prices: [100],
            quantities: [1],
            actorId: "integration-test",
            idempotencyKey: "purchase-1",
        });

        const first = await Promise.allSettled([
            recordCustomerTransaction({
                name: "A",
                phone: 123,
                service: "repair",
                usedItems: [{ item: "Battery", qty: 1 }],
                paymentType: "cash",
                amount: 100,
                actorId: "integration-test",
                idempotencyKey: "sale-1",
            }),
            recordCustomerTransaction({
                name: "B",
                phone: 456,
                service: "repair",
                usedItems: [{ item: "Battery", qty: 1 }],
                paymentType: "cash",
                amount: 100,
                actorId: "integration-test",
                idempotencyKey: "sale-2",
            }),
        ]);

        assert.equal(first.filter((result) => result.status === "fulfilled").length, 1);
        assert.equal(first.filter((result) => result.status === "rejected").length, 1);

        const replay = await recordCustomerTransaction({
            name: "A",
            phone: 123,
            service: "repair",
            usedItems: [{ item: "Battery", qty: 1 }],
            paymentType: "cash",
            amount: 100,
            actorId: "integration-test",
            idempotencyKey: "sale-1",
        });
        assert.equal(replay.replayed, true);
        assert.equal(await inventoryMovementModel.countDocuments({ type: "consumption" }), 1);
        assert.equal(await transactionModel.countDocuments({}), 1);

        const balance = await inventoryBalanceModel.findOne({ item: "Battery" }).lean();
        assert.equal(balance.availableQuantity, 0);

        await assert.rejects(
            recordCustomerTransaction({
                name: "C",
                phone: 789,
                service: "repair",
                usedItems: [{ item: "Battery", qty: 2 }],
                paymentType: "cash",
                amount: 200,
                actorId: "integration-test",
                idempotencyKey: "sale-insufficient",
            }),
            (error) => error.statusCode === 409
        );
        assert.equal(await transactionModel.countDocuments({}), 1);
        assert.equal(await inventoryMovementModel.countDocuments({ type: "consumption" }), 1);

        await stockItemsModel.updateOne({}, { stock: ["Battery", "Bulb"] });
        await recordStockPurchase({
            prices: [20, 10],
            quantities: [0, 1],
            actorId: "integration-test",
            idempotencyKey: "purchase-bulb",
        });
        await assert.rejects(
            recordCustomerTransaction({
                name: "Rollback",
                phone: 999,
                service: "repair",
                usedItems: [
                    { item: "Battery", qty: 1 },
                    { item: "Bulb", qty: 1 },
                ],
                paymentType: "cash",
                amount: 50,
                actorId: "integration-test",
                idempotencyKey: "sale-rollback",
            }),
            (error) => error.statusCode === 409
        );
        const bulbBalance = await inventoryBalanceModel.findOne({ item: "Bulb" }).lean();
        assert.equal(bulbBalance.availableQuantity, 1);
        assert.equal(await transactionModel.countDocuments({}), 1);

        await inventoryBalanceModel.updateOne(
            { item: "Battery" },
            { $set: { availableQuantity: 1 } }
        );
        await stockModel.deleteMany({});
        await usedStockModel.deleteMany({});
        await inventoryBalanceModel.deleteMany({});

        const freshMigration = await migrate();
        assert.equal(freshMigration.migrated, 2);
        const migratedFresh = await inventoryBalanceModel.findOne({ item: "Battery" }).lean();
        assert.equal(migratedFresh.availableQuantity, 0);

        await stockModel.create({ prices: [50, 10], quantities: [3, 2] });
        await usedStockModel.create({ quantities: [1, 0] });
        await inventoryBalanceModel.deleteMany({});
        const existingMigration = await migrate();
        assert.equal(existingMigration.migrated, 2);
        const migratedExisting = await inventoryBalanceModel.findOne({ item: "Battery" }).lean();
        assert.equal(migratedExisting.availableQuantity, 2);
        const migratedBulb = await inventoryBalanceModel.findOne({ item: "Bulb" }).lean();
        assert.equal(migratedBulb.availableQuantity, 2);
    } finally {
        await mongoose.disconnect();
        await memorySet?.stop();
    }
});
