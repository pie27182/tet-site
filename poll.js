// The poll: on its page with its results and those before it, and on the first page in short.

import { $, button, date, link, make, note, number, paging, table, trying } from "./page.js";
import { logIn } from "./frame.js";
import { site } from "./server.js";

export const voters = (poll) => poll.choices.reduce((sum, choice) => sum + choice.votes, 0);
const state = (poll) => make("span", { className: poll.open ? "state now" : "state" }, poll.open ? "Open" : "Ended");

/** The answers to choose from; changed is called after a vote. */
export function question(poll, server, changed = () => location.href = `poll.html?id=${poll.id}`, results = null) {
    const form = make("form", { className: "poll" }, poll.choices.map((choice, at) =>
        make("label", {}, make("input", { type: "radio", name: "choice", value: at, required: true, checked: poll.voted === at, disabled: !poll.open }), choice.text)),
        make("p", { className: "buttons" }, poll.open ? button("Vote", null, { type: "submit", className: "button green" }) : null, results && button("Results", results)));
    form.onsubmit = trying(form, async () => {
        if (!server.session) return logIn();
        await server.ask("vote", { id: poll.id, choice: Number(new FormData(form).get("choice")) });
        changed();
    });
    return form;
}

const counted = (poll, back) => make("div", { className: "results" }, poll.choices.map((choice) => {
    const share = Math.round(100 * choice.votes / (voters(poll) || 1));
    return make("div", {}, choice.text, make("meter", { max: 100, value: share }), make("b", {}, `${share}%`), ` (${number(choice.votes)})`);
}), poll.open ? make("p", { className: "buttons" }, button("Back", back)) : null);

async function start(main) {
    const { server } = await site, place = make("div"), list = make("div");
    main.append(place, list);
    if (!server) return place.append(note("No server answers now."));
    const { polls } = await server.ask("polls"), ROWS = 5, asked = new URLSearchParams(location.search).get("id");
    if (!polls.length) return place.append(note("There is no poll yet."));
    const poll = polls.find((one) => one.id === asked) ?? polls[0];
    const show = (results) => place.replaceChildren(make("article", {}, make("h2", {}, state(poll), ` ${poll.question}`),
        make("p", { className: "by" }, `${date(poll.time)} ~ ${date(poll.ends)}`, make("span", {}, `Voters ${number(voters(poll))}`)),
        results ? counted(poll, () => show(false)) : question(poll, server, () => location.href = `poll.html?id=${poll.id}`, () => show(true))));
    const turn = (page) => list.replaceChildren(table(["Poll", "Period", "Voters"], polls.slice(ROWS * (page - 1), ROWS * page).map((one) =>
        [make("span", {}, state(one), " ", link(one.question, `poll.html?id=${one.id}`)), `${date(one.time)} ~ ${date(one.ends)}`, number(voters(one))])),
        paging(Math.ceil(polls.length / ROWS), page, turn));
    show(asked || !poll.open);
    if (polls.length > 1) turn(1);
}
if ($("main#poll")) start($("main")).catch((wrong) => $("main").append(make("p", { className: "wrong" }, wrong.message)));
