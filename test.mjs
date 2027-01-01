import assert from "node:assert/strict";
import test from "node:test";
import { readFile, readdir } from "node:fs/promises";
import { calendar, line, schoolsOf, time } from "./page.js";
import { Server, addresses, find } from "./server.js";
import { clear, land } from "./stack.js";
import { GRADES, gradeAt, itemName } from "./words.js";

const school = (name, points) => ({ name, points, members: 2, best: ["Alice", "Bobby"] });
const RANKS = { channels: [], rating: [{ name: "Alice", grade: "초보", rating: 1200, wins: 3, losses: 1 }],
                single: { marathon: [], forty: [["Bobby", 61234]], ultra: [["Alice", 12345]] },
                daily: [["Alice", 1100]], figures: { speed: [[], [["Bobby", 61.26]], []] },
                schools: { elementary: [school("A", 1)], middle: [], high: [school("B", 2.5)], university: [] } };

test("the list of servers", () => {
    assert.deepEqual(addresses("# none\nhttps://a.example\n\n https://b.example # a friend's\n"),
                     ["https://a.example", "https://b.example"]);
});

test("times, schools and grades", () => {
    assert.deepEqual([61234, 59999, 600000].map(time), ["1:01.23", "0:59.99", "10:00.00"]);
    assert.deepEqual(schoolsOf(RANKS.schools, "all").map((one) => one.name), ["B", "A"]);
    assert.deepEqual(schoolsOf(RANKS.schools, "middle"), []);
    assert.deepEqual(["평민(중)", 3499, 90000, "?"].map(gradeAt), [2, 1, 25, 0]);
    assert.equal(GRADES.length, 26);
    assert.deepEqual(["출석의 달인", "TERA"].map(itemName), ["Always present", "TERA"]);
});

test("a piece lies on the others, and a full line goes", () => {
    const pieces = [];
    for (const text of ["0 xxxx", "0 x../xxx"]) pieces.push(land(pieces, text));
    const places = () => pieces.map((piece) => piece.cells.map(([x, y]) => [x, y]));
    assert.deepEqual(places()[1], [[0, 2], [0, 1], [1, 1], [2, 1]]);
    assert.equal(clear(pieces, 4).length, 2);
    assert.deepEqual(places(), [[], [[0, 1], [0, 0], [1, 0], [2, 0]]]);
});

test("the pages are in English, and their links and scripts are there", async () => {
    const files = await readdir(".");
    for (const file of files.filter((name) => name.endsWith(".html"))) {
        const text = await readFile(file, "utf8");
        assert.doesNotMatch(text, /[가-힣]/, file);
        for (const [, name] of text.matchAll(/(?:href|src)="([^":#?]+)["#?]/g)) assert.ok(files.includes(name), `${file}: ${name}`);
    }
    const menu = await readFile("frame.js", "utf8");
    for (const [, name] of menu.slice(menu.indexOf("const MENU"), menu.indexOf("};")).matchAll(/[{,] (\w+): "/g)) assert.ok(files.includes(`${name}.html`), name);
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
    assert.deepEqual([calendar("2027-01"), calendar("2028-02")], [[5, 31], [2, 29]]);
    assert.equal(line([null, 0, 10], [0, 10]), "50,37 100,3");
    assert.equal(line([5, 5], [5, 5]), "0,37 100,37");
});
