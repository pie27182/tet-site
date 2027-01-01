// The first page: the shop or the family, and the cards below.

import { $, KINDS, MODES, choices, date, grade, line, link, make, number, player, rate, schoolsOf, table } from "./page.js";
import "./frame.js";
import { blocks, dots } from "./pictures.js";
import { shelf } from "./shop.js";
import { question } from "./poll.js";
import { site } from "./server.js";

const LINES = ["#ffe062", "#ffffff", "#7fe7ff", "#ffa36f", "#b6f27c"];

/** The ratings of the last two weeks, and who is before whom. */
function graph(family) {
    const shown = family.slice(0, LINES.length), values = shown.flatMap((one) => one.graph).filter((value) => value != null);
    const bounds = [Math.min(...values), Math.max(...values)], box = make("div", { className: "graph" });
    box.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Rating of the last two weeks">${shown.map((one, at) =>
        `<polyline points="${line(one.graph, bounds)}" stroke="${LINES[at]}"/>`).join("")}</svg>`;
    box.append(make("ol", {}, shown.map((one, at) => {
        const row = make("li", {}, player(one.name), make("b", {}, number(one.rating)));
        row.style.setProperty("--line", LINES[at]);
        return row;
    })));
    return [box];
}

function cards(family, me, ranks) {
    const records = new Map(ranks.rating.map((one) => [one.name, one])), FIRST = 5;
    const record = (one) => records.has(one.name) ? [records.get(one.name).wins, records.get(one.name).losses] : [0, 0];
    const shown = family.slice(0, FIRST), all = make("details", { className: "hidden-list" }, make("summary", {}, `Family list (${family.length})`),
        table(["Nickname", "Grade", "Rating", "Record", "Rate", "Speed", "Attendance"], family.map((one) =>
            [player(one.name), grade(one.grade), number(one.rating), record(one).join(" : "), rate(...record(one)), number(one.speed, 1), one.days])));
    return [make("ul", { className: "family" }, shown.map((one) => make("li", { className: one.name === me.name ? "own" : "" }, player(one.name),
        one.online ? make("em", {}, "online") : null, grade(one.grade), make("span", {}, "Rating ", number(one.rating)),
        make("span", {}, `${record(one)[0]}W ${record(one)[1]}L (${rate(...record(one))})`))),
        Array.from({ length: FIRST - shown.length }, () => make("li", { className: "none" }, "Add friends\nin the game."))), all];
}

function blue(me, ranks) {
    const place = make("div", { className: "content" });
    const views = { "Game Items": () => [shelf(5)], "Family List": () => cards(me.family, me, ranks), "Rating Graph & Ranking": () => graph(me.family) };
    const show = (name) => place.replaceChildren(...views[name]());
    if (!me) {
        show("Game Items");
        return [make("div", { className: "welcome" }, make("h2", {}, "Welcome to TETRIS!"),
            make("p", {}, "Think it over in a moment,\nand decide: Tetris is good\nfor your brain!"), make("p", {}, ["heart", "smiley", "bars", "star"].map((name) => dots(name)))), place];
    }
    const names = Object.keys(views), menu = choices(names, (at) => show(names[at]), 1, "views");
    ["star", "smiley", "bars"].forEach((name, at) => menu.children[at].prepend(dots(name)));
    show(names[1]);
    return [menu, place];
}

const T_SPIN = ["...p....", "...pp...", "...p....", "........", "xxx..xxx", "xx...xxx", "xxx.xxxx"];
const card = (name, ...inside) => make("section", { className: name }, ...inside);
const more = (href, text) => make("a", { className: "more", href, ariaLabel: text }, "+");

function ranking(ranks) {
    const lists = {
        School: ["schoolrank.html", KINDS.high, () => schoolsOf(ranks.schools, "high").map((one) => one.name)],
        Daily: ["multirank.html?daily", "Won today", () => ranks.daily.map(([name]) => player(name))],
        Multi: ["multirank.html", "Rating", () => ranks.rating.map((one) => player(one.name))],
        Single: ["singlerank.html", MODES.marathon, () => ranks.single.marathon.map(([name]) => player(name))],
    };
    const names = Object.keys(lists), place = make("div"), plus = more("", "More of the ranking");
    function show(at) {
        const [href, title, rows] = lists[names[at]], all = rows().slice(0, 4);
        plus.href = href;
        place.replaceChildren(make("h3", {}, title), make("ol", {}, all.length ? all.map((one) => make("li", {}, one)) : "Nobody yet."));
    }
    const tabs = choices(names, show, 0, "side");
    show(0);
    return card("ranking", make("h2", {}, "RANKING"), plus, tabs, place);
}

function news(server) {
    const place = make("ul"), names = ["notice", "best"], plus = more("notice.html", "More");
    async function show(at) {
        plus.href = `${names[at]}.html`;
        const { posts } = await server.ask("board", { board: ["news", "best"][at] }).catch(() => ({ posts: [] }));
        place.replaceChildren(...posts.slice(0, 5).map((post) => make("li", {}, link(post.title, `${names[at]}.html?id=${post.id}`), make("time", {}, date(post.time).slice(5)))));
        if (!posts.length) place.append("There is nothing yet.");
    }
    if (server) show(0);
    return card("news", choices(["NOTICE", "BEST ARTICLE"], show), plus, place);
}

const { server, ranks, me } = await site;
const polls = server ? (await server.ask("polls").catch(() => ({ polls: [] }))).polls : [];
$("main").append(make("div", { className: "blue" }, blue(me, ranks)), make("div", { className: "cards" }, news(server), ranking(ranks),
    card("vote", make("h2", {}, "POLL"), more("poll.html", "All polls"), polls.length ? question(polls[0], server) : make("p", {}, "There is no poll yet.")),
    card("tip", make("h2", {}, "TETRIS TIP"), blocks(T_SPIN, "turn"), make("h3", {}, "T-Spin"),
        make("p", {}, "Turn a T-shaped tetrimino at the last moment, and it goes into the gap!"))));
