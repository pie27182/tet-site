// The item shop. The codes and the prices are those of tet-naegong's goods.txt.

import { $, button, choices, date, link, make, number, trying } from "./page.js";
import { logIn } from "./frame.js";
import { thing } from "./pictures.js";
import { site } from "./server.js";
import { itemName } from "./words.js";

/** Name, code, what each period costs, what it does. H hours, D days, C uses. */
const GOODS = {
    "Ticket Shop": [
        ["Free Club", "PM0HT10002", { D030: 5500 }, "Plus host for 30 days, and 1,000 TP"],
        ["Royal Club", "PM0HT10001", { D030: 9900 }, "Plus host, Tetris Hold and Next for 30 days, and 1,500 TP"],
        ["Super Pack", "PP0HT10006", { D030: 19800 }, "Super host, Tetris Hold, Next and Ladder for 30 days, and 2,000 TP"],
        ["Plus Host", "PU0HT10003", { D001: 1500, D007: 3500, D030: 7000 }, "Open any number of plus rooms, with more rating and TP for the host"],
        ["Normal Host", "PU0TT10014", { D001: 400, D007: 2000 }, "Open any number of normal rooms"]],
    "Item Shop": [
        ["Tetris Hold", "PF0HT10004", { D003: 250, D007: 750, D030: 1750 }, "Hold without limit"],
        ["Tetris Next", "PF0HT10005", { D003: 150, D007: 350, D030: 750 }, "All 6 next pieces are shown"],
        ["Private Room", "PF0HT10008", { D001: 500 }, "Open rooms with a password"],
        ["Ladder", "PF0HT10007", { D001: 4000 }, "Enter the channels above your grade"],
        ["Rating Time (hours)", "PF0HT10021", { H003: 100, H006: 300, H024: 500 }, "Twice the rating, for grades below Titan"],
        ["Rating Time (days)", "PF0HT10022", { D001: 500, D007: 1000, D030: 4000 }, "Twice the rating, for grades below Titan"],
        ["Rating +1000", "PF0HT10017", { C001: 3000 }, "1,000 more rating at once, up to the grade Demon"],
        ["Rating +2000", "PF0HT10018", { C001: 5000 }, "2,000 more rating at once, up to the grade Demon"],
        ["Rating Reset", "PF0HT10019", { C001: 3000 }, "Your rating goes back to 0 at once"],
        ["Record Eraser", "PF0HT10016", { C001: 4000 }, "Your record goes back to 0 at once"],
        ["Nickname Change", "PF0HT10020", { C001: 4800 }, "Change your nickname once"],
        ["Happy Cube Hammer", "PF0TT10015", { C001: 300 }, "Opens one Happy Cube"]],
};
const UNITS = { H: "hour", D: "day", C: "use" };
export function period(code) {
    const many = Number(code.slice(1));
    return `${many} ${UNITS[code[0]]}${many === 1 ? "" : "s"}`;
}
const price = (prices) => make("span", { className: "price" }, make("i", {}, "TP"), Object.values(prices).map((each) => number(each)).join(" / "));

/** Some things of the shop, for the first page. */
export const shelf = (many) => make("ul", { className: "shelf" }, GOODS["Item Shop"].slice(0, many).map(([name, code, prices]) =>
    make("li", {}, make("a", { href: "goods.html" }, thing(code), name), price(prices))));

/** Asks what is to be bought, and for whom, and buys it. With a nickname it is a gift. */
function order([name, group, prices, words], server, me) {
    const box = make("dialog", { className: "order", onclose: () => box.remove() }), choice = make("select", { name: "period", ariaLabel: "Period" },
        Object.entries(prices).map(([code, each]) => make("option", { value: code }, `${period(code)} - ${number(each)} TP`)));
    const to = make("input", { name: "to", placeholder: "Friend's nickname, for a gift", ariaLabel: "Friend's nickname, for a gift", oninput: () => said.disabled = said.hidden = !to.value });
    const said = make("input", { name: "message", placeholder: "Message", ariaLabel: "Message", maxLength: 60, disabled: true, hidden: true });
    const given = !group.startsWith("PM") && group.includes("HT");
    const form = make("form", {}, make("h2", {}, "Buy"), thing(group), make("div", {}, make("b", {}, name), make("p", {}, words), choice,
        given ? [to, said] : null,
        make("p", {}, `My TP: ${number(me.tp)}`)),
        make("footer", {}, button("Buy", null, { type: "submit", className: "green" }), button("Cancel", () => box.close())));
    form.onsubmit = trying(form, async () => {
        const { period: its, ...gift } = Object.fromEntries(new FormData(form));
        await server.ask(gift.to ? "gift" : "buy", { code: group + its, ...gift.to ? gift : {} });
        location.reload();
    });
    box.append(form);
    document.body.append(box);
    box.showModal();
}

async function start(main) {
    const { server, me } = await site, names = Object.keys(GOODS), list = make("ul", { className: "goods" });
    const mine = me && (me.items.length ? make("ul", { className: "things" }, me.items.slice(0, 6).map((item) =>
        make("li", {}, item.code ? thing(item.code) : null, itemName(item.name), make("small", {}, item.until ? `~ ${date(item.until)}` : "No limit"))))
        : make("p", {}, "You have no items in use."));
    const show = (at) => list.replaceChildren(...GOODS[names[at]].map((good) => make("li", {}, thing(good[1]), make("b", {}, good[0]), price(good[2]),
        make("span", {}, button("Buy", () => me ? order(good, server, me) : logIn())), make("p", {}, good[3]))));
    main.append(make("section", { className: "own" }, make("h2", {}, "My Items in Use", me ? make("small", {}, `My TP: ${number(me.tp)}`) : ""),
        me ? mine : make("p", {}, "Log in to see your items.")), make("div", { className: "over" }, choices(names, show, 1)), list);
    show(1);
}
if ($("main#goods")) start($("main"));
