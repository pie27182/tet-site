// The notices and the community.

import { $, asked, button, date, link, make, note, number, paging, table, trying } from "./page.js";
import { logIn } from "./frame.js";
import { site } from "./server.js";
import { player } from "./windows.js";

const main = $("main"), here = `${main.id}.html`, name = { notice: "news", freeboard: "free", friend: "friends" }[main.id] ?? main.id;
const { server, me } = await site, place = make("div", { className: "board" }), open = ["free", "friends"].includes(name);
const go = (words) => location.href = `${here}?${new URLSearchParams(words)}`;

/** A form that sends its fields. */
function form(fields, text, send) {
    const element = make("form", { className: "write" }, fields, make("p", { className: "buttons" }, button(text, null, { type: "submit", className: "button green" }), fields.length > 1 ? link("Cancel", here, { className: "button" }) : ""));
    element.onsubmit = trying(element, () => send(Object.fromEntries(new FormData(element))));
    return element;
}
const title = () => make("input", { name: "title", placeholder: "Title", ariaLabel: "Title", required: true, maxLength: 60 });
const text = (rows) => make("textarea", { name: "text", placeholder: "Text", ariaLabel: "Text", required: true, maxLength: 1700, rows });

async function list() {
    const columns = name === "news" ? 3 : 4, page = Number(asked.get("page")) || 1, { posts, pages } = await server.ask("board", { board: name, page });
    place.append(table(["Title", "Nickname", "Date", "Likes"].slice(0, columns), posts.map((post) => [
        make("span", {}, link(post.title, `${here}?id=${post.id}`), post.replies ? make("small", {}, ` [${post.replies}]`) : ""), player(post.author), date(post.time), number(post.likes)].slice(0, columns))));
    place.append(paging(pages, page, (at) => go({ page: at })));
    if (open) place.append(make("p", { className: "buttons" }, button("Write", () => me ? go({ write: "" }) : logIn(), { className: "button green" })));
}

function topic({ post, replies }) {
    const erase = (one, then) => one.own ? button("Delete", trying(place, async () => (await server.ask("hide", { id: one.id }), await then()))) : null;
    const again = async () => topic(await server.ask("topic", { id: post.id }));
    place.replaceChildren(make("article", {}, make("h2", {}, post.title), make("p", { className: "by" }, player(post.author), make("time", {}, date(post.time))),
        make("div", { className: "text" }, post.text), make("p", { className: "buttons" }, button(`Like ${post.likes}`, me
            ? trying(place, async () => topic(await server.ask("like", { id: post.id }))) : logIn, { disabled: post.liked }), erase(post, () => location.href = here), link("List", here, { className: "button" }))),
        make("h3", {}, `Comments ${replies.length}`), make("ul", {}, replies.map((reply) =>
            make("li", {}, make("b", {}, player(reply.author)), make("span", { className: "text" }, reply.text), make("time", {}, date(reply.time)), erase(reply, again)))),
        me ? form([text(2)], "Comment", async (fields) => topic(await server.ask("reply", { id: post.id, ...fields }))) : note("Log in to comment."));
}

async function start() {
    if (!server) return place.append(note("No server answers now."));
    if (asked.has("id")) return topic(await server.ask("topic", { id: asked.get("id") }));
    if (open && me && asked.has("write")) {
        return place.append(form([title(), text(12)], "Write", async (fields) => {
            await server.ask("post", { board: name, ...fields });
            location.href = here;
        }));
    }
    await list();
}
if (asked.size) $(".intro")?.remove();
main.append(place);
start().catch((wrong) => place.append(make("p", { className: "wrong" }, wrong.message)));
