// The attendance event: the days of this month and the gifts for them.

import { $, button, calendar, make, month, note, trying } from "./page.js";
import { logIn } from "./frame.js";
import { thing } from "./pictures.js";
import { site } from "./server.js";
import { itemName } from "./words.js";

/** A month with the days on which there was a game. */
function days({ month: its, days: there }) {
    const [before, length] = calendar(its), list = make("ol", { className: "calendar" }, [..."SMTWTFS"].map((day) => make("li", { className: "head" }, day)),
        Array.from({ length }, (_, at) => make("li", { className: there.includes(at + 1) ? "there" : "" }, `${at + 1}`)));
    list.children[7].style.gridColumnStart = before + 1;
    return list;
}

const { server, me } = await site, main = $("main"), GIFTS = [[10, "출석의 달인", "T30065"], [20, "일반 개근상", "T20055"], [28, "특수 개근상", "T20056"]];
const its = me?.attendance ?? { month: new Date().toISOString().slice(0, 7), days: [], gifts: GIFTS.map(([each, name, code]) => ({ days: each, name, code })) };
const box = make("ul", { className: "gifts" }, its.gifts.map((gift) => make("li", {}, make("strong", {}, `${gift.days} days`), gift.code ? thing(gift.code) : null, itemName(gift.name),
    button(gift.taken ? "Received" : "Get", me ? trying(main, async () => (await server.ask("attend", { days: gift.days }), location.reload())) : logIn,
        { disabled: gift.taken || me && its.days.length < gift.days, className: "button green" }))));
main.append(make("section", { className: "own" }, make("h2", {}, "Attendance Check"), make("p", {}, "Play just one game a day, and your attendance is checked by itself!"),
    its.streak > 0 ? make("p", {}, `TP streak: ${its.streak} ${its.streak === 1 ? "day" : "days"}`) : null),
    box, make("h2", { className: "bar" }, `My Attendance in ${month(its.month)}`), days(its),
    me ? "" : note("Log in to take part."), note("A day begins at 6 o'clock in the morning, in Seoul."));
