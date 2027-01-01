// The pictures, which are drawn here: pictures of dots, medals of the grades, things of the shop.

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

const DIGITS = { 1: [".#.", "##.", ".#.", ".#.", "###"], 2: ["##.", "..#", ".#.", "#..", "###"], 3: ["##.", "..#", ".#.", "..#", "##."] };
/** A cup of dots with a 1, 2 or 3 in it. */
export function cup(place) {
    const digit = squares(DIGITS[place]), colour = ["#fff26b", "#d9f4ff", "#ffc18a"][place - 1];
    const body = ["###########", "###########", "#.#######.#", "#.#######.#", "#.#######.#", "##.#####.##", "....###....", ".....#.....", "...#####..."];
    return draw("-2 -3 15 15", `<path fill="#00405f" d="M-2-3h15v15h-15z"/><g color="#0a76a6">${squares(body)}</g>
        <g color="${colour}" transform="translate(4 .6)">${digit}</g>`, "cup");
}

const METALS = { bronze: ["#f0bd7c", "#a4662d"], silver: ["#ffffff", "#a9b4bd"], gold: ["#fff3a0", "#e59a12"],
                 green: ["#c4f59a", "#2b9a1c"], blue: ["#b9ecff", "#1279d6"], pink: ["#ffd3f5", "#a03ec0"] };
const point = (radius, turn) => `${(radius * Math.sin(turn)).toFixed(2)},${(-radius * Math.cos(turn)).toFixed(2)}`;
const star = (points, inner) => `<polygon points="${Array.from({ length: 2 * points },
    (_, at) => point(at % 2 ? inner : 9.5, Math.PI * at / points)).join(" ")}"/>`;
const SHAPES = { disc: '<circle r="8"/>', diamond: '<polygon points="0,-9.5 9.5,0 0,9.5 -9.5,0"/>', star: star(5, 4.8), sun: star(8, 6.2) };

/** What the medal of each grade is: its form, its metal, and how many of them. */
const MEDALS = [["disc", "bronze", 1], ...["bronze", "silver", "gold"].flatMap((metal) => [1, 2, 3].map((many) => ["disc", metal, many])),
                ...["bronze", "silver", "gold"].flatMap((metal) => [1, 2, 3].map((many) => ["diamond", metal, many])),
                ...[1, 2, 3].map((many) => ["star", "gold", many]), ...["bronze", "green", "blue", "pink"].map((metal) => ["sun", metal, 1])];

/** The medal of a grade, by its name or by a rating. */
export function medal(grade, big = false) {
    const at = gradeAt(grade), [shape, metal, many] = MEDALS[at], [light, dark] = METALS[metal];
    const all = Array.from({ length: many }, (_, its) => `<g transform="translate(${16 + 3.4 * (its - (many - 1) / 2)} 20)" fill="${light}" stroke="${dark}"
        stroke-width="1.4">${SHAPES[shape]}<circle r="3.6" fill="none"/></g>`).join("");
    const svg = draw("0 0 32 32", `${big ? '<path fill="#ffc21a" d="M0 0h32v32H0z"/><path fill="#ffb000" d="M32 0v32H0z"/>' : ""}
        <path fill="${shape === "sun" ? "#343a78" : "#ef6a4b"}" d="M7 0h6l5 12h-5zM25 0h-6l-5 12h5z"/>${all}`, big ? "medal big" : "medal");
    svg.setAttribute("aria-label", GRADES[at][1]);
    svg.setAttribute("aria-hidden", "false");
    svg.setAttribute("role", "img");
    return svg;
}

