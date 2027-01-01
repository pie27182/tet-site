// Asks the first server that is there who plays and who is best, and shows it.

const PATIENCE = 5000;                      // ms
const $ = (selector) => document.querySelector(selector);

export const addresses = (text) => text.split("\n").map((line) => line.replace(/#.*/, "").trim()).filter(Boolean);

/** 61234 ms: 1:01.23 */
export const time = (ms) => `${Math.floor(ms / 60000)}:${(Math.floor(ms / 10) / 100 % 60).toFixed(2).padStart(5, "0")}`;

/** The heads and the rows of a ranking. */
export function ranking(ranks, name) {
    if (name === "rating") {
        return [["", "Player", "Grade", "내공", "Won", "Lost"], ranks.rating.map((one, at) =>
            [at + 1, one.name, one.grade, one.rating.toLocaleString("en"), one.wins, one.losses])];
    }
    return [["", "Player", name === "forty" ? "Time" : "Score"], ranks.single[name].map(([player, best], at) =>
        [at + 1, player, name === "forty" ? time(best) : best.toLocaleString("en")])];
}

/** The first server that answers, and what it says; null if none does. */
export async function ask(servers) {
    for (const server of servers) {
        try {
            const answer = await fetch(new URL("/ranks.json", server), { signal: AbortSignal.timeout(PATIENCE) });
            if (answer.ok) return [server, await answer.json()];
        } catch {
            // the next one
        }
    }
    return null;
}

function row(cells, kind = "td") {
    const line = document.createElement("tr");
    line.append(...cells.map((text) => Object.assign(document.createElement(kind), { textContent: text })));
    return line;
}

function show(ranks, name) {
    const [heads, rows] = ranking(ranks, name);
    $("#ranks thead").replaceChildren(row(heads, "th"));
    $("#ranks tbody").replaceChildren(...rows.length ? rows.map((cells) => row(cells)) : [row(["", "Nobody yet"])]);
    for (const button of document.querySelectorAll("[data-rank]")) {
        button.setAttribute("aria-pressed", button.dataset.rank === name);
    }
}

async function start() {
    const servers = addresses(await (await fetch("servers.txt")).text());
    const found = await ask(servers);
    if (!found) {
        $("#state").textContent = servers.length ? "No server answers now. Try again later." : "There is no server in servers.txt yet.";
        return;
    }
    const [server, ranks] = found;
    const playing = ranks.channels.reduce((sum, { players }) => sum + players, 0);
    $("#play").href = server;
    $("#play").hidden = $("#servers").hidden = $("#ranks").hidden = false;
    $("#state").textContent = playing === 1 ? "1 player is there now." : `${playing} players are there now.`;
    $("#servers tbody").replaceChildren(...ranks.channels.map(
        ({ number, host, players }) => row([`자유서버${number}`, host, players])));
    for (const button of document.querySelectorAll("[data-rank]")) button.onclick = () => show(ranks, button.dataset.rank);
    show(ranks, "rating");
}

if (globalThis.document) start();
