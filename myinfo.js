// A small window: what there is of a player, and the own things.

import { $, KINDS, MODES, asked, choices, date, grade, line, make, note, number, rate, table, time } from "./page.js";
import { medal, thing } from "./pictures.js";
import { site } from "./server.js";
import { GRADES, gradeAt, itemName } from "./words.js";

const { server, me } = await site, main = $("main"), place = make("div"), name = asked.get("name") ?? me?.name;
const fact = (text, value) => make("div", {}, make("dt", {}, text), make("dd", {}, value));
const ranking = (rank) => rank ? `No. ${number(rank)}` : "–";
const best = (mode, value) => !value ? "–" : mode === "forty" ? time(value) : number(value);

function basic(one) {
    const graph = make("div", { className: "line" }), values = me?.family.find((each) => each.name === one.name)?.graph;
    if (values?.some((value) => value != null)) {
        const shown = values.filter((value) => value != null);
        graph.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Rating of the last two weeks"><polyline points="${
            line(values, [Math.min(...shown), Math.max(...shown)])}"/></svg>`;
    }
    return [make("section", { className: "yellow two" }, make("div", {}, make("h2", {}, "Record"), make("dl", {}, fact("Record", `${number(one.wins)}W ${number(one.losses)}L (${rate(one.wins, one.losses)})`),
        fact("Rating", number(one.rating)), ...one.name === me?.name ? [fact("Average speed", number(me.speed, 1)), fact("Attack speed", number(me.attack, 1)), fact("Best combo", me.combo)] : []), graph),
        make("div", {}, make("h2", {}, "Grade"), medal(one.grade, true), make("dl", {}, fact("Current grade", GRADES[gradeAt(one.grade)][1]), fact("Best grade", GRADES[gradeAt(one.best)][1])))),
        make("div", { className: "boxes" },
            make("section", { className: "own" }, make("h2", {}, "Multi Ranking"), make("dl", {}, fact("Daily", ranking(one.today)), fact("Total", ranking(one.rank)))),
            make("section", { className: "own" }, make("h2", {}, "Single Ranking"), make("dl", {}, Object.entries(one.single).map(([mode, its]) =>
                fact(MODES[mode], `${ranking(its.rank)} (${best(mode, its.best)})`))))),
        make("section", { className: "own" }, make("h2", {}, "School"), make("dl", {}, one.school.name
            ? [fact(KINDS[one.school.kind] ?? "School", one.school.name), fact("Rank in the school", ranking(one.school.rank))] : fact("School", "–")))];
}

const until = (item) => item.until ? `~ ${date(item.until)}` : item.count ? `${item.count} left` : "No limit";
const named = (one) => make("span", { className: "named" }, one.code ? thing(one.code) : null, itemName(one.name));
const items = () => [make("p", { className: "period" }, make("b", {}, "My TP"), number(me.tp), make("b", {}, "Happy Cubes"), number(me.cubes)),
    make("h2", { className: "bar" }, "My Items"), table(["Item", "Period"], me.items.map((item) => [named(item), until(item)]), "You have no items."),
    make("h2", { className: "bar" }, "Received Gifts"), table(["Item", "From", "Message"], me.gifts.map((gift) => [named(gift), gift.sender, gift.message]), "You have no gifts."),
    note("Items and gifts are used in the game.")];

async function start() {
    if (!me) return main.append(make("p", { className: "nothing" }, "Log in on the site to see this."));
    const { player } = await server.ask("player", { name }), views = [() => basic(player), items], own = name === me.name;
    const show = (at) => place.replaceChildren(...views[at]());
    const first = own && asked.get("tab") === "items" ? 1 : 0;
    document.title = `${name} - Tetris`;
    main.append(make("h1", {}, own ? "My Info" : "Player Info"), make("div", { className: "name-bar" }, grade(player.grade), make("b", {}, name),
        own ? choices(["Basic", "Items"], show, first, "tabs") : ""), place);
    show(first);
}
await start().catch((wrong) => main.append(make("p", { className: "wrong" }, wrong.message)));
main.append(make("p", { className: "close" }, make("button", { onclick: () => close() }, "Close")));
