import mongoose from 'mongoose';
// import {stock} from '../../frontend/src/pages/stock.js'

const itemSchema = new mongoose.Schema({
    item: {
        type: String,
        required: true,
        // enum: stock
    },
    qty: {
        type: Number,
        required: true,
        min: 1
    }
}, { _id: false });

const transactionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: Number,
        required: true,
    },
    service: {
        type: String,
        required: true,
        trim: true
    },
    usedItems: {
        type: [itemSchema],
        default: []
    },
    paymentType: {
        type: String,
        enum: ['upi', 'cash', 'credit'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    }
}, {
    timestamps: true
});

transactionSchema.index({ createdAt: -1 });
const transactionModel = mongoose.model('transaction', transactionSchema);

export default transactionModel;
