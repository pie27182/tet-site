// The battle of the schools: this month, the hall of fame, and the own school.

import { $, KINDS, button, calendar, choices, date, link, make, month, note, number, popup, schoolsOf, table, trying } from "./page.js";
import "./frame.js";
import { own, podium, ranked } from "./lists.js";
import { cup } from "./pictures.js";
import { site } from "./server.js";

const { server, ranks, me } = await site, main = $("main"), place = make("div");
const names = { ...KINDS, all: "All" }, kinds = Object.keys(names);
const best = (schools) => podium(schools.slice(0, 3).map((one, at) => [cup(at + 1, one.kind), one.name, `School rating: ${number(one.points, 2)}`, `Members: ${one.members}`]));
const inside = (one) => make("a", { className: "view", href: `rankinschool.html?${new URLSearchParams({ kind: one.kind, name: one.name })}`, onclick: popup }, "View ranking");

const pages = {
    schoolrank() {
        const all = schoolsOf(ranks.schools, me?.school.kind), at = all.findIndex((one) => one.name === me?.school.name);
        const mine = me && (at < 0 ? make("p", {}, me.school.name || link("Register your school to take part.", "register.html"))
            : make("dl", {}, [["School", me.school.name], ["Rank", `No. ${at + 1}`], ["School rating", number(all[at].points, 2)], ["My rank in it", me.school.rank ? `No. ${me.school.rank}` : "–"]]
                .map(([name, value]) => make("div", {}, make("dt", {}, name), make("dd", {}, value)))));
        const show = (at) => {
            const schools = schoolsOf(ranks.schools, kinds[at]);
            place.replaceChildren(choices(Object.values(names), show, at), best(schools),
                ...ranked(["School", "School rating", "Members", "Ranking in the school"], schools, (one) => [one.name, number(one.points, 2), one.members, inside(one)], "School"));
        };
        const [, last] = calendar(ranks.month), its = month(ranks.month);
        main.append(make("p", { className: "period" }, make("b", {}, "Period"), `${its} 1 ~ ${its} ${last}`), own("My School's Ranking", me, mine), place,
            note("On the 1st of each month the best schools of the last month enter the Hall of Fame, the school ratings go back to 0, and a new battle begins."),
            note("Players who play in an abnormal way may be left out of the ranking."));
        show(0);
    },

    honor() {
        const months = Object.keys(ranks.hall).sort().reverse();
        const show = (at) => place.replaceChildren(...Object.entries(KINDS).map(([kind, name]) =>
            make("section", {}, make("h2", { className: "bar" }, name), ranks.hall[months[at]][kind].length ? best(ranks.hall[months[at]][kind]) : note("No school."))));
        main.append(place);
        if (!months.length) return place.append(make("p", { className: "nothing" }, "The first month is not over yet."));
        place.before(choices(months.map((each) => each.replace("-", ".")), show));
        show(0);
    },

    register() {
        const closed = me?.school.free * 1000 > Date.now();
        main.append(own("Register your school and join the School Battle!", me, me && make("p", {}, me.school.name
            ? `${me.school.name}, ${KINDS[me.school.kind] ?? ""}` : "You have no school yet. Search for your school and press Select."), "Log in to register your school."));
        if (closed) main.append(note(`You can choose another school from ${date(me.school.free)} on.`));
        const kind = make("select", { ariaLabel: "Kind of school" }, Object.entries(KINDS).map(([value, text]) => make("option", { value }, text)));
        const name = make("input", { type: "search", required: true, minLength: 2, maxLength: 40, ariaLabel: "School" });
        const form = make("form", { className: "search wide" }, kind, make("label", {}, "School", name), button("Search", null, { type: "submit" }));
        const list = make("div", {}, table(["School", "Kind", "Members", ""], [], "Search for your school."));
        const select = (one) => button("Select", trying(list, async () => {
            await server.ask("enrol", { kind: one.kind, name: one.name });
            location.href = "schoolrank.html";
        }), { disabled: !me || closed });
        form.onsubmit = trying(form, async () => {
            if (!server) throw new Error("no server answers now");
            const text = name.value.trim(), { schools } = await server.ask("schools", { text, kind: kind.value });
            const rows = schools.map((one) => [one.name, KINDS[one.kind], one.members, select(one)]);
            // a school that nobody is in yet is not known: it begins with the first who enters it
            if (!schools.some((one) => one.name.toLowerCase() === text.toLowerCase())) rows.push([text, KINDS[kind.value], "New", select({ kind: kind.value, name: text })]);
            list.replaceChildren(table(["School", "Kind", "Members", ""], rows));
        });
        main.append(form, list, note("Choose the school that you go to, or the one that you went to."), note("After that you cannot change your school for 30 days."));
    },
};
pages[main.id]();
