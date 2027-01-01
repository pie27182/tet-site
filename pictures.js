// The pictures. Those of the game come from the game: the server has them, made of its owner's copy by tet-art, and
// they are in no repository. Only what the game has not is drawn here: the original site's pictures of dots.

import { site } from "./server.js";
import { GRADES, gradeAt } from "./words.js";

function draw(box, inside, className = "") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", box);
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = inside;                 // only ever what is in this file
    return svg;
}

/** Squares in rows; a letter that is not among the colours has the colour of the text. */
const squares = (rows, colours = {}, size = 0.84) => rows.flatMap((row, y) => [...row].map((letter, x) => letter === "." ? ""
    : `<rect x="${x}" y="${y}" width="${size}" height="${size}" ${colours[letter] ? `fill="${colours[letter]}"` : 'fill="currentColor"'}/>`)).join("");

const DOTS = {
    heart: [".##...##.", "####.####", "#########", "#########", ".#######.", "..#####..", "...###...", "....#...."],
    smiley: ["..#####..", ".#######.", "##.###.##", "##.###.##", "#########", "##.###.##", "###...###", ".#######.", "..#####.."],
    bars: [".....#...", ".....#..#", "..#..#..#", "..##.#..#", "#.##.#..#", "#.##.##.#", "#.#######", "#########"],
    star: ["....#....", "....#....", "...###...", "#########", ".#######.", "..#####..", "..#####..", ".##...##.", ".#.....#."],
    question: [".####.", "##..##", "....##", "...##.", "..##..", "......", "..##.."],
    piece: [".......####", ".......####", ".......####", "##.....####", "##.....####", "....#######", "....#######", "....#######"],
    flag: ["#.........", "####......", "#######...", "##########", "#######...", "####......", "#.........", "#........."],
    school: [".....yy.....", ".....##.....", "....####....", "...##yy##...", "..###yy###..", "############", "##.######.##", "####.yy.####", "####.yy.####"],
    points: [".........y..", ".........#..", ".........#..", "...#.....#..", ".#.#..#..#..", ".#.#.##..#..", ".#.#.##.###.", "############"],
    stand: [".....yyyy...", ".....####...", ".wwww####...", ".########...", ".########ooo", ".###########", ".###########"],
    cup: ["..########..", "..########..", "###..yy..###", "#.#.yyy..#.#", "#.#..yy..#.#", "###..yy..###", "..#.yyyy.#..", "...######...", ".....##.....", "...######..."],
};
export const dots = (name, className = "") => {
    const rows = DOTS[name];
    return draw(`0 0 ${rows[0].length} ${rows.length}`, squares(rows, { y: "#ffd800", w: "#d9f4ff", o: "#ffb26b" }), `dots ${className}`);
};

// ---- From the game

const KINDS = ["elementary", "middle", "high", "university"];       // as their cups are, from above
const SHEETS = { blocks: "blocks-22", grades: "site/grades", "grades-small": "site/grades-small", cups: "site/cups" };

/** Where the game's pictures are, as soon as it is known: at the server that answered last, or that answers now. */
const game = async () => {
    const address = sessionStorage.getItem("server") ?? (await site).server?.address;
    return address && ((name) => new URL(`/game/${name}.webp`, address).href);
};
if (globalThis.document) {
    game().then((at) => at && Object.entries(SHEETS).forEach(([name, file]) =>
        document.documentElement.style.setProperty(`--${name}`, `url("${at(file)}")`)));
}

/** A piece of a sheet; the style says how large one is. */
function cut(className, x, y = 0, name = "") {
    const piece = document.createElement("i");
    piece.className = className;
    piece.style.setProperty("--x", x);
    piece.style.setProperty("--y", y);
    if (name) [piece.role, piece.ariaLabel] = ["img", name];
    return piece;
}

/** The medal of a grade, by its name or by a rating. */
export const medal = (grade, big = false) => cut(big ? "medal big" : "medal", gradeAt(grade), 0, GRADES[gradeAt(grade)][1]);
/** The cup of the first, second or third school of a kind. */
export const cup = (place, kind) => cut("cup", place - 1, KINDS.indexOf(kind), `Cup ${place}`);

/** A picture that is a file of its own; without it there are its words, or only its place. */
export function picture(name, className = "", alt = "") {
    const image = Object.assign(document.createElement("img"), { className, alt });
    image.onerror = () => alt ? image.replaceWith(Object.assign(document.createElement("b"), { textContent: alt })) : image.classList.add("gone");
    game().then((at) => at ? image.src = at(name) : image.onerror());
    return image;
}

/** A thing of the shop, an emblem or a title, by the code of its product or its own. */
export const thing = (code) => picture(`site/items/${/^P[MP]/.test(code) ? code.slice(0, 10) : `T${code.match(/\d{5}/)}`}`, "thing");

/** Blocks as they lie in the field, a letter for each. */
const BLOCKS = { r: 1, o: 2, y: 3, g: 4, c: 5, b: 6, p: 7, x: 15 };
export function blocks(rows, className) {
    const field = document.createElement("div");
    field.className = `blocks ${className}`;
    field.ariaHidden = "true";
    field.style.setProperty("--wide", rows[0].length);
    field.append(...rows.flatMap((row) => [...row].map((letter) => letter === "." ? document.createElement("b") : cut("", BLOCKS[letter]))));
    return field;
}
/** The block that brings an item, by the item's number. */
export const block = (item) => cut("block", 16 + item);
