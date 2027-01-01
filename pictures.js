// The pictures. The server has them: tet-art makes them of its owner's copy of the game, and of the original web site.
// They are in no repository. Without them the pages have only their colours and words.

import { site } from "./server.js";
import { GRADES, gradeAt } from "./words.js";

const SHEETS = { blocks: "blocks-22", "grades-small": "site/grades-small" };

/** Where the game's pictures are, as soon as it is known: at the server that answered last, or that answers now. */
const game = async () => {
    const address = sessionStorage.getItem("server") ?? (await site).server?.address;
    return address && ((name) => new URL(`/game/${name}.webp`, address).href);
};
/** The pieces of the original site are what the style asks for, each as --p- and its name. */
const pieces = () => new Set([...document.styleSheets].flatMap((sheet) => [...sheet.cssRules].flatMap((rule) => rule.cssText.match(/--p-[\w-]+/g) ?? [])));

if (globalThis.document) {
    game().then((at) => {
        if (!at) return;
        const root = document.documentElement, set = (name, file) => root.style.setProperty(name, `url("${at(file)}")`), first = new Image();
        Object.entries(SHEETS).forEach(([name, file]) => set(`--${name}`, file));
        first.onload = () => {
            pieces().forEach((name) => set(name, `site/${name.slice("--p-".length)}`));
            root.classList.add("pieces");               // from now on words that are in a picture need no others
        };
        first.src = at("site/band");
    });
}

/** A piece of a sheet; the style says how large one is. */
function cut(className, x, name = "") {
    const piece = document.createElement("i");
    piece.className = className;
    piece.style.setProperty("--x", x);
    if (name) [piece.role, piece.ariaLabel] = ["img", name];
    return piece;
}

/** The medal of a grade, by its name or by a rating. */
export const medal = (grade, big = false) => cut(big ? "medal big" : "medal", gradeAt(grade), GRADES[gradeAt(grade)][1]);

/** A picture that is a file of its own; without it there are its words, or only its place. */
export function picture(name, className = "", alt = "") {
    const image = Object.assign(document.createElement("img"), { className, alt });
    image.onerror = () => alt ? image.replaceWith(Object.assign(document.createElement("b"), { textContent: alt })) : image.classList.add("gone");
    game().then((at) => at ? image.src = at(name) : image.onerror());
    return image;
}

/** A thing of the shop, an emblem or a title, by the code of its product or its own. */
export const thing = (code) => picture(`site/items/${/^P[MP]/.test(code) ? code.slice(0, 10) : `T${code.match(/\d{5}/)}`}`, "thing");

/** The block that brings an item, by the item's number. */
export const block = (item) => cut("block", 16 + item);
