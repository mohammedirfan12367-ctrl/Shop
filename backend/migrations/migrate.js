import dotenv from "dotenv";
import mongoose from "mongoose";
import { migrate } from "./001_inventory_balances.js";

dotenv.config({ path: "./config/config.env" });

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required");

await mongoose.connect(uri);
try {
    const result = await migrate();
    console.log(JSON.stringify({ success: true, migration: "001_inventory_balances", result }));
} finally {
    await mongoose.disconnect();
}
