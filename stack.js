// The blocks below the menu. On the original's first page pieces fell there and filled lines, in Flash; these are its
// pieces in its order.

/** The turned pieces, in the order of their pictures in the sheet. */
const SHAPES = ["xx/xx", "xxxx", "x/x/x/x", "x./x./xx", "..x/xxx", "xx/.x/.x", "xxx/x..", "x../xxx", "xxx/..x", ".x/.x/xx", "xx/x./x.",
                ".x./xxx", ".x/xx/.x", "x./xx/x.", "xxx/.x.", "xx./.xx", ".x/xx/x.", ".xx/xx.", "x./xx/.x"];

/** Column of a piece, and its rows from above. */
const START = ["0 x../xxx", "2 xx./.xx", "4 .x/xx/.x", "6 x./x./xx", "10 xxxx", "8 .xx/xx.", "7 xx/xx", "14 .x./xxx",
               "12 ..x/xxx", "19 xx/xx", "21 x../xxx", "24 xxxx", "24 .x./xxx", "22 .xx/xx."];
const NEXT = ["11 xxx/x..", "7 xxx/..x", "3 .xx/xx.", "16 xx./.xx", "20 xx/xx", "0 xxx/.x.", "16 xxx/..x", "10 .x/xx/x.",
              "14 xxx/.x.", "7 xxxx", "26 .x/xx/.x", "17 xxx/..x", "12 xx/xx", "14 xxxx", "14 .x./xxx", "25 .xx/xx.",
              "4 xxx/..x", "6 x./x./xx", "23 .xx/xx.", "22 xx/x./x.", "10 xxxx", "8 .xx/xx.", "0 x../xxx", "7 xx/xx",
              "1 xxx/..x", "12 ..x/xxx", "0 x../xxx", "2 xx./.xx"];
const SIDES = { left: ["2 xxxx", "0 .xx/xx."], right: ["0 xxxx", "3 xx./.xx", "6 xx/xx"] };
const WIDE = 28, EVERY = 3000, LANDS = 550;

/** A piece as it lies on the others. A cell is its column and its height above the ground, and where in the picture it is. */
export function land(pieces, text) {
    const [column, rows] = text.split(" "), lines = rows.split("/");
    const cells = lines.flatMap((line, y) => [...line].flatMap((cell, x) => cell === "x" ? [[Number(column) + x, lines.length - 1 - y, x, y]] : []));
    const top = (x) => Math.max(-1, ...pieces.flatMap((piece) => piece.cells).filter((cell) => cell[0] === x).map((cell) => cell[1]));
    const ground = Math.max(...cells.map(([x, y]) => top(x) + 1 - y));
    return { shape: SHAPES.indexOf(rows), cells: cells.map(([x, y, ...its]) => [x, y + ground, ...its]) };
}

/** Takes the full lines out of the pieces; what was above them comes down. Returns the pieces that changed. */
export function clear(pieces, wide = WIDE) {
    const all = pieces.flatMap((piece) => piece.cells.map((cell) => cell[1]));
    const full = [...new Set(all)].filter((y) => all.filter((each) => each === y).length === wide);
    const changed = full.length ? pieces.filter((piece) => piece.cells.some(([, y]) => y >= Math.min(...full))) : [];
    for (const piece of changed) {
        piece.cells = piece.cells.filter(([, y]) => !full.includes(y)).map(([x, y, ...its]) => [x, y - full.filter((each) => each < y).length, ...its]);
    }
    return changed;
}

const make = (name, className = "") => Object.assign(document.createElement(name), { className });

function draw({ shape, cells, box }) {
    box.replaceChildren(...cells.map(([x, y, left, top]) => {
        const cell = make("i");
        cell.style.cssText = `--x: ${x}; --y: ${y}; --left: ${4 * shape + left}; --top: ${top}`;
        return cell;
    }));
}

function field(className) {
    const element = make("div", `stack ${className}`), pieces = [];
    element.ariaHidden = "true";
    const add = (text) => {
        const piece = land(pieces, text);
        piece.box = element.appendChild(make("div"));
        draw(piece);
        pieces.push(piece);
    };
    return { element, pieces, add };
}

/** The pieces at both ends of the menu, on all pages but the first. */
export const sides = () => Object.entries(SIDES).map(([name, texts]) => {
    const { element, add } = field(name);
    texts.forEach(add);
    return element;
});

/** The pieces that fall, on the first page. After the last one they begin again. */
export function falling() {
    const { element, pieces, add } = field("falling");
    let next = 0;
    const step = () => {
        if (next < NEXT.length) add(NEXT[next]);
        else {
            pieces.splice(0).forEach((piece) => piece.box.remove());
            START.forEach(add);
        }
        next = (next + 1) % (NEXT.length + 1);
        setTimeout(() => clear(pieces).forEach(draw), LANDS);
    };
    START.forEach(add);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(step, EVERY);
    return element;
}
