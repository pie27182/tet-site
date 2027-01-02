// The servers: which one is there, and what it is asked. tet-gate's site.py says what it knows.

const PATIENCE = 5000;                      // ms

export const addresses = (text) => text.split("\n").map((line) => line.replace(/#.*/, "").trim()).filter(Boolean);

/** What an older server does not say. */
const MISSING = { daily: [], weekly: [], prizes: {}, figures: { attack: [[], [], []], speed: [[], [], []], wins: [[], [], []] },
                  month: new Date().toISOString().slice(0, 7), schools: {}, hall: {} };

/** The first server that answers, and what it says of everyone; null if none does. */
export async function find(servers) {
    for (const server of servers) {
        try {
            const answer = await fetch(new URL("/ranks.json", server), { signal: AbortSignal.timeout(PATIENCE) });
            if (answer.ok) return [server, { ...MISSING, ...await answer.json() }];
        } catch {
            // the next one
        }
    }
    return null;
}

/** Who is logged in, as far as this browser knows: a server knows only its own sessions. */
export class Server {
    constructor(address, storage) {
        [this.address, this.storage] = [address, storage];
        const kept = JSON.parse(storage.getItem("session") ?? "null");
        this.session = kept?.address === address ? kept.session : "";
    }

    keep(session) {
        this.session = session;
        this.storage.setItem("session", JSON.stringify({ address: this.address, session }));
    }

    /** An Error says in its message what is wrong, for the player. */
    async ask(op, words = {}) {
        let answer;
        try {
            // without a type of its own, so that the browser does not ask for permission first
            const body = JSON.stringify({ op, session: this.session, ...words });
            answer = await fetch(new URL("/site", this.address), { method: "POST", body, signal: AbortSignal.timeout(2 * PATIENCE) });
        } catch {
            throw new Error("the server does not answer");
        }
        if (!answer.ok) throw new Error("this server is too old for that");
        const reply = await answer.json();
        if (reply.error === "log in") this.keep("");
        if (reply.error) throw new Error(reply.error);
        if (reply.session) this.keep(reply.session);
        return reply;
    }
}

/** What every page begins with: the server, what it says of everyone, and who is logged in; an empty list
 *  of channels if no server answers. */
async function begin() {
    // a server that has this site is asked first
    const servers = [location.origin, ...addresses(await (await fetch("servers.txt")).text())], known = sessionStorage.getItem("server");
    const found = await find(servers.includes(known) ? [known, ...servers] : servers);
    if (!found) return { server: null, ranks: { ...MISSING, channels: [], rating: [], single: { marathon: [], forty: [], ultra: [] } }, me: null };
    const [address, ranks] = found, server = new Server(address, localStorage);
    sessionStorage.setItem("server", address);
    const me = server.session ? await server.ask("me").then((reply) => reply.me, () => null) : null;
    return { server, ranks, me };
}

export const site = globalThis.document && begin();
