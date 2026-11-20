// Face close-up of one cast member (head + shoulders, big, plain white, even light). Built by closeup.mjs.
import { Pen, bodyFront, Expr, Rig } from "./toon";
import { MAIN, SECOND } from "./cast_defs";
const who = (window as any).__who === "main" ? MAIN : SECOND, expr = ((window as any).__expr || "sly") as Expr;
const off = document.createElement("canvas"); off.width = 1200; off.height = 2000;
const og = off.getContext("2d")!; og.scale(2, 2);
let rig: Rig | null = null;
bodyFront(new Pen(og), who, { mode: "stand", expr, light: -Math.PI / 2, seed: 3, facing: 0, extra: (_p, r) => { rig = r; } });
const r = rig!, hw = r.ha! * 2, side = hw * 2 / 0.75, bot = r.chin * 2 + 0.12 * side, top = bot - side;   // head = 75 % of the width, like the sheet crop
const cv = document.createElement("canvas"); cv.width = 960; cv.height = 960; document.body.appendChild(cv);
const g = cv.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, 960, 960);
g.drawImage(off, 600 - side / 2, top, side, side, 0, 0, 960, 960);
(window as any).__png = cv.toDataURL("image/png");
