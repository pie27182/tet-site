// The pictures. Those of the game come from the game: the server has them, made of its owner's copy by tet-art, and
// they are in no repository. What belonged to the original site and not to the game is drawn here as it was there: the pictures of dots, the tip.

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
    heart: ["..###..###..", ".##########.", "############", "############", "############", ".##########.", "..########..", "...######...", "....####....",
            ".....##....."],
    smiley: ["...........##.", "..........####", "..........####", ".#######...##.", "#########..#..", "#########.#...", "##.###.##.....", "#########.....",
             "#########.....", "##.###.##.....", "###...###.....", "#########.....", ".#######......"],
    bars: ["......##..", "......##..", "....####..", "....####..", "##..######", "##########", "##########", "##########", "##########", "##########"],
    star: [".....#.....", ".....#.....", "....###....", "...#####...", "###########", ".#########.", "..#######..", "...#####...", "...#####...", "...#####...",
           "..###.###..", "..##...##..", "..#.....#.."],
    face: [".#######.", "#.#####.#", "##.###.##", "###.#.###", "####.####", "###.#.###", "##.###.##", "#.#####.#", ".#######."],
    piece: [".###......###", "#...#.....###", "#...#.....###", ".####..######", "...#...######", "....#..######", ".......######", ".......######",
            ".......######", "....#########", "....#########", "....#########"],
    flag: ["#........", "##.......", "#######..", "########.", "#####..##", "###......", "#........", "#........", "#........", "#........", "#........",
           "#........"],
    school: ["...........#............", "...........##...........", "...........###..........", "...........##...........", "...........#............",
             ".......##########.......", ".......##########.......", ".......####yy####.......", ".......###yyyy###.......", ".......###yyyy###.......",
             ".......####yy####.......", ".......##########.......", "########################", "########################", "########........########",
             "########........########", "########......y.########", "########.y...y..########", "########..yyy...########", "########...y....########"],
    points: ["....................yyy....", "....................###....", "....................###....", "....................###....",
             "....................###....", "................###.###....", "........###.....###.###....", "........###.....###.###....",
             "###.....###.###.###.###....", "###.....###.###.###.###....", "###.....###.###.###.###.###", "###.###.###.###.###.###.###",
             "###.###.###.###.###.###.###", "###.###.###.###.###.###.###"],
    stand: [".........yyyyyyyyy.........", ".........#########.........", ".........###ww####.........", ".........####w####.........",
            ".........####w####.........", ".........####w####.........", "wwwwwwwww####w####.........", "##################.........",
            "###www############ooooooooo", "#####w###############www###", "###www#################w###", "###w##################ww###",
            "###www#################w###", "#####################www###"],
    cup: ["..############..", "################", "#.############.#", "#.############.#", "#.############.#", ".##############.", "..############..",
          "...##########...", "....########....", ".....######.....", "......####......", ".......##.......", ".......##.......", "......####......",
          "..############.."],
    mvp: [".........#.........", ".........#.........", "........###........", "........###........", ".......#####.......", ".......#####.......",
          "###################", ".#################.", "..###############..", "...#############...", ".....#########.....", ".....#########.....",
          ".....#########.....", "....#####.#####....", "....####...####....", "...####.....####...", "...##.........##...", "...#...........#..."],
};
const COLOURS = { y: "#ffe600", w: "#8fe3f2", o: "#d29a6c" };
export const dots = (name, className = "") => {
    const rows = DOTS[name];
    return draw(`0 0 ${rows[0].length} ${rows.length}`, squares(rows, COLOURS), `dots ${className}`);
};

/** The cup of the first, second or third school, with its number. */
const NUMBERS = [[".yy", "yyy", ".yy", ".yy", ".yy", ".yy"], ["wwwwww", "....ww", "wwwwww", "ww....", "ww....", "wwwwww"],
                 ["oooooo", "....oo", "oooooo", "....oo", "....oo", "oooooo"]];
export function cup(place) {
    const number = NUMBERS[place - 1], left = place === 1 ? 6 : 5;
    const rows = DOTS.cup.map((row, y) => [...row].map((dot, x) => "ywo".includes(number[y - 2]?.[x - left] ?? " ") ? number[y - 2][x - left] : dot).join(""));
    return draw("0 0 16 15", squares(rows, COLOURS), "cup");
}

/** How a T goes into a gap, for the tip. */
export const spin = () => {
    const white = (x, y) => `<path fill="#c6e8f9" stroke="#e8f6fd" d="M${x}.5 ${y}.5h12v12h-12z"/>`;
    return draw("0 0 93 92", `<path fill="#5cb4dd" stroke="#8fcbe8" d="M.5.5h92v91H.5z"/><path fill="#7099ec" d="M40 1h13v6h13v13H53v13H40z"/>
        ${[[14, 52], [27, 52], [1, 65], [14, 65], [66, 65], [79, 65], [1, 78], [14, 78], [27, 78], [53, 78], [66, 78], [79, 78]].map((at) => white(...at)).join("")}
        <path fill="#8880ff" stroke="#7a72fa" d="M40.5 52.5h12v13h13v12h-13v13h-12z"/><path fill="#2aa2f5" d="M45 37h3v5h3l-4.5 5-4.5-5h3z"/>
        <path fill="none" stroke="#0a98ff" stroke-width="2.5" d="M55 53.5q6 .5 6.5 6M38 89q-6-.5-6.5-6"/><path fill="#0a98ff" d="M58 59h7l-3.5 5zM28 83h7l-3.5-5z"/>`, "spin");
};

// ---- From the game

const SHEETS = { blocks: "blocks-22", grades: "site/grades", "grades-small": "site/grades-small" };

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
