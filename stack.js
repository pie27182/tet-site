// The blocks below the menu. On the original's first page pieces fell there and filled lines, in Flash; these are its
// pieces in its order, and its look.

const COLOURS = {       // light, dark, edge
    b: ["#026bdd", "#025ff1", "#0a4db4"], r: ["#fe235b", "#ec0d46", "#bf0a35"], p: ["#bf2dff", "#a820f2", "#8a22bd"],
    o: ["#ff6d02", "#ff5502", "#e63c00"], y: ["#ffd302", "#ffba02", "#f08a10"], g: ["#6bd602", "#50c702", "#37980f"],
    c: ["#23bfeb", "#02afe6", "#1a83c6"] };

/** Colour and column of a piece, and its rows from above. */
const START = ["b0 x../xxx", "r2 xx./.xx", "p4 .x/xx/.x", "o6 x./x./xx", "c10 xxxx", "g8 .xx/xx.", "y7 xx/xx", "p14 .x./xxx",
               "o12 ..x/xxx", "y19 xx/xx", "b21 x../xxx", "c24 xxxx", "p24 .x./xxx", "g22 .xx/xx."];
const NEXT = ["o11 xxx/x..", "b7 xxx/..x", "g3 .xx/xx.", "r16 xx./.xx", "y20 xx/xx", "p0 xxx/.x.", "b16 xxx/..x", "r10 .x/xx/x.",
              "p14 xxx/.x.", "c7 xxxx", "p26 .x/xx/.x", "b17 xxx/..x", "y12 xx/xx", "c14 xxxx", "p14 .x./xxx", "g25 .xx/xx.",
              "b4 xxx/..x", "o6 x./x./xx", "g23 .xx/xx.", "b22 xx/x./x.", "c10 xxxx", "g8 .xx/xx.", "b0 x../xxx", "y7 xx/xx",
              "b1 xxx/..x", "o12 ..x/xxx", "b0 x../xxx", "r2 xx./.xx"];
const SIDES = { left: ["c2 xxxx", "g0 .xx/xx."], right: ["c0 xxxx", "r3 xx./.xx", "y6 xx/xx"] };
const WIDE = 28, EVERY = 3000, LANDS = 550;

/** A piece as it lies on the others. A cell is its column and its height above the ground. */
export function land(pieces, text) {
    const [, colour, column, rows] = text.match(/^(\w)(\d+) (.+)$/), lines = rows.split("/");
    const cells = lines.flatMap((line, y) => [...line].flatMap((cell, x) => cell === "x" ? [[Number(column) + x, lines.length - 1 - y]] : []));
    const top = (x) => Math.max(-1, ...pieces.flatMap((piece) => piece.cells).filter((cell) => cell[0] === x).map((cell) => cell[1]));
    const ground = Math.max(...cells.map(([x, y]) => top(x) + 1 - y));
    return { colour, cells: cells.map(([x, y]) => [x, y + ground]) };
}

/** Takes the full lines out of the pieces; what was above them comes down. Returns the pieces that changed. */
export function clear(pieces, wide = WIDE) {
    const all = pieces.flatMap((piece) => piece.cells.map((cell) => cell[1]));
    const full = [...new Set(all)].filter((y) => all.filter((each) => each === y).length === wide);
    const changed = full.length ? pieces.filter((piece) => piece.cells.some(([, y]) => y >= Math.min(...full))) : [];
    for (const piece of changed) {
        piece.cells = piece.cells.filter(([, y]) => !full.includes(y)).map(([x, y]) => [x, y - full.filter((each) => each < y).length]);
    }
    return changed;
}

/** Draws a piece, from its cells: the edge around it, thin lights between its cells. */
function draw(piece, name) {
    const [light, dark, edge] = COLOURS[piece.colour], has = (x, y) => piece.cells.some((cell) => cell[0] === x && cell[1] === y);
    const lines = (sides) => piece.cells.flatMap(([x, y]) => sides(x, -1 - y, y)).join("");
    piece.shape.innerHTML = `<linearGradient id="${name}" x2=".55" y2="1"><stop offset=".56" stop-color="${light}"/><stop offset=".56" stop-color="${dark}"/></linearGradient>
        <path fill="url(#${name})" d="${lines((x, top) => `M${x} ${top}h1v1h-1z`)}"/>
        <path stroke="#fff" stroke-opacity=".35" stroke-width=".06" d="${lines((x, top, y) => [has(x + 1, y) ? `M${x + 1} ${top + 0.1}v.8` : "", has(x, y - 1) ? `M${x + 0.1} ${top + 1}h.8` : ""])}"/>
        <path stroke="${edge}" stroke-width=".09" stroke-linecap="square" d="${lines((x, top, y) => [has(x - 1, y) ? "" : `M${x + 0.04} ${top + 0.04}v.92`, has(x + 1, y) ? "" : `M${x + 0.96} ${top + 0.04}v.92`,
            has(x, y + 1) ? "" : `M${x + 0.04} ${top + 0.04}h.92`, has(x, y - 1) ? "" : `M${x + 0.04} ${top + 0.96}h.92`])}"/>`;
}

const make = (name) => document.createElementNS("http://www.w3.org/2000/svg", name);
let drawn = 0;
function field(className, wide, high) {
    const svg = make("svg"), pieces = [];
    svg.setAttribute("class", `stack ${className}`);
    svg.setAttribute("viewBox", `0 ${-high} ${wide} ${high}`);
    svg.setAttribute("aria-hidden", "true");
    const add = (text) => {
        const piece = land(pieces, text);
        piece.shape = svg.appendChild(make("g"));
        draw(piece, `piece${drawn += 1}`);
        pieces.push(piece);
    };
    return { svg, pieces, add };
}

/** The pieces at both ends of the menu, on all pages but the first. */
export const sides = () => Object.entries(SIDES).map(([name, texts]) => {
    const { svg, add } = field(name, name === "left" ? 6 : 8, 2);
    texts.forEach(add);
    return svg;
});

/** The pieces that fall, on the first page. After the last one they begin again. */
export function falling() {
    const { svg, pieces, add } = field("falling", WIDE, 7);
    let next = 0;
    const step = () => {
        if (next < NEXT.length) add(NEXT[next]);
        else {
            pieces.splice(0).forEach((piece) => piece.shape.remove());
            START.forEach(add);
        }
        next = (next + 1) % (NEXT.length + 1);
        setTimeout(() => clear(pieces).forEach((piece) => draw(piece, `piece${drawn += 1}`)), LANDS);
    };
    START.forEach(add);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(step, EVERY);
    return svg;
}
