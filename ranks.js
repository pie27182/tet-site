// The ranking pages of players: multi, single and the records of speed and wins.

import { $, MODES, asked, choices, grade, make, note, number, rate, time } from "./page.js";
import "./frame.js";
import { own, podium, ranked } from "./lists.js";
import { medal } from "./pictures.js";
import { site } from "./server.js";
import { player } from "./windows.js";

const { server, ranks, me } = await site, main = $("main"), place = make("div");
const known = new Map(ranks.rating.map((one) => [one.name, one]));
const facts = ({ name }) => known.get(name) ?? { grade: 0, rating: 0, wins: 0, losses: 0 };
const mine = me && (await server.ask("player", { name: me.name }).catch(() => null))?.player;
const ranking = (rank) => rank ? `No. ${number(rank)}` : "–";
const score = (mode, best) => !best ? "–" : mode === "forty" ? time(best) : number(best);

const pages = {
    multirank() {
        const best = (list) => podium(list.slice(0, 3).map(({ name }) => {
            const its = facts({ name });
            return [medal(its.grade, true), player(name), `Rating: ${number(its.rating)}`, `${number(its.wins)}W ${number(its.losses)}L`, `(${rate(its.wins, its.losses)})`];
        }));
        const record = (one) => `${number(one.wins)}W ${number(one.losses)}L`;
        function show(at) {
            const tabs = choices(["Daily", "Weekly", "Total"], show, at);
            const kind = ["daily", "weekly"][at], total = !kind;
            const rows = total ? ranks.rating : ranks[kind].map(([name, won]) => ({ name, won }));
            const prize = ranks.prizes[kind];
            place.replaceChildren(best(rows), ...ranked(["Nickname", "Grade", ["Won today", "Won this week", "Rating"][at], "Record", "Rate"], rows, (one) => {
                const its = facts(one);
                return [player(one.name), grade(its.grade), number(total ? its.rating : one.won), record(its), rate(its.wins, its.losses)];
            }, "Nickname", tabs));
            if (prize) place.append(note(`Last TP prizes (${prize.start}): ${prize.winners.map(([name, tp]) => `${name} ${number(tp)} TP`).join(" · ")}`));
        }
        main.append(own("My Multi Mode Ranking", mine, mine && make("dl", {}, [["Total", ranking(mine.rank)], ["Daily", ranking(mine.today)], ["Rating", number(mine.rating)],
            ["Record", `${number(mine.wins)}W ${number(mine.losses)}L`]].map(([name, value]) => make("div", {}, make("dt", {}, name), make("dd", {}, value))))), place);
        show(asked.has("daily") ? 0 : asked.has("weekly") ? 1 : 2);
    },

    singlerank() {
        const modes = Object.keys(MODES);
        const show = (at) => place.replaceChildren(...ranked(["Nickname", "Grade", at === 1 ? "Time" : "Score"],
            ranks.single[modes[at]].map(([name, best]) => ({ name, best })),
            (one) => [player(one.name), grade(facts(one).grade), score(modes[at], one.best)], "Nickname", choices(Object.values(MODES), show, at)));
        main.append(own("My Single Mode Ranking", mine, mine && make("dl", {}, modes.map((mode) => make("div", {}, make("dt", {}, MODES[mode]),
            make("dd", {}, `${ranking(mine.single[mode].rank)}  (${score(mode, mine.single[mode].best)})`))))), place);
        show(0);
    },

    unusual() {
        const figures = { attack: ["Attack Speed", "Attack speed"], speed: ["Average Speed", "Average speed"], wins: ["Wins", "Wins"] };
        const names = Object.keys(figures), groups = ["Novice–Expert", "Hero–Titan", "Overlord–Almighty"];
        function show(at, group = 0) {
            place.replaceChildren(...ranked(["Nickname", "Grade", figures[names[at]][1]], ranks.figures[names[at]][group].map(([name, value]) => ({ name, value })),
                (one) => [player(one.name), grade(facts(one).grade), number(one.value, 1)], "Nickname", choices(groups, (to) => show(at, to), group)));
        }
        main.append(choices(Object.values(figures).map(([name]) => name), (at) => show(at), 0, "tabs"), place);
        show(0);
    },
};
pages[main.id]();
