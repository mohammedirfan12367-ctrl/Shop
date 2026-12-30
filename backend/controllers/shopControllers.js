import staffSalaryModel from '../models/staffSalarySchema.js';
import stockModel from '../models/stockSchema.js'
import transactionModel from '../models/transactionSchema.js'
import usedStockModel from '../models/usedStockSchema.js';
// import { stock as stockItems } from '../../frontend/src/pages/stock.js';
import futureOrderModel from '../models/futureOrderSchema.js';
import creditReportModel from '../models/creditReportSchema.js'
import stockItemsModel from '../models/stockItemsSchema.js';
import replacementModel from '../models/replacementSchema.js';
import { isNonNegativeNumber, normalizeUsedItems } from '../utils/validation.js';
import inventoryMovementModel from '../models/inventoryMovementSchema.js';
import { forecastReorderInsights } from '../utils/reorderForecast.js';
import { recordStockPurchase, recordCustomerTransaction } from '../services/inventoryService.js';

const reorderInsightCache = new Map();
const REORDER_CACHE_TTL_MS = Number(process.env.REORDER_CACHE_TTL_MS || 5 * 60 * 1000);


export const buyStock = async (req, res) => {
    try {
        const { prices, quantities } = req.body;

        if (!Array.isArray(prices) || !Array.isArray(quantities) ||
            prices.length !== quantities.length ||
            !prices.every(isNonNegativeNumber) ||
            !quantities.every((quantity) => Number.isInteger(quantity) && quantity >= 0)) {
            return res.status(400).json({
                success: false,
                message: "Prices and quantities must be arrays of valid non-negative numbers",
            });
        }

        const result = await recordStockPurchase({
            prices,
            quantities,
            actorId: req.user?.id || "unknown",
            idempotencyKey: req.get("Idempotency-Key"),
        });
        return res.status(result.status).json(result.body);
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Server error",
        });
    }
}

export const getStock = async (req, res) => {
    try {
        const stocksData = await stockModel.find({})
        return res.status(200).json({ success: true, stocksData })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error", error })
    }
}

export const makeTransaction = async (req, res) => {
    try {
        const { name, phone, service, usedItems, paymentType, amount } = req.body;

        if (!name || !service || !paymentType || amount === undefined || amount === null) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        if (!isNonNegativeNumber(Number(amount))) {
            return res.status(400).json({ success: false, message: "Amount must be a non-negative number" });
        }
        const normalizedUsedItems = normalizeUsedItems(usedItems);
        if (!normalizedUsedItems) {
            return res.status(400).json({ success: false, message: "Used items must contain valid item names and positive integer quantities" });
        }
        const result = await recordCustomerTransaction({
            name,
            phone,
            service,
            usedItems: normalizedUsedItems,
            paymentType,
            amount: Number(amount),
            actorId: req.user?.id || "unknown",
            idempotencyKey: req.get("Idempotency-Key"),
        });
        return res.status(result.status).json(result.body);
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Server Error",
        });
    }
};


