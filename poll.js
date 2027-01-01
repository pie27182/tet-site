// The poll: on its page with its results and those before it, and on the first page in short.

import { $, button, date, link, make, note, number, paging, table, trying } from "./page.js";
import { logIn } from "./frame.js";
import { site } from "./server.js";

export const voters = (poll) => poll.choices.reduce((sum, choice) => sum + choice.votes, 0);
const state = (poll) => make("span", { className: poll.open ? "state now" : "state" }, poll.open ? "Open" : "Ended");

/** The question with its answers to choose from; changed gets the polls after a vote. */
export function question(poll, server, changed = () => location.href = `poll.html?id=${poll.id}`, results = changed) {
    const form = make("form", { className: "poll" }, make("h3", {}, poll.question), poll.choices.map((choice, at) =>
        make("label", {}, make("input", { type: "radio", name: "choice", value: at, required: true, checked: poll.voted === at, disabled: !poll.open }), choice.text)),
        make("p", {}, poll.open ? button("Vote", null, { type: "submit", className: "green" }) : null, button("Results", () => results())));
    form.onsubmit = trying(form, async () => {
        if (!server.session) return logIn();
        await server.ask("vote", { id: poll.id, choice: Number(new FormData(form).get("choice")) });
        changed();
    });
    return form;
}

const counted = (poll) => make("div", { className: "results" }, make("h3", {}, poll.question), poll.choices.map((choice) => {
    const share = Math.round(100 * choice.votes / (voters(poll) || 1));
    return make("div", {}, choice.text, make("meter", { max: 100, value: share }), make("b", {}, `${share}%`), ` (${number(choice.votes)})`);
}));

async function start(main) {
    const { server } = await site, place = make("div"), list = make("div");
    main.append(place, list);
    if (!server) return place.append(note("No server answers now."));
    const { polls } = await server.ask("polls"), ROWS = 5, asked = new URLSearchParams(location.search).get("id");
    if (!polls.length) return place.append(note("There is no poll yet."));
    const poll = polls.find((one) => one.id === asked) ?? polls[0], here = `poll.html?id=${poll.id}`;
    const show = (results) => place.replaceChildren(make("section", { className: "topic" },
        make("h2", {}, "Topic : ", state(poll), ` ${poll.question}`),
        make("p", { className: "period" }, make("b", {}, "Period"), `${date(poll.time)} ~ ${date(poll.ends)}`, make("span", {}, make("b", {}, "Voters"), number(voters(poll)))),
        results ? counted(poll) : question(poll, server, () => location.href = here, () => show(true)),
        results && poll.open ? make("p", { className: "center" }, button("Back", () => show(false))) : ""));
    const turn = (page) => list.replaceChildren(table(["No.", "Topic", "Period", "Voters"], polls.slice(ROWS * (page - 1), ROWS * page).map((one, at) =>
        [ROWS * (page - 1) + at + 1, make("span", {}, state(one), " ", link(one.question, `poll.html?id=${one.id}`)), `${date(one.time)} ~ ${date(one.ends)}`, number(voters(one))])),
        paging(Math.ceil(polls.length / ROWS), page, turn));
    show(asked || !poll.open);
    turn(1);
}
if ($("main#poll")) start($("main")).catch((wrong) => $("main").append(make("p", { className: "wrong" }, wrong.message)));
