import mongoose from "mongoose";

const inventoryMovementSchema = new mongoose.Schema({
    item: { type: String, required: true, trim: true, index: true },
    type: {
        type: String,
        enum: ["purchase", "consumption", "adjustment", "reversal"],
        required: true,
    },
    quantity: { type: Number, required: true },
    referenceType: { type: String, required: true },
    referenceId: { type: mongoose.Schema.Types.ObjectId, required: true },
    actorId: { type: String, required: true },
    reason: { type: String, trim: true, default: "" },
}, {
    timestamps: true,
});

inventoryMovementSchema.index({ createdAt: -1, item: 1 });

export default mongoose.model("inventoryMovement", inventoryMovementSchema);