export const getTransactions = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page || "1", 10));
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit || "50", 10)));
        const filter = {};
        if (req.query.paymentType) {
            filter.paymentType = req.query.paymentType;
        }
        if (req.query.from || req.query.to) {
            filter.createdAt = {};
            if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
            if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
        }
        const [transactions, total] = await Promise.all([
            transactionModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            transactionModel.countDocuments(filter),
        ]);
        return res.status(200).json({
            success: true,
            transactions,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
}

export const getUsedStockQuantity = async (req, res) => {
    try {
        const usedStockData = await usedStockModel.findOne().lean();
        if (usedStockData) {
            return res.status(200).json({ success: true, usedStockQuantity: usedStockData.quantities });
        } else {
            return res.status(404).json({ success: true, message: 'No used stock data found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const postStaffSalaries = async (req, res) => {
    try {
        const { salaries } = req.body;
        await staffSalaryModel.create({ salaries })
        return res.status(200).json({ success: true })
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" })
    }
}

export const getDailyReport = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);

        tomorrow.setDate(today.getDate() + 1);

        const todayStockPurchased = await stockModel.find({
            createdAt: { $gte: today, $lt: tomorrow }
        });

        const todayTransactions = await transactionModel.find({
            createdAt: { $gte: today, $lt: tomorrow }
        });

        const todayStaffSalaries = await staffSalaryModel.find({
            createdAt: { $gte: today, $lt: tomorrow }
        });

        res.status(200).json({ success: true, stockPurchased: todayStockPurchased, transactions: todayTransactions, staffSalaries: todayStaffSalaries });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

export const pickReport = async (req, res) => {
    try {
        const { date } = req.body; // Expected format: 'YYYY-MM-DD'
        if (!date) {
            return res.status(400).json({ success: false, message: "Date is required" });
        }

        const selectedDate = new Date(date);
        const nextDay = new Date(selectedDate);
        nextDay.setDate(selectedDate.getDate() + 1);

        const stockPurchased = await stockModel.find({
            createdAt: { $gte: selectedDate, $lt: nextDay }
        });

        const transactions = await transactionModel.find({
            createdAt: { $gte: selectedDate, $lt: nextDay }
        });

        const staffSalaries = await staffSalaryModel.find({
            createdAt: { $gte: selectedDate, $lt: nextDay }
        });

        res.status(200).json({
            success: true,
            stockPurchased,
            transactions,
            staffSalaries
        });

    } catch (error) {
        console.error("Error in pickReport:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const futureOrder = async (req, res) => {
    try {
        const { prices, quantities, scheduledDate } = req.body;
        if (!Array.isArray(prices) || !Array.isArray(quantities) ||
            prices.length !== quantities.length ||
            !prices.every(isNonNegativeNumber) ||
            !quantities.every((quantity) => Number.isInteger(quantity) && quantity >= 0)) {
            return res.status(400).json({ success: false, message: "Invalid future order prices or quantities" });
        }
        if (!scheduledDate || Number.isNaN(new Date(scheduledDate).getTime())) {
            return res.status(400).json({ success: false, message: "scheduledDate is required" });
        }

        await futureOrderModel.create({ prices, quantities, scheduledDate });

        return res.status(200).json({
            success: true,
            message: "Future order stored successfully!",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error,
        });
    }
};

export const getFutureOrders = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page || "1", 10));
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit || "50", 10)));
        const [futureStocksData, total] = await Promise.all([
            futureOrderModel.find({}).sort({ scheduledDate: 1 }).skip((page - 1) * limit).limit(limit).lean(),
            futureOrderModel.countDocuments({}),
        ]);
        return res.status(200).json({
            success: true,
            futureStocksData,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error", error })
    }
}

export const reportCredit = async (req, res) => {
    try {
        const { name, phone, service, takenOn, paymentOn, amount } = req.body;
        if (!name || !service || amount === undefined || amount === null ||
            Number.isNaN(new Date(takenOn).getTime()) || Number.isNaN(new Date(paymentOn).getTime()) ||
            !isNonNegativeNumber(Number(amount))) {
            return res.status(400).json({ success: false, message: "Invalid credit report" });
        }
        await creditReportModel.create({ name, phone, service, takenOn, paymentOn, amount });
        return res.status(200).json({ success: true })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const getCreditReports = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page || "1", 10));
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit || "50", 10)));
        const [creditReports, total] = await Promise.all([
            creditReportModel.find({}).sort({ takenOn: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            creditReportModel.countDocuments({}),
        ]);
        return res.status(200).json({
            success: true,
            creditReports,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const updateReport = async (req, res) => {
    try {
        const { reportId, updatedAmount } = req.body;
        if (!reportId || !isNonNegativeNumber(Number(updatedAmount))) {
            return res.status(400).json({ success: false, message: "Valid reportId and updatedAmount are required" });
        }
        const updatedReport = await creditReportModel.findByIdAndUpdate(
            reportId,
            { amount: Number(updatedAmount) },
            { new: true, runValidators: true }
        )
        if (updatedReport) {
            return res.status(200).json({ success: true })
        } else {
            return res.status(404).json({ success: false, message: "Report not found" })
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const deleteReport = async (req, res) => {
    try {
        const { reportId } = req.body;
        if (!reportId) {
            return res.status(400).json({ success: false, message: "reportId is required" });
        }
        const deletedReport = await creditReportModel.findByIdAndDelete(reportId);
        if (!deletedReport) {
            return res.status(404).json({ success: false, message: "Report not found" });
        }
        return res.status(200).json({ success: true, message: "Report deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const addStockItems = async (req, res) => {
    try {
        const { stockItems } = req.body;
        if (!Array.isArray(stockItems)) {
            return res.status(400).json({ success: false, message: "stockItems must be an array" });
        }

        const normalizedItems = [...new Set(stockItems
            .filter((item) => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean))];
        if (normalizedItems.length === 0) {
            return res.status(400).json({ success: false, message: "At least one valid stock item is required" });
        }

        let existingDoc = await stockItemsModel.findOne();

        if (!existingDoc) {
            await stockItemsModel.create({ stock: normalizedItems });
        } else {
            const existingItems = Array.isArray(existingDoc.stock) ? existingDoc.stock : [];
            const existingNormalized = new Set(existingItems.map((item) => item.trim()));
            const updatedStock = [...existingItems];
            for (const item of normalizedItems) {
                if (!existingNormalized.has(item)) {
                    updatedStock.push(item);
                }
            }
            await stockItemsModel.findOneAndUpdate({}, { stock: updatedStock });
        }

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error in addStockItems:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getStockItems = async (req, res) => {
    try {
        const stockItemsDoc = await stockItemsModel.findOne()
        const stockItems = stockItemsDoc?.stock;
        if (Array.isArray(stockItems)) {
            return res.status(200).json({ success: true, stockItems })
        } else {
            return res.status(404).json({
                success: false, message: "Stock items not found"
            })
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

export const makePickDateTransaction = async (req, res) => {
    try {
        const { date, name, phone, service, usedItems, paymentType, amount } = req.body;

        if (!name || !service || !paymentType || amount === undefined || amount === null ||
            Number.isNaN(new Date(date).getTime()) || !isNonNegativeNumber(Number(amount))) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        const normalizedUsedItems = normalizeUsedItems(usedItems);
        if (!normalizedUsedItems) {
            return res.status(400).json({ success: false, message: "Used items must contain valid item names and positive integer quantities" });
        }
        const result = await recordCustomerTransaction({
            name,
            phone,
            service,
            usedItems: normalizedUsedItems,
            paymentType,
            amount: Number(amount),
            createdAt: new Date(date),
            actorId: req.user?.id || "unknown",
            idempotencyKey: req.get("Idempotency-Key"),
        });
        return res.status(result.status).json(result.body);
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Server Error",
        });
    }
}

export const saveReplacementData = async (req, res) => {
    try {
        const { item, reason, date, replacementId } = req.body;
        const replacementData = await replacementModel.create({ item, reason, date, replacementId });
        if (replacementData) {
            return res.status(200).json({ success: true })
        } else {
            return res.status(400).json({ success: false })
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const getReplacements = async (req, res) => {
    try {
        const replacements = await replacementModel.find({})
        if (replacements) {
            return res.status(200).json({ success: true, replacements })
        } else {
            return res.status(404).json({ success: false, message: "Replacement data not found" })
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const deleteReplacement = async (req, res) => {
    try {
        const { replacementId } = req.body;
        await replacementModel.findByIdAndDelete(replacementId)
        return res.status(200).json({ success: true })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const getReorderInsights = async (req, res) => {
    try {
        const cached = reorderInsightCache.get("default");
        if (cached && cached.expiresAt > Date.now()) {
            return res.status(200).json({ success: true, insights: cached.value, cached: true });
        }
        const [stockItemsDoc, stockPurchases, transactions] = await Promise.all([
            stockItemsModel.findOne().lean(),
            stockModel.find({}).lean(),
            transactionModel.find({}).lean(),
        ]);

        if (!stockItemsDoc?.stock) {
            return res.status(404).json({ success: false, message: "Stock items not found" });
        }

        const usedStock = await usedStockModel.findOne().lean();
        const insights = forecastReorderInsights({
            stockItems: stockItemsDoc.stock,
            purchases: stockPurchases,
            transactions,
            usedQuantities: usedStock?.quantities || [],
        });
        reorderInsightCache.set("default", {
            expiresAt: Date.now() + REORDER_CACHE_TTL_MS,
            value: insights,
        });
        return res.status(200).json({ success: true, insights, cached: false });
    } catch (error) {
        console.error("Reorder insight generation failed", error);
        return res.status(500).json({ success: false, message: "Could not generate reorder insights" });
    }
};