// The rankings: of players by 내공, day, Single Mode, speed, attack and wins, and of schools.

import { $$, button, make, month, number, table, tabs } from "./page.js";

export const KINDS = { elementary: "초등학교", middle: "중학교", high: "고등학교", university: "대학교" };
const GROUPS = ["초보 – 고수", "영웅 – 초인", "패왕 – 절대신"];
const TITLES = { rating: "내공", daily: "Today", marathon: "Marathon", forty: "40 Lines", ultra: "Ultra",
                 attack: "공속 Attack", speed: "평속 Speed", wins: "승수 Wins", all: "All schools", ...KINDS };
const SCHOOLS = ["all", ...Object.keys(KINDS)], FIGURES = ["attack", "speed", "wins"];

/** 61234 ms: 1:01.23 */
export const time = (ms) => `${Math.floor(ms / 60000)}:${(Math.floor(ms / 10) / 100 % 60).toFixed(2).padStart(5, "0")}`;

export const schoolsOf = (schools, kind) => kind !== "all" ? schools[kind] ?? []
    : Object.values(schools).flat().sort((one, other) => other.points - one.points || other.members - one.members);

/** The heads and the rows of a ranking; what is ranked is in the second column. */
export function ranking(ranks, name, group = 0) {
    const numbered = (rows) => rows.map((cells, at) => [at + 1, ...cells]);
    if (name === "rating") {
        return [["", "Nickname", "내공", "Grade", "Won", "Lost", "Rate"], numbered(ranks.rating.map((one) =>
            [one.name, number(one.rating), one.grade, one.wins, one.losses,
             `${Math.round(100 * one.wins / (one.wins + one.losses || 1))}%`]))];
    }
    if (name === "daily") return [["", "Nickname", "내공 won"], numbered(ranks.daily.map(([one, won]) => [one, number(won)]))];
    if (FIGURES.includes(name)) {
        return [["", "Nickname", name === "wins" ? "Wins" : "A minute"],
                numbered(ranks.figures[name][group].map(([one, value]) => [one, number(value, 1)]))];
    }
    if (SCHOOLS.includes(name)) {
        return [["", "School", "학교내공", "Players", "MVP"], numbered(schoolsOf(ranks.schools, name).map((one) =>
            [one.name, number(one.points, 2), one.members, one.best.join(", ")]))];
    }
    return [["", "Nickname", name === "forty" ? "Time" : "Score"], numbered(ranks.single[name].map(([one, best]) =>
        [one, name === "forty" ? time(best) : number(best)]))];
}

/** Fills a place for rankings: a tab for each of data-ranks, and the best, or data-most of them. */
function board(element, ranks, openSchool) {
    const { ranks: names, most } = element.dataset, all = names.split(" ");
    const place = make("div"), search = make("input", { type: "search", oninput: show });
    const [grouped, schools] = [FIGURES.includes(all[0]), SCHOOLS.includes(all[0])];
    let name = all[0], group = 0;

    function show() {
        const [heads, rows] = ranking(ranks, name, group);
        const wanted = search.value.trim().toLowerCase(), columns = most ? 3 : heads.length;
        const found = rows.filter(([, one]) => one.toLowerCase().includes(wanted)).slice(0, most).map((cells) => cells.slice(0, columns));
        if (SCHOOLS.includes(name)) {
            const list = schoolsOf(ranks.schools, name);
            for (const cells of found) {
                const school = list[cells[0] - 1];
                cells[1] = button(cells[1], () => openSchool(school.kind, school.name), { className: "link" });
            }
        }
        place.replaceChildren(table(heads.slice(0, columns), found.length ? found : [["", "Nobody yet"]]));
    }

    if (all.length > 1) element.append(tabs(all.map((each) => TITLES[each]), (at) => (name = all[at], show())));
    if (grouped) element.append(tabs(GROUPS, (at) => (group = at, show())));
    if (!most) element.append(make("label", {}, schools ? "School" : "Nickname", search));
    element.append(place);
    show();
}

/** The three best schools of each month that is over. */
function hall(element, past) {
    const months = Object.entries(past).map(([name, schools]) => make("section", {}, make("h2", { textContent: month(name) }), table(
        ["", "", "School", "학교내공", "MVP"],
        Object.keys(KINDS).flatMap((kind) => schools[kind].map((one, at) =>
            [["🥇", "🥈", "🥉"][at], KINDS[kind], one.name, number(one.points, 2), one.best.join(", ")])))));
    element.replaceChildren(...months.length ? months : [make("p", { textContent: "The first month is not over yet." })]);
}

export function showRanks(ranks, server) {
    async function openSchool(kind, name) {
        const place = document.querySelector("#students");
        location.hash = "#students";
        place.querySelector("h1 small").textContent = `${name}, ${KINDS[kind]}`;
        const list = place.querySelector("div");
        try {
            const { students } = await server.ask("students", { kind, name });
            list.replaceChildren(table(["", "Nickname", "For the school", "Grade", "내공"], students.map((one, at) =>
                [at < 3 && one.points ? `${at + 1} MVP` : at + 1, one.name, number(one.points, 2), one.grade, number(one.rating)])));
        } catch (wrong) {
            list.replaceChildren(make("p", { textContent: wrong.message }));
        }
    }

    for (const element of $$(".ranks")) board(element, ranks, openSchool);
    hall(document.querySelector("#hall div"), ranks.hall);
    document.querySelector("#school .month").textContent = month(ranks.month);
}
