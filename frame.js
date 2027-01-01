// What is around every page: the menu, the red band with the login and the channels, the yellow column, the footer.

import { $, button, calendar, grade, link, make, month, number, popup, trying } from "./page.js";
import { dots, medal, stack } from "./pictures.js";
import { site } from "./server.js";

/** The menu: of each page its name, what the original wrote beside it, and its tabs. */
const MENU = {
    "TETRIS ZONE": [["Notice", "", { notice: "" }], ["Event", "", { event: "" }],
                    ["Community", "", { freeboard: "Free Board", best: "Best", friend: "Find Friends" }], ["Poll", "", { poll: "" }]],
    "GAME GUIDE": [["Controls", "GAME CONTROL", { control: "" }], ["Game Mode", "", { multi: "Multi Mode", single: "Single Mode" }],
                   ["Rating & Grade", "EXPERIENCE POINT AND GRADE", { exgrade: "" }], ["Download", "", { download: "" }]],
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

const LANDSCAPE = ["..........................oo...bb..................................gg....cc............",
                   "r....bb..yy..ppp....gg..o..b.........c..oo..rr.......yy.p.......o.gg.rr..cc....b.....pp.",
                   "rrr..b...yy...p..cccc.ggo..bb..ppp.ccc..oo...rr.gg...yyppp..ccccooogg.rr.ppp...bbb..pp.."];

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
        make("a", { className: "logo", href: "index.html", ariaLabel: "Tetris" }, [..."TETRIS"].map((letter) => make("span", {}, letter))),
        make("nav", { onpointerleave: (event) => event.pointerType === "mouse" && open() }, make("ul", {}, headings))), here === "home" ? stack(LANDSCAPE, "stack") : null);
}

function login() {
    const field = (label, name, type, autocomplete) => make("label", {}, label, make("input", { name, type, autocomplete, required: true }));
    const form = make("form", {}, field("ID", "name", "text", "username"), field("PW", "password", "password", "current-password"),
                      button("LOGIN", null, { type: "submit" }));
    form.onsubmit = trying(form, async () => {
        const { server } = await site;
        if (!server) throw new Error("no server answers now");
        await server.ask("log in", Object.fromEntries(new FormData(form)));
        location.reload();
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

const AREAS = [["Amateur", "Novice–Expert", [0, 4000, 12000, 20000]], ["Pro", "Hero–Titan", [30000, 40000, 55000]],
               ["Top 1%", "Overlord–Almighty", [70000, 73000, 74000, 76000, 80000]]];

function band() {
    const member = make("section", { className: "login" }, make("h2", {}, here === "home" ? "TETRIS MEMBERSHIP" : "TETRIS\nMEMBERSHIP"), login());
    const list = make("div", { className: "list" });
    const channels = make("section", { className: "channels" }, make("h2", {}, "SELECT\nCHANNEL", make("small", {}, "Choose a channel to enter the game.")),
        make("a", { className: "areas", href: "exgrade.html" }, AREAS.map(([name, grades, medals]) =>
            make("span", {}, make("b", {}, name), ` ${grades}`, make("i", {}, medals.map((rating) => medal(rating)))))),
        make("h3", {}, "All grades area"), list);
    return [make("div", { className: "band" }, make("div", { className: "inside" }, member, channels,
        make("a", { className: "promo", href: "download.html" }, dots("piece"), make("b", {}, "TETRIS\nfor Windows"), make("span", {}, "Download")))), member, list];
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
             make("a", { className: "help", href: "faq.html" }, dots("question"), make("b", {}, "Tetris\ndoes not start?"), "See the solution")),
        main, make("a", { className: "guide", href: "control.html" }, dots("piece"), "TETRIS GUIDE"));
    main.prepend(make("p", { className: "path" }, link("HOME", "index.html"), make("span", {}, section), make("span", {}, name)),
        make("h1", {}, name, make("small", {}, caption)),
        names.length > 1 ? make("nav", { className: "tabs" }, names.map(([file, text]) =>
            link(text, `${file}.html`, { ariaCurrent: file === here ? "page" : null }))) : "");
}

site.then(({ server, ranks, me }) => {
    list.append(...ranks.channels.map(({ number: its, players }) =>
        make("a", { href: server.address }, `Free channel ${its}`, make("span", {}, `${players} playing`))),
        ...server ? [] : [make("p", {}, "No server answers now. Try again later.")]);
    if (me) box.replaceChildren(...member(me, server));
});
