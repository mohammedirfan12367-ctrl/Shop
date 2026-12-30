import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

let memorySet;
let server;
let baseUrl;

test.before(async () => {
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET = "integration-test-secret";
    process.env.ADMIN_LOGIN_ID = "test-admin";
    process.env.ADMIN_PASSWORD = "test-password";
    process.env.FRONTEND_URL = "http://localhost:5173";
    process.env.RATE_LIMIT_MAX = "300";

    memorySet = await MongoMemoryReplSet.create({
        replSet: { count: 1, name: "rs0", storageEngine: "wiredTiger" },
    });
    await mongoose.connect(memorySet.getUri("ApiTest"));
    const { default: app } = await import("../app.js");
    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    await new Promise((resolve) => server?.close(resolve));
    await mongoose.disconnect();
    await memorySet?.stop();
});

test("liveness, readiness, metrics, and request IDs are available", async () => {
    const live = await fetch(`${baseUrl}/health/live`);
    assert.equal(live.status, 200);
    assert.equal((await live.json()).status, "live");
    assert.ok(live.headers.get("x-request-id"));

    const ready = await fetch(`${baseUrl}/health/ready`);
    assert.equal(ready.status, 200);
    assert.equal((await ready.json()).status, "ready");

    const metrics = await fetch(`${baseUrl}/metrics`);
    assert.equal(metrics.status, 200);
    const body = await metrics.text();
    assert.match(body, /shop_http_requests_total/);
});

test("authentication rejects bad credentials and protects shop routes", async () => {
    const badLogin = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId: "test-admin", password: "wrong" }),
    });
    assert.equal(badLogin.status, 401);

    const unauthorized = await fetch(`${baseUrl}/getstock`);
    assert.equal(unauthorized.status, 401);

    const login = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId: "test-admin", password: "test-password" }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie")?.split(";")[0];
    assert.ok(cookie);

    const authState = await fetch(`${baseUrl}/auth/authenticationstate`, {
        headers: { Cookie: cookie },
    });
    assert.equal(authState.status, 200);
});

test("unknown routes and origin policy return structured errors", async () => {
    const notFound = await fetch(`${baseUrl}/does-not-exist`);
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).success, false);

    const cors = await fetch(`${baseUrl}/health/live`, {
        headers: { Origin: "https://not-approved.example" },
    });
    assert.equal(cors.status, 500);
});

test("rate limiting rejects excess requests", async () => {
    process.env.RATE_LIMIT_MAX = "300";
    let status = 200;
    for (let index = 0; index < 301; index += 1) {
        const response = await fetch(`${baseUrl}/health/live`);
        status = response.status;
    }
    assert.equal(status, 429);
});
