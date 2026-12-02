// NEW GRANDPA check sheet (2026-11-16): the user's sheet head + our traced card side by side, expressions, back view,
// the Lighthouse keeper outfit. Built by: node grandpa_sheet.mjs <out.png> <sheet.png data url via window.__ref>
import { Pen, bodyFront, Expr } from "./toon";
import { elder, KEEPER } from "./uniforms";
const W = 2600, H = 1150; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
const label = (t: string, x: number, y: number, s = 30) => { g.fillStyle = "#1e1e24"; g.font = `bold ${s}px sans-serif`; g.textAlign = "center"; t.split("\n").forEach((l, i) => g.fillText(l, x, y + i * s * 1.1)); };
const cells: { o: ReturnType<typeof elder>; expr: Expr; back?: boolean; lab: string }[] = [
  { o: elder("grandpa", { jacket: "#56603f", trousers: "#8a5a32", pants: "#8a5a32", boots: "#7a4220" }), expr: "smile", lab: "traced card\n(sheet-like clothes)" },
  { o: elder("grandpa", KEEPER), expr: "smile", lab: "KEEPER\nsmile" },
  { o: elder("grandpa", KEEPER), expr: "grit", lab: "KEEPER\nstrain (frame 0)" },
  { o: elder("grandpa", KEEPER), expr: "alarm", lab: "KEEPER\nalarm" },
  { o: elder("grandpa", KEEPER), expr: "neutral", lab: "KEEPER\nwriting face" },
  { o: elder("grandpa", KEEPER), expr: "neutral", back: true, lab: "KEEPER\nback view" },
];
const img = new Image(); img.onload = () => {
  const sw = 150, sh = 300; g.drawImage(img, 95, 15, 175, 320, 40, 120, sw * 1.9, sh * 1.9 * (320 / 300) * 0.97);
  label("user sheet", 40 + sw * 0.95, 1090);
  cells.forEach((c, i) => { const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
    bodyFront(new Pen(off.getContext("2d")!), c.o, { mode: "stand", expr: c.expr, light: -Math.PI / 2, seed: 5, facing: 0, soft: 1, back: c.back } as never);
    const k = 0.95, x = 520 + 350 * i; g.drawImage(off, x - 300 * k, 1040 - 975 * k, 600 * k, 1000 * k); label(c.lab, x, 1080, 26); });
  (window as any).__png = cv.toDataURL("image/png"); };
img.src = (window as any).__ref;
