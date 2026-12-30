import crypto from "node:crypto";
import pinoHttp from "pino-http";
import { Histogram, Counter, Registry } from "prom-client";

export const metricsRegistry = new Registry();
export const httpRequestDuration = new Histogram({
    name: "shop_http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"],
    registers: [metricsRegistry],
});
export const httpRequests = new Counter({
    name: "shop_http_requests_total",
    help: "Total HTTP requests",
    labelNames: ["method", "route", "status_code"],
    registers: [metricsRegistry],
});

export const requestContext = pinoHttp({
    genReqId: (req) => req.headers["x-request-id"] || crypto.randomUUID(),
    customProps: (req) => ({ requestId: req.id }),
});

export const requestMetrics = (req, res, next) => {
    const start = process.hrtime.bigint();
    res.on("finish", () => {
        const duration = Number(process.hrtime.bigint() - start) / 1e9;
        const route = req.route?.path || req.path || "unmatched";
        httpRequestDuration.observe({ method: req.method, route, status_code: res.statusCode }, duration);
        httpRequests.inc({ method: req.method, route, status_code: res.statusCode });
    });
    next();
};
