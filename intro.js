// The pictures of dots on the page about the School Battle.

import { $, $$ } from "./page.js";
import "./frame.js";
import { dots } from "./pictures.js";

for (const step of $$("[data-dots]")) step.prepend(dots(step.dataset.dots));
$(".intro").append(dots("flag"), dots("flag"));
