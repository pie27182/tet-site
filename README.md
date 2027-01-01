# tet-site

집: the web site for players of Hangame Tetris, page for page like the original's in Season 2, in English: the channels, the
rankings, the school battle, the boards, the poll, the item shop and the guide. Who logs in with the account of the game has
a family, attendance, a school and things.

**Here:** pages. **Not here:** the game itself ([tet-web]); pictures, those of the original site and those of the game:
[tet-art] makes them for a server, and the pages show them from there; data: all that the pages show of players, schools and boards they ask of a server
([tet-gate], `site.py`); pages that the original did not have.

Plain HTML, CSS and JavaScript, nothing to build. Every page is a file of its own, which has only what is special in it.

| | |
|---|---|
| `*.html` | the pages; the guide and the FAQ are written in them, the others are filled by a script |
| `frame.js`, `style.css` | what is around every page: the menu, the login, the channels; the look |
| `home.js`, `boards.js`, `poll.js`, `event.js`, `shop.js`, `ranks.js`, `school.js` | the pages that ask a server |
| `multi.js`, `exgrade.js` | the pictures and the table of two pages of the guide |
| `windows.js` | the small windows: a player's, a school's; whoever's name is pressed, its window opens |
| `page.js`, `lists.js` | tables, tabs, paging; what the rankings are made of |
| `stack.js` | the pieces below the menu, which fall on the first page as they did in the original's |
| `pictures.js`, `words.js` | the pictures; the game's Korean words in English |
| `server.js`, `servers.txt` | which server is there, and what it is asked |
| `jost.woff2` | the font of the titles, [Jost](https://github.com/indestructible-type/Jost) |

**To add a page,** copy one, give its `<main>` the name of the file as `id`, and write it into `MENU` in `frame.js`. News and
polls need no change here: the operator of a server writes them, see [tet-gate].

**One look for each thing,** so that nobody has to learn a page: `button()` in `page.js` makes every button, green (`button green`) if
it does what its place is for, else plain; `choices()` makes what is chosen from, as tetriminos (`tabs`) for the parts of a
page and small ones for a list; `opened()` in `windows.js` makes every window. A new page needs no button or field of its own in `style.css`.

    node --test                     Node 22, no packages

## Put it on the web

**With the game server:** nothing to do. [tet-pcbang](https://github.com/pie27182/tet-pcbang) brings this site along and
serves it at `https://example.org/`, and the game, which PLAY opens, at `https://example.org/play/`. Its update brings a new version.

**Anywhere else:** it is a folder of files, and any web server or hosting can show it, at the root of an address or in a
folder below. On GitHub it is Settings → Pages → Deploy from a branch → `main`, `/ (root)`. To see it on your own
computer: `python3 -m http.server`, then http://localhost:8000.

`servers.txt` has the servers that it asks, an address in each line, as players open the game: `https://example.org`. A
site with `https` can only ask servers with `https`.

The page asks the server that it came from or else the first one that is there, which has the records of all. So it says the same whichever answers, and
there can be as many copies of this site as one likes. A login is good for one server, for a week: if that one is gone,
log in again at the next. The pictures come from it too; with a server that has none (`./pcbang art`) the site has plain colours.

**To show a picture of the original site,** write `var(--p-name)` in `style.css`: the names are in `website.py` of
[tet-art].

A part of [tet-pcbang](https://github.com/pie27182/tet-pcbang), which has the map and [the rules for changes][rules].

[tet-web]: https://github.com/pie27182/tet-web
[tet-art]: https://github.com/pie27182/tet-art
[tet-gate]: https://github.com/pie27182/tet-gate
[rules]: https://github.com/pie27182/tet-pcbang/blob/main/CONTRIBUTING.md
