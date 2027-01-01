import assert from "node:assert/strict";
import test from "node:test";
import { calendar, line } from "./me.js";
import { ranking, schoolsOf, time } from "./ranks.js";
import { Server, addresses, find } from "./server.js";

const school = (name, points) => ({ name, points, members: 2, best: ["Alice", "Bobby"] });
const RANKS = { channels: [], rating: [{ name: "Alice", grade: "초보", rating: 1200, wins: 3, losses: 1 }],
                single: { marathon: [], forty: [["Bobby", 61234]], ultra: [["Alice", 12345]] },
                daily: [["Alice", 1100]], figures: { speed: [[], [["Bobby", 61.26]], []] },
                schools: { elementary: [school("A", 1)], middle: [], high: [school("B", 2.5)], university: [] } };

test("the list of servers", () => {
    assert.deepEqual(addresses("# none\nhttps://a.example\n\n https://b.example # a friend's\n"),
                     ["https://a.example", "https://b.example"]);
});

test("times and rankings", () => {
    assert.deepEqual([61234, 59999, 600000].map(time), ["1:01.23", "0:59.99", "10:00.00"]);
    assert.deepEqual(ranking(RANKS, "rating")[1], [[1, "Alice", "1,200", "초보", 3, 1, "75%"]]);
    assert.deepEqual(ranking(RANKS, "forty")[1], [[1, "Bobby", "1:01.23"]]);
    assert.deepEqual(ranking(RANKS, "ultra")[1], [[1, "Alice", "12,345"]]);
    assert.deepEqual(ranking(RANKS, "daily")[1], [[1, "Alice", "1,100"]]);
    assert.deepEqual(ranking(RANKS, "speed", 1)[1], [[1, "Bobby", "61.3"]]);
    assert.deepEqual(ranking(RANKS, "all")[1], [[1, "B", "2.5", 2, "Alice, Bobby"], [2, "A", "1", 2, "Alice, Bobby"]]);
    assert.deepEqual(schoolsOf(RANKS.schools, "middle"), []);
});

test("the first server that is there", async () => {
    globalThis.fetch = async (address) => {
        if (address.hostname === "a.example") throw new TypeError("gone");
        return { ok: address.hostname === "c.example", json: async () => RANKS };
    };
    const [server, ranks] = await find(["https://a.example", "https://b.example", "https://c.example"]);
    assert.deepEqual([server, ranks.rating, ranks.hall], ["https://c.example", RANKS.rating, {}]);
    assert.equal(await find(["https://a.example"]), null);
});

test("a session belongs to one server, and ends", async () => {
    const kept = new Map(), storage = { getItem: (name) => kept.get(name) ?? null, setItem: (name, value) => kept.set(name, value) };
    let reply = { session: "s", me: {} };
    globalThis.fetch = async (_, { body }) => ({ ok: true, json: async () => ({ ...reply, said: JSON.parse(body) }) });
    const server = new Server("https://a.example", storage);
    await server.ask("log in", { name: "alice" });
    assert.deepEqual([new Server("https://a.example", storage).session, new Server("https://b.example", storage).session], ["s", ""]);
    assert.deepEqual((await server.ask("me")).said, { op: "me", session: "s" });
    reply = { error: "log in" };
    await assert.rejects(server.ask("me"), /log in/);
    assert.equal(new Server("https://a.example", storage).session, "");
});

test("the calendar and the graph", () => {
    assert.deepEqual([calendar("2027-01"), calendar("2028-02")], [[4, 31], [1, 29]]);
    assert.equal(line([null, 0, 10], [0, 10]), "50,22 100,2");
    assert.equal(line([5, 5], [5, 5]), "0,22 100,22");
});
