// KIT character variation sheet: every allowed variation side by side (plain white, even light). Built by variations.mjs.
import { Pen, bodyFront, Outfit, Expr } from "./toon";
import { dress } from "./cast_defs";
import { castLook, uniformed, AGE_SCALE, Age, Who, HairCol, TROOPER, CITY_POLICE, STORE_WORKER, CASUAL } from "./uniforms";

type Cell = { o: Outfit; age: Age; label: string; expr?: Expr };
const C = (who: Who, age: Age, hair: HairCol | undefined, label: string, expr?: Expr): Cell => ({ o: dress(castLook(who, age, hair)), age, label, expr: expr ?? (who === "second" ? "sly" : "smile") });
const rows: { title: string; cells: Cell[] }[] = [
  { title: "FEMALE (traced): only hair colour, size, clothes change", cells: [
    C("female", "adult", "brown", "adult\nbrown"), C("female", "adult", "blonde", "adult\nblonde"), C("female", "adult", "black", "adult\nblack"),
    C("female", "adult", "auburn", "adult\nauburn"), C("female", "teen", "blonde", "teen\nblonde"), C("female", "kid", "brown", "kid\nbrown"), C("female", "kid", "auburn", "kid\nauburn") ] },
  { title: "MAIN and SECOND: adult / kid / older", cells: [
    C("main", "adult", undefined, "MAIN\nadult"), C("main", "kid", undefined, "MAIN\nkid"), C("main", "older", undefined, "MAIN\nolder"),
    C("second", "adult", undefined, "SECOND\nadult"), C("second", "kid", "blonde", "SECOND\nkid"), C("second", "older", undefined, "SECOND\nolder") ] },
  { title: "UNIFORMS (hats sit ON the hair)", cells: [
    { o: uniformed("second", "adult", TROOPER), age: "adult", label: "state trooper\n(SECOND)" },
    { o: uniformed("main", "adult", TROOPER), age: "adult", label: "state trooper\n(MAIN)" },
    { o: uniformed("female", "adult", CITY_POLICE, "black"), age: "adult", label: "city police\nwoman" },
    { o: uniformed("main", "adult", CITY_POLICE), age: "adult", label: "city police\n(MAIN)" },
    { o: uniformed("female", "adult", STORE_WORKER, "blonde"), age: "adult", label: "store worker\n(FEMALE)" },
    { o: uniformed("second", "adult", STORE_WORKER), age: "adult", label: "store worker\n(SECOND)" },
    { o: uniformed("female", "adult", CASUAL, "auburn"), age: "adult", label: "casual\n(FEMALE)" },
    { o: uniformed("main", "teen", CASUAL), age: "teen", label: "casual\n(MAIN teen)" } ] },
];
const CW = 345, RH = 900, TOP = 120, W = CW * 8 + 140, H = TOP + rows.length * RH + 40;
const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!;
g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
const label = (t: string, x: number, y: number, s = 34, align: CanvasTextAlign = "center") => {
  g.fillStyle = "#1e1e24"; g.font = `bold ${s}px sans-serif`; g.textAlign = align;
  t.split("\n").forEach((l, i) => g.fillText(l, x, y + i * s * 1.1));
};
label("KIT BATCH 1: CHARACTER VARIATIONS", 40, 70, 56, "left");
rows.forEach((row, ri) => {
  const y0 = TOP + ri * RH, floor = y0 + RH - 150;
  label(row.title, 40, y0 + 50, 40, "left");
  row.cells.forEach((c, i) => {
    const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
    bodyFront(new Pen(off.getContext("2d")!), c.o, { mode: "stand", expr: c.expr ?? (c.label.includes("SECOND") ? "sly" : "smile"), light: -Math.PI / 2, seed: 3 + i, facing: 0, soft: 1 } as never);
    const k = 0.66 * AGE_SCALE[c.age], x = 110 + CW * i + CW / 2;
    g.drawImage(off, x - 300 * k, floor - 975 * k, 600 * k, 1000 * k);
    label(c.label, x, floor + 50, 32);
  });
});
(window as any).__png = cv.toDataURL("image/png");
