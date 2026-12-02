// NEW GRANDPA close-up (user 18:26): front + back, big. Built by: node grandpa_sheet.mjs <out.png> closeup
import { Pen, bodyFront } from "./toon";
import { elder, KEEPER } from "./uniforms";
const W = 1500, H = 820; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!; g.fillStyle = "#f4efe6"; g.fillRect(0, 0, W, H);
const lab = (t: string, x: number) => { g.fillStyle = "#1e1e24"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(t, x, H - 30); };
[["front (smile)", "smile", false], ["front (strain)", "grit", false], ["back", "neutral", true]].forEach(([l, e, b], i) => {
  const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
  bodyFront(new Pen(off.getContext("2d")!), elder("grandpa", KEEPER), { mode: "stand", expr: e as never, light: -Math.PI / 2, seed: 5, facing: 0, soft: 1, back: b as boolean } as never);
  const d = off.getContext("2d")!.getImageData(0, 0, 600, 1000).data; let top = 1000, bot = 0, lf = 600, rt = 0;
  for (let y = 0; y < 1000; y++) for (let x = 0; x < 600; x++) if (d[(y * 600 + x) * 4 + 3] > 20) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const hh = (bot - top) * 0.5; for (let y = top; y < top + hh; y++) for (let x = 0; x < 600; x++) if (d[(y * 600 + x) * 4 + 3] > 20) { lf = Math.min(lf, x); rt = Math.max(rt, x); }
  const sw = rt - lf + 20, sh = hh + 20, k = Math.min(460 / sw, 700 / sh), x = 250 + 500 * i;
  g.drawImage(off, lf - 10, top - 10, sw, sh, x - sw * k / 2, 30, sw * k, sh * k); lab(l as string, x); });
(window as any).__png = cv.toDataURL("image/png");
