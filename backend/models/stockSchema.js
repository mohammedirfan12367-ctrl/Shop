import mongoose from 'mongoose';

const stockSchema = new mongoose.Schema({

    prices: {
        type: Array,
        required: true
    },
    quantities: {
        type: Array,
        required: true
    },
}, {
    timestamps: true,
});

stockSchema.index({ createdAt: -1 });
const stockModel = mongoose.model('stock', stockSchema);

export default stockModel;
