// What the rankings are made of: the box of who is logged in, the three best, and the list with its search.

import { button, make, paging, table } from "./page.js";
import { logIn } from "./frame.js";

const ROWS = 10;

/** The own place; what is in it only who is logged in sees. */
export const own = (title, me, inside, closed = "Log in to see your ranking.") => make("section", { className: "own" }, make("h2", {}, title),
    me ? inside : button(closed, logIn, { className: "closed" }));

/** The three best: [[picture, name, lines]]. */
export const podium = (best) => make("ol", { className: "podium" }, best.map(([picture, name, ...lines], at) =>
    make("li", {}, make("b", { className: "place" }, `${at + 1}`), picture, make("strong", {}, name), lines.map((text) => make("span", {}, text)))));

/** A list with pages and a search for the names in it: cells tells the cells of one, without its place. */
export function ranked(heads, all, cells, search, left = "") {
    const place = make("div"), field = make("input", { type: "search", ariaLabel: search, maxLength: 40 });
    const numbered = all.map((one, at) => [at + 1, one]);
    function show(page) {
        const wanted = field.value.trim().toLowerCase();
        const found = numbered.filter(([, { name }]) => name.toLowerCase().includes(wanted));
        const shown = found.slice(ROWS * (page - 1), ROWS * page).map(([at, one]) => [at, ...cells(one)]);
        const list = table(["Rank", ...heads], shown, wanted ? "Nobody has this name." : undefined);
        list.classList.toggle("best", page === 1 && !wanted);
        place.replaceChildren(list, paging(Math.max(Math.ceil(found.length / ROWS), 1), page, show));
    }
    const form = make("form", { className: "search" }, make("label", {}, search, field), button("Search", null, { type: "submit" }));
    form.onsubmit = (event) => (event.preventDefault(), show(1));
    show(1);
    return [make("div", { className: "over" }, left, form), place];
}
