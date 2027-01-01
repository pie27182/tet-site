# tet-site

집: the web site for players of Hangame Tetris, in the look of the original's Season 2: a button to play in the browser,
the launcher, the channels, the rankings of 내공 and of the three Single Modes, and the guide to the game. Plain HTML,
CSS and JavaScript, nothing to build. The pictures are drawn here, none is the original's.

All pages are in `index.html`, and the part of the address after `#` says which one is shown.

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

Hosting that takes only files gets `index.html`, `style.css`, `site.js`, `servers.txt` and the two `.svg`. On GitHub it
is Settings → Pages → Deploy from a branch → `main`, `/ (root)`. To see it on your own computer:
`python3 -m http.server`, then http://localhost:8000.

`git pull` brings a new version. A site with `https` can only ask servers with `https`. The site and a game server may
be on one computer if each has its own name or port.

The page asks the first server that is there for `/ranks.json`, which [tet-gate] makes of the records that all servers
have. So it says the same whichever answers, and there can be as many copies of this site as one likes.

    node --test                     Node 22, no packages

[tet-gate]: https://github.com/pie27182/tet-gate
