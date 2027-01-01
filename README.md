# tet-site

집: the web site for players of Hangame Tetris, in the look of the original's Season 2: a button to play in the browser,
the launcher, the channels, the rankings, and the guide to the game. Who logs in with the account of the game has a page
with attendance, family and things, enters a school, writes on the boards and votes. Plain HTML, CSS and JavaScript,
nothing to build. The pictures are drawn here, none is the original's.

All pages are in `index.html`, and the part of the address after `#` says which one is shown. To add one, write an `<article id="...">` and a link in the menu. The servers fill these:

| | |
|---|---|
| `<section class="ranks" data-ranks="daily wins" data-most="5">` | rankings, a tab for each: `ranks.js` |
| `<div data-board="free" data-most="5">` | a board, or only its newest titles: `boards.js` |
| `<div class="polls">` | the polls: `boards.js` |
| `#me`, `#member` | the own page and the login: `me.js` |

`server.js` asks the servers, `page.js` has what all need, and `site.js` starts it.

## Put it on the web

It is a folder of files. Any web server can show it, at the root of an address or in a folder below.

    git clone https://github.com/pie27182/tet-site /srv/tet-site
    nano /srv/tet-site/servers.txt          your servers, an address in each line

With [Caddy](https://caddyserver.com), which gets the certificate by itself, `/etc/caddy/Caddyfile` is

    example.org {
        root * /srv/tet-site
        file_server
    }

and `systemctl reload caddy` starts it. With nginx it is a file in `/etc/nginx/conf.d/`, and `certbot --nginx` adds the
certificate:

    server {
        listen 80;
        server_name example.org;
        root /srv/tet-site;
        charset utf-8;
    }

Hosting that takes only files gets `index.html`, `style.css`, `servers.txt`, the `.js` and the `.svg`. On GitHub it
is Settings → Pages → Deploy from a branch → `main`, `/ (root)`. To see it on your own computer:
`python3 -m http.server`, then http://localhost:8000.

`git pull` brings a new version. A site with `https` can only ask servers with `https`.

## On the same computer as the game server

They do not disturb each other, and one name is enough: the site has the ports 80 and 443, the
[server](https://github.com/pie27182/tet-pcbang) has 8080 for browsers, 10455 and 15000 to 15010. All of them have to be
open to the outside. With nginx and certbot as above, both use the same certificate:

    cd tet-pcbang && ./pcbang run --tls-cert /etc/letsencrypt/live/example.org/fullchain.pem \
                                  --tls-key /etc/letsencrypt/live/example.org/privkey.pem

The line in `servers.txt` is then `https://example.org:8080`. The server has to be allowed to read the two files, and
reads them when it starts: start it again when certbot has renewed them.

The page asks the first server that is there, which has the records of all. So it says the same whichever answers, and
there can be as many copies of this site as one likes. A login is good for one server, for a week: if that one is gone,
log in again at the next. News and polls come from the operator of a server, see [tet-gate].

    node --test                     Node 22, no packages

[tet-gate]: https://github.com/pie27182/tet-gate
