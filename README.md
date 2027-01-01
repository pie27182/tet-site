# tet-site

집: the web site for players of Hangame Tetris: a button to play in the browser, the launcher, who is there, and the
rankings that the original site had, 내공 and the three Single Modes. Plain HTML, CSS and JavaScript, nothing to build.

Write your servers into `servers.txt`, an address in each line, and put the folder on any web server. On GitHub that
is Settings → Pages → Deploy from a branch → `main`, `/ (root)`. A site with `https` can only ask servers with `https`.

The page asks the first server that is there for `/ranks.json`, which [tet-gate] makes of the records that all servers
have. So it says the same whichever answers, and there can be as many copies of this site as one likes.

    node --test                     Node 22, no packages

[tet-gate]: https://github.com/pie27182/tet-gate
