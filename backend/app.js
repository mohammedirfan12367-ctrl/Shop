import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { metricsRegistry, requestContext, requestMetrics } from './middlewares/requestContext.js';
import authRouter from './routers/authRouter.js'
import shopRouter from './routers/shopRouter.js'

dotenv.config({ path: "./config/config.env" });

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(requestContext);
app.use(requestMetrics);
app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
});
app.use((req, res, next) => {
    if (req.id) {
        res.setHeader("X-Request-ID", req.id);
    }
    next();
});
app.use(rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
    limit: Number(process.env.RATE_LIMIT_MAX || 300),
    standardHeaders: "draft-7",
    legacyHeaders: false,
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: process.env.REQUEST_BODY_LIMIT || "1mb" }));
app.use(cookieParser());
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const allowed = (process.env.FRONTEND_URL || "").split(",").map((value) => value.trim()).filter(Boolean);
        callback(allowed.includes(origin) ? null : new Error("Origin not allowed"), allowed.includes(origin));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
}));

app.use("/", shopRouter)
app.use("/auth", authRouter)

app.get("/health/live", (_req, res) => {
    res.status(200).json({ success: true, status: "live" });
});

app.get("/health/ready", (_req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res.status(ready ? 200 : 503).json({
        success: ready,
        status: ready ? "ready" : "not-ready",
    });

    app.get("/metrics", async (_req, res) => {
        res.setHeader("Content-Type", metricsRegistry.contentType);
        res.status(200).send(await metricsRegistry.metrics());
    });

    app.use((_req, res) => {
        res.status(404).json({ success: false, message: "Route not found" });
    });

    app.use((error, req, res, _next) => {
        req.log?.error({ err: error }, "Unhandled application error");
        const status = error.statusCode || error.status || 500;
        res.status(status).json({
            success: false,
            message: status === 500 ? "Server error" : error.message,
        });
    });
});

export default app;