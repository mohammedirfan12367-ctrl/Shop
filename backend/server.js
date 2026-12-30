import app from "./app.js";
import connectDB from "./database/db.js";

const port = Number(process.env.PORT || 3000);

const start = async () => {
    await connectDB();

    const server = app.listen(port, () => {
        console.log(`Server is running on PORT ${port}`);
    });
    server.requestTimeout = Number(process.env.REQUEST_TIMEOUT_MS || 30000);
    server.keepAliveTimeout = Number(process.env.KEEP_ALIVE_TIMEOUT_MS || 65000);
    server.headersTimeout = Number(process.env.HEADERS_TIMEOUT_MS || 70000);

    const shutdown = async (signal) => {
        console.log(`Received ${signal}; shutting down gracefully`);
        server.close(async () => {
            await import("mongoose").then(({ default: mongoose }) => mongoose.disconnect());
            process.exit(0);
        });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
};

start().catch((error) => {
    console.error("Application startup failed", error);
    process.exit(1);
});