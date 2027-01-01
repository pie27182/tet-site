// Small things that every page needs.

import { medal } from "./pictures.js";
import { GRADES, gradeAt } from "./words.js";

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const asked = new URLSearchParams(globalThis.location?.search);

/** An element. What is a text in it stays a text, whoever wrote it. */
export function make(kind, values = {}, ...inside) {
    const element = Object.assign(document.createElement(kind), values);
    element.append(...inside.flat().filter((each) => each != null));
    return element;
}

export const link = (text, href, values = {}) => make("a", { href, ...values }, text);
/** Every button looks the same; the one that does what its place is for is green: the class is "button green". */
export const button = (text, onclick, values = {}) => make("button", { type: "button", className: "button", textContent: text, onclick, ...values });
export const note = (text) => make("p", { className: "note", textContent: text });

/** Buttons, of which one is pressed. */
export function choices(names, choose, pressed = 0, className = "choices") {
    const nav = make("nav", { className }, names.map((name, at) => button(name, () => press(at), { className: "" })));
    const mark = (at) => [...nav.children].forEach((each, its) => each.setAttribute("aria-pressed", its === at));
    const press = (at) => (mark(at), choose(at));
    mark(pressed);
    return nav;
}

export function table(heads, rows, nothing = "There is nothing yet.") {
    const line = (kind) => (cells) => make("tr", {}, cells.map((cell) => make(kind, {}, cell ?? "")));
    const body = rows.length ? rows.map(line("td")) : make("tr", {}, make("td", { colSpan: heads.length, className: "nothing" }, nothing));
    return make("table", {}, make("thead", {}, line("th")(heads)), make("tbody", {}, body));
}

/** First, Prev 10, 11 | 12 | 13, Next 10, Last: those that lead to another page. */
export function paging(pages, page, go) {
    if (pages < 2) return "";
    const first = page - (page - 1) % 10, to = (text, at) => button(text, () => go(at), { className: "" });
    return make("nav", { className: "paging" }, first > 1 ? [to("« First", 1), to("‹ Prev 10", first - 1)] : [],
        Array.from({ length: Math.min(10, pages - first + 1) }, (_, at) => at + first).map((at) =>
            button(at, () => go(at), { className: "number", ariaCurrent: at === page ? "page" : null })),
        first + 10 <= pages ? [to("Next 10 ›", first + 10), to("Last »", pages)] : []);
}

/** Runs what a button or a form does, and tells in it what is wrong. */
export const trying = (element, work) => async (event) => {
    event?.preventDefault();
    $$(".wrong", element).forEach((each) => each.remove());
    try {
        await work(event);
    } catch (wrong) {
        const text = wrong.message[0].toUpperCase() + wrong.message.slice(1);
        element.append(make("p", { className: "wrong", role: "alert", textContent: `${text}.` }));
    }
};

export const grade = (name) => make("span", { className: "grade" }, medal(name), GRADES[gradeAt(name)][1]);

export const number = (value, digits = 0) => value.toLocaleString("en", { maximumFractionDigits: digits });
export const rate = (wins, losses) => `${number(100 * wins / (wins + losses || 1), 1)}%`;
/** 2027.01.31 */
export const date = (seconds) => new Date(seconds * 1000).toLocaleDateString("sv").replaceAll("-", ".");
/** 61234 ms: 1:01.23 */
export const time = (ms) => `${Math.floor(ms / 60000)}:${(Math.floor(ms / 10) / 100 % 60).toFixed(2).padStart(5, "0")}`;
/** Which weekday a month begins with, 0 for Sunday, and how many days it has. */
export function calendar(text) {
    const [year, month] = text.split("-").map(Number);
    return [new Date(Date.UTC(year, month - 1, 1)).getUTCDay(), new Date(Date.UTC(year, month, 0)).getUTCDate()];
}
/** 2027-01: January */
export const month = (text) => new Date(`${text}-15`).toLocaleDateString("en", { month: "long" });
/** The months to choose from, the newest first. */
export function periods(months, show) {
    const field = make("select", { ariaLabel: "Period", onchange: () => show(field.value) }, months.map((value) => make("option", { value }, `${month(value)} ${value.slice(0, 4)}`)));
    return make("p", { className: "period" }, make("b", {}, "Period"), field);
}
export const KINDS = { high: "High School", middle: "Middle School", elementary: "Elementary School", university: "University" };
export const MODES = { marathon: "Marathon", forty: "40 Lines", ultra: "Ultra" };

export const schoolsOf = (schools, kind) => kind !== "all" ? schools[kind] ?? []
    : Object.values(schools).flat().sort((one, other) => other.points - one.points || other.members - one.members);

/** The points of a line through these values, null for none, in a box of 100 by 40. */
export function line(values, [low, high]) {
    return values.map((value, at) => value == null ? null
        : `${Math.round(100 * at / (values.length - 1))},${Math.round(37 - 34 * (value - low) / (high - low || 1))}`).filter(Boolean).join(" ");
}
