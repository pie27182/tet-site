// Who is logged in, and the own page: attendance, school, family, things.

import { $, button, date, make, month, number, table } from "./page.js";
import { trying } from "./boards.js";
import { KINDS } from "./ranks.js";

/** Which weekday a month begins with, 0 for Monday, and how many days it has. */
export function calendar(text) {
    const [year, its] = text.split("-").map(Number);
    return [(new Date(Date.UTC(year, its - 1, 1)).getUTCDay() + 6) % 7, new Date(Date.UTC(year, its, 0)).getUTCDate()];
}

/** The points of a line through these values, null for none, in a box of 100 by 24. */
export function line(values, [low, high]) {
    return values.map((value, at) => value == null ? null
        : `${Math.round(100 * at / (values.length - 1))},${Math.round(22 - 20 * (value - low) / (high - low || 1))}`).filter(Boolean).join(" ");
}

function graph(values, bounds) {
    const [svg, path] = ["svg", "polyline"].map((kind) => document.createElementNS("http://www.w3.org/2000/svg", kind));
    svg.setAttribute("viewBox", "0 0 100 24");
    path.setAttribute("points", line(values, bounds));
    svg.append(path);
    return svg;
}

export class Me {
    constructor(server, changed) {
        [this.server, this.changed] = [server, changed];
    }

    async start() {
        if (this.server.session) {
            try {
                return this.show((await this.server.ask("me")).me);
            } catch {
                // it has ended
            }
        }
        this.show(null);
    }

    show(me) {
        this.member(me);
        const place = $("#me > div");
        if (!me) return place.replaceChildren(make("p", { textContent: "Log in above to see your page." }));
        place.replaceChildren(this.attendance(me), this.school(me), this.family(me), this.things(me));
    }

    /** The box in the red band. */
    member(me) {
        const place = $("#member");
        if (me) {
            place.replaceChildren(make("p", {}, make("b", { textContent: me.name }), ` ${me.grade}, 내공 ${number(me.rating)}`),
                make("p", {}, make("a", { href: "#me", textContent: "My page" })),
                button("Log out", trying(place, async () => {
                    await this.server.ask("log out").catch(() => {});
                    this.server.keep("");
                    this.show(null);
                    this.changed();
                })));
            return;
        }
        const field = (name, type, autocomplete, label) => make("input", { name, type, autocomplete, required: true, placeholder: label, ariaLabel: label });
        const form = make("form", {}, field("name", "text", "username", "Account"), field("password", "password", "current-password", "Password"),
                          button("Log in", null, { type: "submit" }));
        form.onsubmit = trying(form, async () => {
            this.show((await this.server.ask("log in", Object.fromEntries(new FormData(form)))).me);
            this.changed();
        });
        place.replaceChildren(form, make("p", { textContent: "The account of the game. New? Press Game start." }));
    }

    /** Sends something, and shows the page as it is then. */
    doing(element, op, words) {
        return trying(element, async () => this.show((await this.server.ask(op, words())).me));
    }

    attendance({ attendance: { month: its, days, stamps, gifts } }) {
        const [first, length] = calendar(its), element = make("section");
        const cells = Array.from({ length }, (_, at) => make("li", { textContent: at + 1, className: days.includes(at + 1) ? "there" : "" }));
        cells[0].style.gridColumnStart = first + 1;
        element.append(make("h2", { textContent: `출석 Attendance, ${month(its)}` }),
            make("p", { textContent: `${days.length} ${days.length === 1 ? "day" : "days"} with a game, ${stamps} T-${stamps === 1 ? "stamp" : "stamps"}. A day begins at six in the morning in Seoul.` }),
            make("ol", { className: "calendar" }, ...cells),
            ...gifts.map((gift) => button(`${gift.days} days: ${gift.name}${gift.taken ? " ✓" : ""}`, this.doing(element, "attend", () => ({ days: gift.days })),
                                          { disabled: gift.taken || days.length < gift.days })));
        return element;
    }

    school({ school }) {
        const element = make("section", {}, make("h2", { textContent: "학교 School" }));
        if (school.name) {
            element.append(make("p", {}, make("b", { textContent: school.name }), ` ${KINDS[school.kind] ?? ""}`,
                                school.rank ? `, you are number ${school.rank} in it this month` : ""));
        }
        if (school.free * 1000 > Date.now()) {
            element.append(make("p", { textContent: `You may enter another one from ${date(school.free)} on.` }));
            return element;
        }
        const kind = make("select", { name: "kind", ariaLabel: "Kind" }, ...Object.entries(KINDS).map(([value, text]) => make("option", { value, textContent: text })));
        const known = make("datalist", { id: "known" });
        const name = make("input", { name: "name", required: true, maxLength: 40, placeholder: "Name of the school", ariaLabel: "Name of the school" });
        name.setAttribute("list", "known");
        name.oninput = async () => {
            if (name.value.length < 2) return;
            const { schools } = await this.server.ask("schools", { text: name.value, kind: kind.value }).catch(() => ({ schools: [] }));
            known.replaceChildren(...schools.map((one) => make("option", { value: one.name })));
        };
        const form = make("form", { className: "write" }, kind, name, known, button("Enter it", null, { type: "submit" }));
        form.onsubmit = this.doing(form, "enrol", () => Object.fromEntries(new FormData(form)));
        element.append(form, make("p", { textContent: "Take the name from the list if it is there: who writes it in the same way is in the same school. After that you cannot change it for 30 days." }));
        return element;
    }

    family({ family, name }) {
        const values = family.flatMap((one) => one.graph).filter((value) => value != null);
        const bounds = [Math.min(...values), Math.max(...values)];
        return make("section", {}, make("h2", { textContent: "패밀리 Family" }),
            make("p", { textContent: "You and your friends of the game: 내공 of the last two weeks, and days with a game in this month." }),
            make("div", { className: "scroll" }, table(["", "Nickname", "Grade", "내공", "Two weeks", "평속", "Days", "Today"], family.map((one, at) =>
                [at + 1, one.name === name ? one.name : `${one.online ? "🟢" : "⚪"} ${one.name}`, one.grade, number(one.rating), graph(one.graph, bounds), number(one.speed, 1), one.days, one.today ? "✓" : "–"]))));
    }

    things(me) {
        const until = (item) => item.until ? `until ${date(item.until)}` : item.count ? `${item.count} left` : "for ever";
        return make("section", {}, make("h2", { textContent: "내 정보 My information" }),
            make("div", { className: "scroll" }, table(["내공", "Won", "Lost", "Combo", "평속", "공속", "TP", "Cubes"],
                [[number(me.rating), me.wins, me.losses, me.combo, number(me.speed, 1), number(me.attack, 1), number(me.tp), me.cubes]])),
            table(["Item", ""], me.items.length ? me.items.map((item) => [item.name, until(item)]) : [["No items", ""]]),
            table(["Gift", "From"], me.gifts.length ? me.gifts.map((gift) => [gift.name, gift.sender]) : [["No gifts", ""]]),
            make("p", { textContent: "Items and gifts are used in the game." }));
    }
}
