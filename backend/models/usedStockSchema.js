import mongoose from 'mongoose';

const usedStockSchema = new mongoose.Schema({
    quantities: {
        type: Array,
    },
}, {
    timestamps: true,
});

const usedStockModel = mongoose.model('usedstock', usedStockSchema);

export default usedStockModel;
