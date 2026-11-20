// Character sheet in the approved layout (references/user_refs/cast_sheet_approved_2026-11-04.png): main + second character full
// body on top, then each one's six faces as head-and-shoulder busts, plain white, even light. Built by sheet.mjs.
import { Pen, bodyFront, Outfit, Expr, Rig } from "./toon";
import { MAIN, SECOND, CAST_FACES } from "./cast_defs";

const W = 2400, H = 2780;
const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!;
g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
const LIGHT = -Math.PI / 2;  // even, from the front-top
/** draw one figure on a 600x1000 design canvas; returns the canvas and its rig (head / chin positions) */
const figure = (o: Outfit, expr: Expr) => {
  const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
  let rig: Rig | null = null;
  bodyFront(new Pen(off.getContext("2d")!), o, { mode: "stand", expr, light: LIGHT, seed: 3, facing: 0, extra: (_p, r) => { rig = r; } });
  return { off, rig: rig! };
};
const label = (t: string, x: number, y: number, s = 50) => {
  g.fillStyle = "#1e1e24"; g.font = `bold ${s}px sans-serif`; g.textAlign = "center";
  t.split("\n").forEach((l, i) => g.fillText(l, x, y + i * s * 1.08));
};
// full bodies (feet on a common floor line)
const K = 1.4;
([[MAIN, "smile", "MAIN CHARACTER", 720], [SECOND, "sly", "SECOND CHARACTER", 1680]] as const).forEach(([o, e, n, x]) => {
  const { off } = figure(o, e as Expr);
  g.drawImage(off, x - 300 * K, 1170 - 975 * K, 600 * K, 1000 * K);
  label(n, x, 1250, 56);
});
// busts: 2 rows x 3 per character
const cell = 380;
([[MAIN, "MAIN", 40], [SECOND, "SECOND", 1240]] as const).forEach(([o, n, x0]) => {
  CAST_FACES.forEach((f, i) => {
    const { off, rig } = figure(o, f.expr);
    const side = rig.ha! * 2 / 0.86, bot = rig.chin + 0.06 * side, top = bot - side;   // head ~86 % of the cell, like the sheet
    const x = x0 + (i % 3) * (cell + 10), y = 1330 + Math.floor(i / 3) * 720;
    g.drawImage(off, 300 - side / 2, top, side, side, x, y, cell, cell);
    label(`${n}\n${f.name.toUpperCase()}`, x + cell / 2, y + cell + 60, 44);
  });
});
(window as any).__png = cv.toDataURL("image/png");
