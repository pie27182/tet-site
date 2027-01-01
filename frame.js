// What is around every page: the menu, the red band with the login and the channels, the yellow column, the footer.

import { $, button, calendar, grade, link, make, month, number, popup, trying } from "./page.js";
import { picture } from "./pictures.js";
import { falling, sides } from "./stack.js";
import { site } from "./server.js";
import { GRADES } from "./words.js";

/** The menu: of each page its name, what the original wrote beside it, and its tabs. */
const MENU = {
    "TETRIS ZONE": [["Notice", "", { notice: "" }], ["Event", "", { event: "" }],
                    ["Community", "", { freeboard: "Free Board", best: "Best", friend: "Find Friends" }], ["Poll", "", { poll: "" }]],
    "GAME GUIDE": [["Controls", "GAME CONTROL", { control: "" }], ["Game Mode", "", { multi: "Multi Mode", single: "Single Mode" }],
                   ["Rating & Grade", "", { exgrade: "" }], ["Download", "", { download: "" }]],
    "RANKING": [["School Battle", "SCHOOL RANKING", { schoolrank: "This Month", honor: "Hall of Fame", register: "My School", intro: "About" }],
                ["Game Ranking", "", { multirank: "Multi Ranking", singlerank: "Single Ranking" }],
                ["Unusual Ranking", "", { unusual: "" }]],
    "ITEM SHOP": [["Item Shop", "", { goods: "" }]],
    "HELP DESK": [["FAQ", "", { faq: "" }]],
};
const main = $("main"), here = main.id;
const [section, page] = Object.entries(MENU).flatMap(([name, pages]) => pages.filter((each) => here in each[2]).map((each) => [name, each]))[0] ?? [];
const first = (tabs) => `${Object.keys(tabs)[0]}.html`;
const items = (pages) => make("ul", {}, pages.map((each) =>
    make("li", {}, link(each[0], first(each[2]), { ariaCurrent: each === page ? "page" : null }))));

/** Only the headings are there at first; each opens its pages below it, under the mouse or when it is pressed. */
function menu() {
    const headings = Object.entries(MENU).map(([name, pages]) => {
        const item = make("li", { className: name === section ? "here" : "" },
            pages.length > 1 ? button(name, (event) => open(item, event.pointerType === "mouse"), { ariaExpanded: "false" }) : link(name, first(pages[0][2])),
            pages.length > 1 ? items(pages) : null);
        item.onpointerenter = (event) => event.pointerType === "mouse" && open(item, true);
        return item;
    });
    const open = (item, stays) => headings.forEach((each) => {
        const opened = each === item && (stays || !each.classList.contains("open"));
        each.classList.toggle("open", opened);
        $("button", each)?.setAttribute("aria-expanded", opened);
    });
    addEventListener("keydown", (event) => event.key === "Escape" && open());
    addEventListener("click", (event) => event.target.closest("header") || open());
    return make("header", {}, make("div", { className: "inside" },
        make("a", { className: "logo", href: "index.html", ariaLabel: "Tetris" }, picture("logo", "", "TETRIS")),
        make("nav", { onpointerleave: (event) => event.pointerType === "mouse" && open() }, make("ul", {}, headings)), here === "home" ? falling() : sides()));
}

/** Into the game. Who has not logged in does that first; 0 is any channel. */
let wanted = null;
async function play(channel) {
    const { server, me } = await site;
    if (!server) throw new Error("no server answers now");
    if (!me && !server.session) {
        wanted = channel;
        return logIn();
    }
    const { name, ticket } = await server.ask("play");
    location.href = `${new URL("/play/", server.address)}#${new URLSearchParams({ name, ticket, channel })}`;
}

/** The login, or the form of a new player in its place. */
function login(joining = false) {
    const field = (label, name, type, rest) => make("label", {}, make("b", { className: `pictured ${label}` }, label), make("input", { name, type, required: true, ...rest }));
    const nickname = () => field("", "nickname", "text", { placeholder: "Nickname", maxLength: 12, autocomplete: "off", title: "4 to 12 letters or digits, as others see you" });
    const gender = (value, text) => make("label", {}, make("input", { type: "radio", name: "gender", value, defaultChecked: value === "M" }), text);
    const form = make("form", {}, field("ID", "name", "text", { autocomplete: "username", pattern: "[a-z0-9_]{3,12}", title: "3 to 12 small letters, digits or _" }),
        field("PW", "password", "password", { autocomplete: joining ? "new-password" : "current-password", minLength: 8, maxLength: 128 }),
        joining ? [nickname(), make("p", { className: "gender" }, gender("M", "Male"), gender("F", "Female"))] : null,
        joining ? null : button("LOGIN", null, { type: "submit", className: "enter pictured" }),
        make("p", { className: "buttons" }, joining ? button("Join", null, { type: "submit" }) : null,
            button(joining ? "Back" : "Sign up", () => {
                const other = login(!joining);
                form.replaceWith(other);
                $("input", other).focus();
            })));
    form.onsubmit = trying(form, async () => {
        const { server } = await site;
        if (!server) throw new Error("no server answers now");
        try {
            await server.ask(joining ? "sign up" : "log in", Object.fromEntries(new FormData(form)));
        } catch (wrong) {
            if (wrong.message === "choose a nickname") {        // an account that has never played
                const row = nickname();
                $("label:nth-of-type(2)", form).after(row);
                $("input", row).focus();
            }
            throw wrong;
        }
        if (wanted === null) location.reload();
        else await play(wanted);
    });
    return form;
}

