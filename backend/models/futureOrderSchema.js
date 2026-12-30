import mongoose from 'mongoose';

const futureOrderSchema = new mongoose.Schema({

    prices: {
        type: Array,
        required: true
    },
    quantities: {
        type: Array,
        required: true
    },
    scheduledDate: {
        type: Date,
    }
}, {
    timestamps: true,
});

futureOrderSchema.index({ scheduledDate: 1 });
const futureOrderModel = mongoose.model('futureOrder', futureOrderSchema);

export default futureOrderModel;
