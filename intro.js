// The pictures of dots on the page about the School Battle.

import { $, $$ } from "./page.js";
import "./frame.js";
import { cup, dots } from "./pictures.js";

for (const step of $$("[data-dots]")) step.prepend(step.dataset.dots === "cup" ? cup(1) : dots(step.dataset.dots));
$(".intro").append(dots("flag"), dots("flag"));
