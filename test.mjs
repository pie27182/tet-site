import assert from "node:assert/strict";
import test from "node:test";
import { addresses, ask, ranking, time } from "./site.js";

const RANKS = { channels: [], rating: [{ name: "Alice", grade: "초보", rating: 1200, wins: 3, losses: 1 }],
                single: { marathon: [], forty: [["Bobby", 61234]], ultra: [["Alice", 12345]] } };

test("the list of servers", () => {
    assert.deepEqual(addresses("# none\nhttps://a.example\n\n https://b.example # a friend's\n"),
                     ["https://a.example", "https://b.example"]);
});

test("times and rankings", () => {
    assert.deepEqual([61234, 59999, 600000].map(time), ["1:01.23", "0:59.99", "10:00.00"]);
    assert.deepEqual(ranking(RANKS, "rating")[1], [[1, "Alice", "1,200", "초보", 3, 1, "75%"]]);
    assert.deepEqual(ranking(RANKS, "forty")[1], [[1, "Bobby", "1:01.23"]]);
    assert.deepEqual(ranking(RANKS, "ultra")[1], [[1, "Alice", "12,345"]]);
});

test("the first server that is there", async () => {
    globalThis.fetch = async (address) => {
        if (address.hostname === "a.example") throw new TypeError("gone");
        return { ok: address.hostname === "c.example", json: async () => RANKS };
    };
    assert.deepEqual(await ask(["https://a.example", "https://b.example", "https://c.example"]), ["https://c.example", RANKS]);
    assert.equal(await ask(["https://a.example"]), null);
});
