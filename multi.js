// The blocks of the items on the page about Multi Mode.

import { $$ } from "./page.js";
import "./frame.js";
import { block } from "./pictures.js";

for (const name of $$("[data-items]")) name.prepend(...name.dataset.items.split(" ").map((item) => block(Number(item))));
