import mongoose from "mongoose";
import stockModel from "../models/stockSchema.js";
import stockItemsModel from "../models/stockItemsSchema.js";
import transactionModel from "../models/transactionSchema.js";
import usedStockModel from "../models/usedStockSchema.js";
import inventoryBalanceModel from "../models/inventoryBalanceSchema.js";
import inventoryMovementModel from "../models/inventoryMovementSchema.js";
import idempotencyKeyModel from "../models/idempotencyKeySchema.js";

const replayOrRecordIdempotency = async (key, operation, execute, session) => {
    if (!key) {
        return execute();
    }

    const existing = await idempotencyKeyModel.findOne({ key, operation }).session(session);
    if (existing) {
        return {
            replayed: true,
            status: existing.responseStatus,
            body: existing.responseBody,
        };
    }
    return execute();
};

const availableBalance = async (item, session) => {
    const balance = await inventoryBalanceModel.findOne({ item }).session(session);
    if (balance) {
        return balance;
    }

    const stockItemsDoc = await stockItemsModel.findOne().session(session);
    const index = stockItemsDoc?.stock?.findIndex((entry) =>
        entry.toLowerCase().trim() === item.toLowerCase().trim()
    ) ?? -1;
    if (index < 0) {
        return null;
    }

    const purchases = await stockModel.find({}).session(session);
    const purchased = purchases.reduce((total, purchase) =>
        total + (Number(purchase.quantities?.[index]) || 0), 0);
    const usedDoc = await usedStockModel.findOne().session(session);
    const used = Number(usedDoc?.quantities?.[index]) || 0;
    return inventoryBalanceModel.create([{
        item,
        availableQuantity: Math.max(0, purchased - used),
        version: 0,
    }], { session }).then(([created]) => created);
};

export const recordStockPurchase = async ({ prices, quantities, actorId, idempotencyKey }) => {
    const session = await mongoose.startSession();
    try {
        let result;
        await session.withTransaction(async () => {
            result = await replayOrRecordIdempotency(
                idempotencyKey,
                "stock-purchase",
                async () => {
                    const stockItemsDoc = await stockItemsModel.findOne().session(session);
                    const stockItems = stockItemsDoc?.stock || [];
                    if (stockItems.length !== quantities.length) {
                        const error = new Error("Stock catalog length does not match purchase quantities");
                        error.statusCode = 409;
                        throw error;
                    }

                    const [purchase] = await stockModel.create([{ prices, quantities }], { session });
                    const movements = [];
                    for (let index = 0; index < quantities.length; index += 1) {
                        const quantity = Number(quantities[index]);
                        if (quantity === 0) continue;
                        const item = stockItems[index];
                        await inventoryBalanceModel.updateOne(
                            { item },
                            {
                                $inc: { availableQuantity: quantity, version: 1 },
                                $setOnInsert: { item },
                            },
                            { upsert: true, session }
                        );
                        movements.push({
                            item,
                            type: "purchase",
                            quantity,
                            referenceType: "stockPurchase",
                            referenceId: purchase._id,
                            actorId,
                            reason: "Stock purchase",
                        });
                    }
                    await inventoryMovementModel.insertMany(movements, { session });

                    const body = {
                        success: true,
                        message: "Stock stored successfully!",
                        purchaseId: purchase._id,
                    };
                    if (idempotencyKey) {
                        await idempotencyKeyModel.create([{
                            key: idempotencyKey,
                            operation: "stock-purchase",
                            responseStatus: 200,
                            responseBody: body,
                            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                        }], { session });
                    }
                    result = { replayed: false, status: 200, body };
                },
                session
            );
        });
        return result;
    } finally {
        await session.endSession();
    }
};

export const recordCustomerTransaction = async ({
    name,
    phone,
    service,
    usedItems,
    paymentType,
    amount,
    actorId,
    idempotencyKey,
    createdAt,
}) => {
    const session = await mongoose.startSession();
    try {
        let result;
        await session.withTransaction(async () => {
            result = await replayOrRecordIdempotency(
                idempotencyKey,
                "customer-transaction",
                async () => {
                    const catalog = await stockItemsModel.findOne().session(session);
                    if (!catalog?.stock?.length) {
                        const error = new Error("Stock catalog has not been configured");
                        error.statusCode = 409;
                        throw error;
                    }

                    for (const { item, qty } of usedItems) {
                        const index = catalog.stock.findIndex((entry) =>
                            entry.toLowerCase().trim() === item.toLowerCase().trim()
                        );
                        if (index < 0) {
                            const error = new Error(`Invalid item: ${item}`);
                            error.statusCode = 400;
                            throw error;
                        }

                        const balance = await availableBalance(item, session);
                        if (!balance || balance.availableQuantity < qty) {
                            const error = new Error(
                                `Insufficient stock for "${item}". Requested: ${qty}, Available: ${balance?.availableQuantity || 0}`
                            );
                            error.statusCode = 409;
                            throw error;
                        }
                    }

                    const [transaction] = await transactionModel.create([{
                        name,
                        phone,
                        service,
                        usedItems,
                        paymentType,
                        amount,
                        ...(createdAt ? { createdAt } : {}),
                    }], { session });

                    const movements = [];
                    for (const { item, qty } of usedItems) {
                        const updated = await inventoryBalanceModel.findOneAndUpdate(
                            { item, availableQuantity: { $gte: qty } },
                            { $inc: { availableQuantity: -qty, version: 1 } },
                            { returnDocument: "after", session }
                        );
                        if (!updated) {
                            const error = new Error(`Stock changed concurrently for "${item}"`);
                            error.statusCode = 409;
                            throw error;
                        }
                        movements.push({
                            item,
                            type: "consumption",
                            quantity: -qty,
                            referenceType: "transaction",
                            referenceId: transaction._id,
                            actorId,
                            reason: createdAt ? "Backdated customer transaction" : "Customer transaction",
                        });
                    }
                    await inventoryMovementModel.insertMany(movements, { session });

                    await usedStockModel.updateOne(
                        {},
                        { $inc: Object.fromEntries(usedItems.map(({ item, qty }) => {
                            const index = catalog.stock.findIndex((entry) =>
                                entry.toLowerCase().trim() === item.toLowerCase().trim()
                            );
                            return [`quantities.${index}`, qty];
                        })) },
                        { upsert: true, session }
                    );

                    const body = {
                        success: true,
                        message: "Transaction recorded successfully",
                        transaction,
                    };
                    if (idempotencyKey) {
                        await idempotencyKeyModel.create([{
                            key: idempotencyKey,
                            operation: "customer-transaction",
                            responseStatus: 201,
                            responseBody: body,
                            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                        }], { session });
                    }
                    result = { replayed: false, status: 201, body };
                },
                session
            );
        });
        return result;
    } finally {
        await session.endSession();
    }
};
