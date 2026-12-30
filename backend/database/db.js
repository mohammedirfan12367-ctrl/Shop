import mongoose from "mongoose";

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is required");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: Number(process.env.MONGODB_TIMEOUT_MS || 5000),
        maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE || 20),
        minPoolSize: Number(process.env.MONGODB_MIN_POOL_SIZE || 2),
        socketTimeoutMS: Number(process.env.MONGODB_SOCKET_TIMEOUT_MS || 45000),
    });
}

export default connectDB