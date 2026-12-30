import { describe, expect, it } from "vitest";
import { createIdempotencyKey } from "./api.js";

describe("frontend API idempotency", () => {
    it("creates a non-empty idempotency key", () => {
        expect(createIdempotencyKey()).toBeTruthy();
    });

    it("creates distinct keys for repeated requests", () => {
        expect(createIdempotencyKey()).not.toBe(createIdempotencyKey());
    });
});
