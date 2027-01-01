// Small things that every part of the page needs.

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** An element. What is a text in it stays a text, whoever wrote it. */
export function make(kind, values = {}, ...inside) {
    const element = Object.assign(document.createElement(kind), values);
    element.append(...inside.filter((each) => each != null));
    return element;
}

export const button = (text, onclick, values = {}) => make("button", { type: "button", textContent: text, onclick, ...values });

/** A row of buttons, of which one is pressed. */
export function tabs(names, choose, pressed = 0) {
    const nav = make("nav", {}, ...names.map((name, at) => button(name, () => press(at))));
    const mark = (at) => [...nav.children].forEach((each, its) => each.setAttribute("aria-pressed", its === at));
    const press = (at) => (mark(at), choose(at));
    mark(pressed);
    return nav;
}

export function table(heads, rows) {
    const line = (kind) => (cells) => make("tr", {}, ...cells.map((cell) => make(kind, {}, cell ?? "")));
    return make("table", {}, make("thead", {}, line("th")(heads)), make("tbody", {}, ...rows.map(line("td"))));
}

export const number = (value, digits = 0) => value.toLocaleString("en", { maximumFractionDigits: digits });
export const date = (seconds) => new Date(seconds * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
/** 2027-01: January 2027 */
export const month = (text) => new Date(`${text}-15`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
