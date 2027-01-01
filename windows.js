// The small windows: of a player, of a school, and whatever else opens one. A name that can be pressed opens its window.

import { $, KINDS, MODES, button, choices, date, grade, line, make, month, note, number, periods, rate, schoolsOf, table, time } from "./page.js";
import { medal, thing } from "./pictures.js";
import { site } from "./server.js";
import { GRADES, gradeAt, itemName } from "./words.js";

/** A window over the page, instead of the one that was open. What is in it may bring its own buttons. */
export function opened(title, inside, buttons = true) {
    $("dialog")?.close();
    const box = make("dialog", { onclose: () => box.remove(), onclick: (event) => void (event.target === box && box.close()) });
    box.append(make("div", {}, make("h2", {}, title), inside, buttons ? make("p", { className: "buttons" }, button("Close", () => box.close())) : ""));
    document.body.append(box);
    box.showModal();
}

const name = (text, fill) => button(text, async () => {
    const place = make("div", {}, "…");
    opened(text, place);
    place.replaceChildren(...[await fill().catch((wrong) => make("p", { className: "wrong" }, `${wrong.message[0].toUpperCase()}${wrong.message.slice(1)}.`))].flat());
}, { className: "name" });
const facts = (title, ...pairs) => make("section", { className: "own" }, make("h2", {}, title),
    make("dl", {}, pairs.map(([text, value]) => make("div", {}, make("dt", {}, text), make("dd", {}, value)))));
const ranking = (rank) => rank ? `No. ${number(rank)}` : "–";
const best = (mode, value) => !value ? "–" : mode === "forty" ? time(value) : number(value);

function basic(one, me) {
    const own = one.name === me.name, friend = me.family.find((each) => each.name === one.name), graph = friend?.graph?.filter((value) => value != null) ?? [];
    const drawn = make("div", { className: "line" });
    drawn.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Rating of the last two weeks"><polyline points="${
        line(graph, [Math.min(...graph), Math.max(...graph)])}"/></svg>`;
    const record = facts("Record", ["Record", `${number(one.wins)}W ${number(one.losses)}L (${rate(one.wins, one.losses)})`], ["Rating", number(one.rating)],
        ...friend ? [["Average speed", number(friend.speed, 1)], ["Attendance", friend.days]] : [],
        ...own ? [["Attack speed", number(me.attack, 1)], ["Best combo", me.combo]] : []);
    const its = facts("Grade", ["Current grade", GRADES[gradeAt(one.grade)][1]], ["Best grade", GRADES[gradeAt(one.best)][1]]);
    $("h2", its).after(medal(one.grade, true));
    if (graph.length > 1) record.append(drawn);
    return make("div", { className: "boxes" }, record, its, facts("Multi Ranking", ["Daily", ranking(one.today)], ["Total", ranking(one.rank)]),
        facts("Single Ranking", ...Object.entries(one.single).map(([mode, its]) => [MODES[mode], `${ranking(its.rank)} (${best(mode, its.best)})`])),
        facts("School", [KINDS[one.school.kind] ?? "School", one.school.name || "–"], ["Rank in the school", ranking(one.school.rank)]));
}

const until = (item) => item.until ? `~ ${date(item.until)}` : item.count ? `${item.count} left` : "No limit";
const named = (one) => make("span", { className: "named" }, one.code ? thing(one.code) : null, itemName(one.name));
const items = (me) => [make("p", { className: "period" }, make("b", {}, "My TP"), number(me.tp), " ", make("b", {}, "Happy Cubes"), number(me.cubes)),
    make("h2", { className: "bar" }, "My Items"), table(["Item", "Period"], me.items.map((item) => [named(item), until(item)]), "You have no items."),
    make("h2", { className: "bar" }, "Received Gifts"), table(["Item", "From", "Message"], me.gifts.map((gift) => [named(gift), gift.sender, gift.message]), "You have no gifts."),
    note("Items and gifts are used in the game.")];

/** The name of a player. The own window has the own things too. */
export const player = (its, text = its) => name(text, async () => {
    const { server, me } = await site, place = make("div");
    if (!me) return make("p", {}, "Log in to see the players.");
    const one = (await server.ask("player", { name: its })).player;
    if (its !== me.name) return basic(one, me);
    const show = (at) => place.replaceChildren(...[at ? items(me) : basic(one, me)].flat());
    show(0);
    return [choices(["Basic", "Items"], show, 0, "tabs"), place];
});

/** The name of a school, with the ranking in it. */
export const school = ({ name: its, kind }) => name(its, async () => {
    const { server, ranks } = await site, schools = schoolsOf(ranks.schools, kind), at = schools.findIndex((one) => one.name === its), list = make("div");
    async function show(month) {
        const { students } = await server.ask("students", { kind, name: its, month });
        list.replaceChildren(table(["Rank", "Nickname", "Grade", "For the school", ""], students.map((one, place) =>
            [place + 1, player(one.name), grade(one.grade), number(one.points, 2), place < 3 && one.points ? "MVP" : ""])));
    }
    await show(ranks.month);
    return [facts(KINDS[kind], ["Rank", ranking(at + 1)], ["School rating", number(schools[at]?.points ?? 0, 2)], ["Members", schools[at]?.members ?? 0]),
        periods([ranks.month, ...Object.keys(ranks.hall).sort().reverse()], show), list];
});
