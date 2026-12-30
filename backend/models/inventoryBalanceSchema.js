import mongoose from "mongoose";

const inventoryBalanceSchema = new mongoose.Schema({
    item: { type: String, required: true, trim: true, unique: true },
    availableQuantity: { type: Number, required: true, min: 0, default: 0 },
    version: { type: Number, required: true, default: 0 },
}, { timestamps: true });

export default mongoose.model("inventoryBalance", inventoryBalanceSchema);
