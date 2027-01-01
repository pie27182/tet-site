// The grades with their medals.

import { $, grade, number, table } from "./page.js";
import "./frame.js";
import { GRADES } from "./words.js";

$("main").append(table(["Grade", "Least rating", "Most rating"], GRADES.map(([name, , least], at) =>
    [grade(name), number(least), at + 1 < GRADES.length ? number(GRADES[at + 1][2] - 1) : "∞"])));
