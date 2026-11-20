// Back-view check sheet (alive cast): each cast member front + back, plus the alive poses (crouch, air, wiggle, talk).
// Built by backs.mjs. window.__mode: "backs" (front/back pairs) | "poses".
import { Pen, bodyFront, Outfit, FrontOpts } from "./toon";
import { MAIN, SECOND, EXTRA, COP, dress, MAIN_LOOK, SECOND_LOOK, SUIT, HI_VIS } from "./cast_defs";
const mode = (window as any).__mode || "backs";
const LIGHT = -Math.PI / 2;
type Cell = { o: Outfit; opts: FrontOpts; label: string };
const cells: Cell[] = mode === "backs" ? [
  { o: MAIN, opts: { expr: "smile" }, label: "MAIN" }, { o: MAIN, opts: { back: true }, label: "MAIN BACK" },
  { o: SECOND, opts: { expr: "sly" }, label: "SECOND" }, { o: SECOND, opts: { back: true }, label: "SECOND BACK" },
  { o: EXTRA, opts: { expr: "neutral" }, label: "EXTRA" }, { o: EXTRA, opts: { back: true }, label: "EXTRA BACK" },
] : mode === "outfits" ? [
  { o: dress(MAIN_LOOK, SUIT), opts: { back: true }, label: "MAIN SUIT BACK" }, { o: dress(SECOND_LOOK, HI_VIS), opts: { back: true }, label: "SECOND HI-VIS BACK" },
  { o: COP, opts: { back: true }, label: "COP BACK" }, { o: COP, opts: { expr: "neutral" }, label: "COP" },
] : mode === "soft" ? [
  { o: MAIN, opts: { expr: "smile", light: -2.3 }, label: "MAIN" }, { o: MAIN, opts: { expr: "smile", light: -2.3, soft: 1 }, label: "MAIN SOFT" },
  { o: SECOND, opts: { expr: "sly", light: -2.3 }, label: "SECOND" }, { o: SECOND, opts: { expr: "sly", light: -2.3, soft: 1 }, label: "SECOND SOFT" },
  { o: EXTRA, opts: { expr: "neutral", light: -2.3 }, label: "EXTRA" }, { o: EXTRA, opts: { expr: "neutral", light: -2.3, soft: 1 }, label: "EXTRA SOFT" },
] : [
  { o: MAIN, opts: { crouch: 1, expr: "neutral" }, label: "CROUCH" }, { o: MAIN, opts: { air: 1, expr: "happy" }, label: "AIR" },
  { o: SECOND, opts: { wiggle: 1, expr: "sly" }, label: "WIGGLE +1" }, { o: SECOND, opts: { wiggle: -1, expr: "sly" }, label: "WIGGLE -1" },
  { o: MAIN, opts: { talk: 1 }, label: "TALK 1" }, { o: MAIN, opts: { talk: 2 }, label: "TALK 2" }, { o: MAIN, opts: { talk: 3 }, label: "TALK 3" },
  { o: SECOND, opts: { talk: 2 }, label: "SECOND TALK 2" }, { o: MAIN, opts: { blink: 0.5 }, label: "HALF BLINK" },
];
const cw = 600, ch = 1080, cols = mode === "soft" ? 6 : mode === "poses" ? 5 : mode === "outfits" ? 4 : 6, rows = Math.ceil(cells.length / cols);
const cv = document.createElement("canvas"); cv.width = cw * cols; cv.height = ch * rows; document.body.appendChild(cv);
const g = cv.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
cells.forEach((c, i) => {
  g.save(); g.translate((i % cols) * cw, Math.floor(i / cols) * ch);
  bodyFront(new Pen(g), c.o, { mode: "stand", light: LIGHT, seed: 3, facing: 0, ...c.opts });
  g.fillStyle = "#1e1e24"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText(c.label, cw / 2, 1050);
  g.restore();
});
(window as any).__png = cv.toDataURL("image/png");
