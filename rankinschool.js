// A small window: the ranking in a school.

import { $, KINDS, asked, grade, make, month, number, table } from "./page.js";
import { site } from "./server.js";

const { server, ranks } = await site, kind = asked.get("kind"), name = asked.get("name"), list = make("div");
const at = (ranks.schools[kind] ?? []).findIndex((one) => one.name === name), school = ranks.schools[kind]?.[at];
const fact = (text, value) => make("div", {}, make("dt", {}, text), make("dd", {}, value));

async function show(its) {
    const { students } = await server.ask("students", { kind, name, month: its }).catch(() => ({ students: [] }));
    const rows = students.map((one, place) => [place + 1, one.name, grade(one.grade), number(one.points, 2), place < 3 && one.points ? "MVP" : ""]);
    list.replaceChildren(table(["Rank", "Nickname", "Grade", "For the school", ""], rows));
}

const months = [ranks.month, ...Object.keys(ranks.hall).sort().reverse()];
const period = make("select", { ariaLabel: "Period", onchange: () => show(period.value) }, months.map((value) => make("option", { value }, `${month(value)} ${value.slice(0, 4)}`)));
document.title = `${name} - Tetris`;
$("main").append(make("h1", {}, "School Ranking"), make("section", { className: "yellow" }, make("h2", {}, name, make("small", {}, KINDS[kind] ?? "")),
    make("dl", {}, fact("Rank", at < 0 ? "–" : `No. ${at + 1}`), fact("School rating", number(school?.points ?? 0, 2)), fact("Members", school?.members ?? 0))),
    make("p", { className: "period" }, make("b", {}, "Period"), period), list, make("p", { className: "close" }, make("button", { onclick: () => close() }, "Close")));
if (server) show(ranks.month);
