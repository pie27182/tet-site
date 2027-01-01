// Finds a server and fills the page with what it says.

import { $, $$, make, table } from "./page.js";
import { board, polls } from "./boards.js";
import { Me } from "./me.js";
import { showRanks } from "./ranks.js";
import { Server, addresses, find } from "./server.js";

const say = (text) => $$(".state").forEach((element) => element.textContent = text);

/** Marks the page that is open in the menu. */
function mark() {
    for (const link of $$("header nav a")) link.toggleAttribute("aria-current", link.hash === (location.hash || "#home"));
}

mark();
addEventListener("hashchange", mark);
const servers = addresses(await (await fetch("servers.txt")).text());
const found = await find(servers);
if (found) {
    const [address, ranks] = found, server = new Server(address, localStorage);
    const playing = ranks.channels.reduce((sum, { players }) => sum + players, 0);
    $("#play").href = address;
    $("#play").hidden = false;
    $(".count").textContent = playing;
    say(playing === 1 ? "1 player is there now." : `${playing} players are there now.`);
    $("#channels .list").replaceChildren(table(["Channel", "Server", "Players"], ranks.channels.map(
        ({ number, host, players }) => [`자유서버${number}`, host, players])));
    showRanks(ranks, server);
    const fill = () => {
        $$("[data-board]").forEach((element) => board(element, server));
        $$(".polls").forEach((element) => polls(element, server));
    };
    await new Me(server, fill).start();
    fill();
} else {
    const text = servers.length ? "No server answers now. Try again later." : "There is no server in servers.txt yet.";
    say(text);
    $$(".ranks, .polls, [data-board], .live").forEach((element) => element.append(make("p", { textContent: text })));
}
