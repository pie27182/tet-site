// Asks the first server that is there who plays and who is best, and shows it.

const PATIENCE = 5000;                      // ms
const TITLES = { rating: "내공", marathon: "Marathon", forty: "40 Lines", ultra: "Ultra" };
const $ = (selector) => document.querySelector(selector);

export const addresses = (text) => text.split("\n").map((line) => line.replace(/#.*/, "").trim()).filter(Boolean);

/** 61234 ms: 1:01.23 */
export const time = (ms) => `${Math.floor(ms / 60000)}:${(Math.floor(ms / 10) / 100 % 60).toFixed(2).padStart(5, "0")}`;

/** The heads and the rows of a ranking. */
export function ranking(ranks, name) {
    if (name === "rating") {
        return [["", "Nickname", "내공", "Grade", "Won", "Lost", "Rate"], ranks.rating.map((one, at) =>
            [at + 1, one.name, one.rating.toLocaleString("en"), one.grade, one.wins, one.losses,
             `${Math.round(100 * one.wins / (one.wins + one.losses || 1))}%`])];
    }
    return [["", "Nickname", name === "forty" ? "Time" : "Score"], ranks.single[name].map(([player, best], at) =>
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

/** A table with a head, in the place of what was in the element. */
function table(element, heads, rows) {
    const [all, head, body] = ["table", "thead", "tbody"].map((kind) => document.createElement(kind));
    head.append(row(heads, "th"));
    body.append(...rows.map((cells) => row(cells)));
    all.append(head, body);
    element.replaceChildren(all);
}

/** Fills a place for rankings: a button for each of data-ranks, and the best, or data-most of them. */
function board(element, ranks) {
    const { ranks: names, most } = element.dataset;
    const [nav, search, place] = ["nav", "input", "div"].map((kind) => document.createElement(kind));
    const buttons = names.split(" ").map((name) => Object.assign(document.createElement("button"),
        { type: "button", textContent: TITLES[name], onclick: () => show(name) }));
    let shown;

    function show(name) {
        shown = name;
        buttons.forEach((button) => button.setAttribute("aria-pressed", button.textContent === TITLES[name]));
        const [heads, rows] = ranking(ranks, name);
        const wanted = search.value.trim().toLowerCase();
        const found = rows.filter(([, player]) => player.toLowerCase().includes(wanted)).slice(0, most);
        const columns = most ? 3 : heads.length;
        table(place, heads.slice(0, columns), found.length ? found.map((cells) => cells.slice(0, columns)) : [["", "Nobody yet"]]);
    }

    nav.append(...buttons);
    if (buttons.length > 1) element.append(nav);
    if (!most) {
        const label = Object.assign(document.createElement("label"), { textContent: "Nickname" });
        Object.assign(search, { type: "search", oninput: () => show(shown) });
        label.append(search);
        element.append(label);
    }
    element.append(place);
    show(names.split(" ")[0]);
}

const say = (text) => document.querySelectorAll(".state").forEach((element) => element.textContent = text);

/** Marks the page that is open in the menu. */
function mark() {
    for (const link of document.querySelectorAll("header nav a")) {
        link.toggleAttribute("aria-current", link.hash === (location.hash || "#home"));
    }
}

async function start() {
    mark();
    addEventListener("hashchange", mark);
    const servers = addresses(await (await fetch("servers.txt")).text());
    const found = await ask(servers);
    if (!found) {
        const text = servers.length ? "No server answers now. Try again later." : "There is no server in servers.txt yet.";
        say(text);
        for (const element of document.querySelectorAll(".ranks, .welcome .channels")) {
            element.append(Object.assign(document.createElement("p"), { textContent: text }));
        }
        return;
    }
    const [server, ranks] = found;
    const playing = ranks.channels.reduce((sum, { players }) => sum + players, 0);
    $("#play").href = server;
    $("#play").hidden = false;
    $(".count").textContent = playing;
    say(playing === 1 ? "1 player is there now." : `${playing} players are there now.`);
    for (const element of document.querySelectorAll(".channels")) {
        table(element, ["Channel", "Server", "Players"], ranks.channels.map(
            ({ number, host, players }) => [`자유서버${number}`, host, players]));
    }
    for (const element of document.querySelectorAll(".ranks")) board(element, ranks);
}

if (globalThis.document) start();