/** Brings who is not logged in to the login. */
export function logIn() {
    const field = $(".login input");
    field.scrollIntoView({ block: "center", behavior: "smooth" });
    field.focus({ preventScroll: true });
}

/** A month with the days on which there was a game. */
export function days({ month: its, days: there }) {
    const [before, length] = calendar(its), list = make("ol", { className: "calendar" }, [..."SMTWTFS"].map((day) => make("li", { className: "head" }, day)),
        Array.from({ length }, (_, at) => make("li", { className: there.includes(at + 1) ? "there" : "" }, `${at + 1}`)));
    list.children[7].style.gridColumnStart = before + 1;
    return list;
}

function member(me, server) {
    const info = (words, value) => make("p", {}, words, make("b", {}, value));
    return [make("p", { className: "name" }, me.name),
        button("Log out", async () => {
            await server.ask("log out").catch(() => {});
            server.keep("");
            location.reload();
        }, { className: "out" }),
        make("p", { className: "buttons" }, link("My info", "myinfo.html", { onclick: popup }), link("My items", "myinfo.html?tab=items", { onclick: popup })),
        make("p", {}, grade(me.grade), " ", make("b", {}, number(me.rating))),
        info("Record ", `${number(me.wins)}W ${number(me.losses)}L`),
        make("p", { className: "school" }, "My school ", link(me.school.name || "Register", "register.html")),
        make("details", { className: "present" },
            make("summary", {}, `Attendance (${month(me.attendance.month)}): ${me.attendance.days.length}`), days(me.attendance))];
}

const AREAS = [["Amateur", "Novice–Expert"], ["Pro", "Hero–Titan"], ["Top 1%", "Overlord–Almighty"]];
/** The grades without their three steps: Citizen, but not Citizen 2. */
const STEPS = GRADES.filter(([, name]) => /^God|[^23]$/.test(name)).map(([, name, least]) => [name.startsWith("God") ? name : name.replace(" 1", ""), least]);

function band() {
    const member = make("section", { className: "login" }, make("h2", { className: "pictured" }, "TETRIS MEMBERSHIP"), login());
    const list = make("div", { className: "list" });
    const start = make("div", { className: "start" }, button("PLAY", (event) => trying(start, () => play(0))(event)));
    const channels = make("section", { className: "channels" }, make("h2", { className: "pictured" }, "SELECT\nCHANNEL"), make("p", {}, "Choose a channel to enter the game."), start,
        here === "home" ? make("a", { className: "steps", href: "exgrade.html" }, make("b", {}, "My grade?"), make("i", { className: "reached" }), make("ol", {}, STEPS.map(([name]) => make("li", {}, name)))) : null,
        make("a", { className: "areas", href: "exgrade.html" }, AREAS.map(([name, grades]) =>
            make("span", {}, make("b", {}, name), ` ${grades}`))),
        make("h3", {}, "All grades area"), list);
    return [make("div", { className: "band" }, make("div", { className: "inside" }, member, channels,
        make("a", { className: "promo", href: "download.html" }, picture("site/season2", "", "TETRIS SEASON 2"), make("b", {}, "for Windows"), make("span", {}, "Download")))), member, list];
}

const [red, box, list] = band();
document.body.prepend(menu(), red);
main.after(make("footer", {}, make("p", {}, "Tetris ® & © 1985~2008 Tetris Holding, LLC. Game Design by Alexey Pajitnov. Logo Design by Roger Dean."),
    make("p", {}, "Made by players. Not connected with NHN, Hangame or The Tetris Company.")));
if (here !== "home") {
    const [name, caption, tabs] = page, names = Object.entries(tabs);
    const columns = make("div", { className: "columns inside" });
    main.before(columns);
    columns.append(
        make("aside", {}, make("h2", {}, section), items(MENU[section]),
             make("a", { className: "help", href: "faq.html" }, make("b", {}, "Tetris\ndoes not start?"), "See the solution")),
        main, make("a", { className: "guide pictured", href: "control.html" }, "TETRIS GUIDE"));
    main.prepend(make("p", { className: "path" }, link("HOME", "index.html"), make("span", {}, section), make("span", {}, name)),
        make("h1", {}, name, make("small", {}, caption)),
        names.length > 1 ? make("nav", { className: "tabs" }, names.map(([file, text]) =>
            link(text, `${file}.html`, { ariaCurrent: file === here ? "page" : null }))) : "");
}

site.then(({ server, ranks, me }) => {
    list.append(...ranks.channels.map(({ number: its, players }) =>
        make("button", { type: "button", onclick: trying(list, () => play(its)) }, `Free channel ${its}`, make("span", {}, `${players} playing`))),
        ...server ? [] : [make("p", {}, "No server answers now. Try again later.")]);
    if (me) {
        box.replaceChildren(...member(me, server));
        $(".steps .reached")?.style.setProperty("--steps", 1 + STEPS.findLastIndex(([, least]) => least <= me.rating));
    }
});
