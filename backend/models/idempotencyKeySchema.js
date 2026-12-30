import mongoose from "mongoose";

const idempotencyKeySchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true, maxlength: 128 },
    operation: { type: String, required: true },
    responseStatus: { type: Number, required: true },
    responseBody: { type: mongoose.Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true },
}, { timestamps: true });

idempotencyKeySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("idempotencyKey", idempotencyKeySchema);
