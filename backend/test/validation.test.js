import test from "node:test";
import assert from "node:assert/strict";
import { isNonNegativeNumber, normalizeUsedItems } from "../utils/validation.js";

test("isNonNegativeNumber accepts finite zero and positive values", () => {
    assert.equal(isNonNegativeNumber(0), true);
    assert.equal(isNonNegativeNumber(12.5), true);
});

test("isNonNegativeNumber rejects negative, infinite, and non-numeric values", () => {
    assert.equal(isNonNegativeNumber(-1), false);
    assert.equal(isNonNegativeNumber(Infinity), false);
    assert.equal(isNonNegativeNumber("12"), false);
});

test("normalizeUsedItems trims names and merges duplicate entries", () => {
    assert.deepEqual(
        normalizeUsedItems([
            { item: " Battery ", qty: 1 },
            { item: "Battery", qty: 2 },
        ]),
        [{ item: "Battery", qty: 3 }]
    );
});

test("normalizeUsedItems rejects malformed entries", () => {
    assert.equal(normalizeUsedItems(null), null);
    assert.equal(normalizeUsedItems([{ item: "Battery", qty: 0 }]), null);
    assert.equal(normalizeUsedItems([{ item: " ", qty: 1 }]), null);
});
