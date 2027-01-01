# tet-site

집: the web site for players of Hangame Tetris, in the look of the original's Season 2: a button to play in the browser,
the launcher, the channels, the rankings, and the guide to the game. Who logs in with the account of the game has a page
with attendance, family and things, enters a school, writes on the boards and votes.

**Here:** pages, and pictures that are drawn here. **Not here:** the game itself ([tet-web]); data: all that the pages show of
players, schools and boards they ask of a server ([tet-gate], `site.py`); pictures of the original.

Plain HTML, CSS and JavaScript, nothing to build. All pages are in `index.html`, and the part of the address after `#` says
which one is shown.

| | |
|---|---|
| `index.html`, `style.css`, `*.svg` | every page, its look, its pictures |
| `site.js`, `page.js` | the start; what all need |
| `server.js`, `servers.txt` | which server is there, and what it is asked |
| `ranks.js` | `<section class="ranks" data-ranks="daily wins" data-most="5">`: rankings, a tab for each; a player; a school |
| `boards.js` | `<div data-board="free" data-most="5">`: a board or its newest titles; `<div class="polls">` |
| `me.js` | the login, and the own page |

**To add a page,** write an `<article id="...">` and a link in the menu. News and polls need no change here: the operator of a
server writes them, see [tet-gate].

    node --test                     Node 22, no packages

## Put it on the web

**With the game server:** nothing to do. [tet-pcbang](https://github.com/pie27182/tet-pcbang) brings this site along and
serves it at `https://example.org/site/`, beside the game at `https://example.org/`. Its update brings a new version.

**Anywhere else:** it is a folder of files, and any web server or hosting can show it, at the root of an address or in a
folder below. On GitHub it is Settings → Pages → Deploy from a branch → `main`, `/ (root)`. To see it on your own
computer: `python3 -m http.server`, then http://localhost:8000.

`servers.txt` has the servers that it asks, an address in each line, as players open the game: `https://example.org`. A
site with `https` can only ask servers with `https`.

The page asks the first server that is there, which has the records of all. So it says the same whichever answers, and
there can be as many copies of this site as one likes. A login is good for one server, for a week: if that one is gone,
log in again at the next.

A part of [tet-pcbang](https://github.com/pie27182/tet-pcbang), which has the map and [the rules for changes][rules].

[tet-web]: https://github.com/pie27182/tet-web
[tet-gate]: https://github.com/pie27182/tet-gate
[rules]: https://github.com/pie27182/tet-pcbang/blob/main/CONTRIBUTING.md
