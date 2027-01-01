// The boards, the news and the polls.

import { $$, button, date, make, table } from "./page.js";

const note = (text) => make("p", { textContent: text, className: "note" });

/** Runs what a button does, and tells what is wrong beside it. */
export function trying(element, work) {
    return async (event) => {
        event?.preventDefault();
        $$(".wrong", element).forEach((each) => each.remove());
        try {
            await work(event);
        } catch (wrong) {
            element.append(make("p", { className: "wrong", role: "alert", textContent: `That did not work: ${wrong.message}.` }));
        }
    };
}

/** A form that sends its fields; without one who is logged in, what to do for it. */
function form(server, fields, text, send) {
    if (!server.session) return note("Log in above to write.");
    const element = make("form", { className: "write" }, ...fields, button(text, null, { type: "submit" }));
    element.onsubmit = trying(element, () => send(Object.fromEntries(new FormData(element))));
    return element;
}

const title = () => make("input", { name: "title", placeholder: "Title", required: true, maxLength: 60, ariaLabel: "Title" });
const text = () => make("textarea", { name: "text", placeholder: "Text", required: true, maxLength: 1700, rows: 4, ariaLabel: "Text" });

/** A board in its place: the list, or one post with its replies. */
export function board(element, server) {
    const { board: name, most } = element.dataset;
    const open = (id) => trying(element, async () => topic(await server.ask("topic", { id })));

    async function list(page = 1) {
        const { posts, pages } = await server.ask("board", { board: name, page });
        const rows = posts.map((post) => [button(post.title, open(post.id), { className: "link" }),
                                          post.author, date(post.time), post.replies, post.likes]);
        const turns = Array.from({ length: pages }, (_, at) => button(at + 1, trying(element, () => list(at + 1)),
                                                                     { ariaPressed: at + 1 === page }));
        element.replaceChildren(rows.length ? table(["Title", "Nickname", "Date", "Replies", "👍"], rows) : note("Nothing here yet."));
        if (pages > 1) element.append(make("nav", {}, ...turns));
        if (["free", "friends"].includes(name)) {
            element.append(form(server, [title(), text()], "Write", async (fields) => {
                await server.ask("post", { board: name, ...fields });
                await list();
            }));
        }
    }

    const words = (post, hidden) => make("div", { className: "post" },
        post.title && make("h2", { textContent: post.title }),
        make("p", { className: "by", textContent: `${post.author}, ${date(post.time)}` }),
        make("p", { className: "text", textContent: post.text }),
        post.own ? button("Delete", trying(element, async () => (await server.ask("hide", { id: post.id }), await hidden()))) : null);

    function topic({ post, replies }) {
        const again = async () => topic(await server.ask("topic", { id: post.id }));
        element.replaceChildren(button("← All posts", trying(element, () => list())), words(post, list),
            button(`👍 ${post.likes}`, trying(element, async () => topic(await server.ask("like", { id: post.id }))), { disabled: !server.session || post.liked }),
            ...replies.map((reply) => words(reply, again)),
            form(server, [text()], "Reply", async (fields) => topic(await server.ask("reply", { id: post.id, ...fields }))));
    }

    /** On the first page: only titles, which lead to the board. */
    async function short() {
        const { posts } = await server.ask("board", { board: name });
        element.replaceChildren(posts.length ? make("ul", {}, ...posts.slice(0, most).map((post) =>
            make("li", {}, make("a", { href: `#${name}`, textContent: post.title })))) : note("Nothing here yet."));
    }

    return trying(element, most ? short : list)();
}

export function polls(element, server) {
    function show(all) {
        const some = all.slice(0, element.dataset.most);
        element.replaceChildren(...some.map((poll) => {
            const votes = poll.choices.reduce((sum, choice) => sum + choice.votes, 0);
            const may = poll.open && server.session;
            return make("div", { className: "poll" }, make("h3", { textContent: poll.question }),
                make("p", { className: "by", textContent: `${date(poll.time)} – ${date(poll.ends)}, ${votes} ${votes === 1 ? "vote" : "votes"}${poll.open ? "" : ", over"}` }),
                ...poll.choices.map((choice, at) => make("div", {},
                    button(choice.text, trying(element, async () => show((await server.ask("vote", { id: poll.id, choice: at })).polls)),
                           { disabled: !may, ariaPressed: poll.voted === at }),
                    make("meter", { max: votes || 1, value: choice.votes, title: `${choice.votes}` }), ` ${choice.votes}`)),
                poll.open && !server.session ? note("Log in above to vote.") : null);
        }), ...some.length ? [] : [note("There is no poll yet.")]);
    }

    return trying(element, async () => show((await server.ask("polls")).polls))();
}