/** The things of the shop: what is written above, the colours of the frame and the ground, and a picture of squares. */
const COLOURS = { k: "#1d2733", w: "#ffffff", r: "#e33a2c", o: "#ff9a1f", y: "#ffe14a", g: "#5cc21c", b: "#1e86d8", p: "#8c5cf0", s: "#b9c6cf" };
const THINGS = {
    hold: ["HOLD", "#2f8a12", "#d8f3c4", [".g....g.", ".gg..gg.", "..gggg..", "..gggg..", ".gg..gg.", ".g....g."]],
    next: ["NEXT", "#1565b4", "#d6ecfb", ["....rr..", "....rr..", "..rrrr..", "..rrrr..", "..rr....", "..rr...."]],
    host: ["HOST", "#c4710c", "#fff0c2", [".y.yy.y.", ".yyyyyy.", ".oooooo.", ".yyyyyy."]],
    plus: ["PLUS", "#b3231a", "#ffe0da", ["...rr...", "...rr...", ".rrrrrr.", ".rrrrrr.", "...rr...", "...rr..."]],
    club: ["30 DAYS", "#2f8a12", "#fff3b0", ["wwwwwwww", "wkwwwwkw", "wwkwwkww", "wwwkkwww", "wwwwwwww"]],
    royal: ["30 DAYS", "#5a35b8", "#e9defc", ["y..yy..y", "yy.yy.yy", "yyyyyyyy", "ryybbyyr", "yyyyyyyy"]],
    pack: ["SUPER", "#b3231a", "#ffe9a8", ["..r..r..", "...rr...", "ooowwooo", "ooowwooo", "ooowwooo", "ooowwooo"]],
    lock: ["ROOM", "#46617a", "#dde7ee", ["..ssss..", ".s....s.", ".s....s.", ".oooooo.", ".ookkoo.", ".oooooo."]],
    ladder: ["LADDER", "#0f7f8c", "#d5f4f5", [".o....o.", ".oooooo.", ".o....o.", ".oooooo.", ".o....o.", ".oooooo."]],
    name: ["NAME", "#5a35b8", "#e9defc", ["......kk", ".....kyk", "....kyk.", "...kyk..", "..kyk...", "..kk...."]],
    time: ["x 2", "#c4710c", "#fff0c2", ["..kkkk..", ".kwwkwk.", ".kwwkwk.", ".kwwkkk.", ".kwwwwk.", "..kkkk.."]],
    hammer: ["HAMMER", "#46617a", "#dde7ee", [".ssssss.", ".ssssss.", "...oo...", "...oo...", "...oo...", "...oo..."]],
    one: ["+1000", "#2f8a12", "#d8f3c4", ["...oo...", "..oooo..", ".oooooo.", "...oo...", "...oo...", "...oo..."]],
    two: ["+2000", "#1565b4", "#d6ecfb", ["...rr...", "..rrrr..", ".rrrrrr.", "..oooo..", ".oooooo.", "...oo..."]],
    zero: ["RATING", "#a3307e", "#ffd3ec", ["kkkkkkkk", "kwwkkwwk", "kwwkkwwk", "kwwkkwwk", "kkkkkkkk"]],
    eraser: ["RECORD", "#b3231a", "#ffe0da", [".....bb.", "....bbbb", "...bbbb.", "..wwbb..", ".wwww...", "..ww...."]],
};
export function thing(name) {
    const [words, frame, ground, rows] = THINGS[name];
    return draw("0 0 93 85", `<path fill="${frame}" d="M0 0h93v85H0z"/><path fill="none" stroke="#ffd84a" stroke-width="2" d="M4 4h85v77H4z"/>
        <path fill="${ground}" d="M9 20h75v57H9z"/><text x="46.5" y="16.5" text-anchor="middle">${words}</text>
        <g transform="translate(22.5 ${48.5 - 3 * rows.length}) scale(6)">${squares(rows, COLOURS, 1)}</g>`, "thing");
}

const MINOS = { r: "#f2203f", o: "#ff6a00", y: "#ffc800", g: "#63c900", c: "#1fb2e4", b: "#0a5fe0", p: "#a62bf2" };
/** Blocks that have fallen, a letter for the colour of each. */
export const stack = (rows, className) => draw(`0 0 ${rows[0].length} ${rows.length}`, rows.flatMap((row, y) => [...row].map((letter, x) => letter === "." ? ""
    : `<path fill="${MINOS[letter]}" d="M${x} ${y}h1v1h-1z"/><path fill="#fff" opacity=".22" d="M${x} ${y}h1l-1 1z"/><path fill="none" stroke="#000" stroke-opacity=".25"
        stroke-width=".06" d="M${x} ${y}h1v1h-1z"/>`)).join(""), className);
