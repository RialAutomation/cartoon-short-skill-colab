// THE RECEIPT (hero prop): a long strip of off-white thermal paper, monospace lines printed top to bottom.
// Built as a ribbon along a centreline (lying flat on the floor, curling up at its loose end), printed side up.
// Text lives in a Canvas2D texture: v = 0 is the receipt's top (the header), increasing down the paper.
import * as THREE from "three";

export const PAPER = "#f4efe3", PRINT = "#34333b";
export type RLine = { t: string; big?: boolean; right?: string; centre?: boolean; rule?: boolean; gap?: number };

/** the Italian receipt of Ep. 1 (script: "Lo scontrino – Ep. 1: Tua madre") */
export const LINES_EP1: RLine[] = [
  { t: "* * *", centre: true },
  { t: "MAMMA", big: true, centre: true },
  { t: "dal giorno in cui", centre: true }, { t: "sei nato", centre: true },
  { t: "CASSA 1", centre: true },
  { t: "", rule: true },
  { t: "Panini al prosciutto" }, { t: "per la scuola", right: "×1.840" },
  { t: "\"Hai preso la giacca?\"" }, { t: "", right: "×6.212" },
  { t: "Calzini spaiati" }, { t: "ritrovati", right: "×312" },
  { t: "Firme false sul" }, { t: "diario, coperte", right: "×3" },
  { t: "", rule: true },
  { t: "Notti sveglia con" }, { t: "la febbre", right: "×47" },
  { t: "Recite in prima fila" }, { t: "(1 da albero)", right: "×9" },
];

/** the paper texture: widthPx across, lengthM of paper at pxPerM; lead = blank paper before the header (m) */
export const receiptCanvas = (lines: RLine[], o: { widthPx: number; widthM: number; lengthM: number; leadM: number; printed?: number }) => {
  const W = o.widthPx, ppm = W / o.widthM, H = Math.min(8192, Math.round(o.lengthM * ppm));
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  // faint thermal-paper grain + soft greying toward the edges (never pure white: no blow-out)
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (W * H) / 900; i++) { g.fillStyle = `rgba(120,110,90,${0.025 + r() * 0.03})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  const eg = g.createLinearGradient(0, 0, W, 0); eg.addColorStop(0, "rgba(150,135,110,0.22)"); eg.addColorStop(0.06, "rgba(150,135,110,0)");
  eg.addColorStop(0.94, "rgba(150,135,110,0)"); eg.addColorStop(1, "rgba(150,135,110,0.22)"); g.fillStyle = eg; g.fillRect(0, 0, W, H);
  const cols = 22, m = W * 0.07, cw = (W - 2 * m) / cols, fs = cw / 0.6;
  let y = o.leadM * ppm; const lh = fs * 1.42;
  g.fillStyle = PRINT; g.textBaseline = "alphabetic";
  const n = o.printed ?? lines.length;
  lines.slice(0, n).forEach((L) => {
    y += (L.gap ?? 0) * lh;
    if (L.rule) { g.font = `${fs}px "DejaVu Sans Mono", monospace`; g.fillText("-".repeat(cols), m, y + lh * 0.7); y += lh; return; }
    const f = L.big ? fs * 2.1 : fs; g.font = `${L.big ? "bold " : ""}${f}px "DejaVu Sans Mono", monospace`;
    const yy = y + (L.big ? lh * 1.6 : lh * 0.8);
    if (L.centre) { g.textAlign = "center"; g.fillText(L.t, W / 2, yy); }
    else { g.textAlign = "left"; g.fillText(L.t, m, yy); }
    if (L.right) { g.textAlign = "right"; g.font = `bold ${fs}px "DejaVu Sans Mono", monospace`; g.fillText(L.right, W - m, yy); }
    g.textAlign = "left"; y += L.big ? lh * 2.2 : lh;
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; t.generateMipmaps = true;
  return { tex: t, texLenM: H / ppm };
};

/** centreline of a receipt lying on the floor along -z from (x0, y0, zEnd) back to zDoor, with a loose curl at the
 *  hall end (the paper's top). Returns points from s = 0 (top, curl tip) toward the door. */
export const floorPath = (o: { x: number; y: number; zTip: number; zDoor: number; curlR: number; curlTurn: number; tail?: number }) => {
  const P: THREE.Vector3[] = [];
  // curl: a spiral rising from the floor at zTip, rolling back over toward the door side (paper top tucked inside)
  const N = 40;
  for (let i = N; i >= 1; i--) {
    const a = (i / N) * o.curlTurn * Math.PI * 2, rr = o.curlR * (1 - 0.18 * (i / N));
    P.push(new THREE.Vector3(o.x, o.y + rr - rr * Math.cos(a), o.zTip - rr * Math.sin(a) * -1));
  }
  const L = o.zTip - o.zDoor + (o.tail ?? 0.25), M = 80;
  for (let i = 0; i <= M; i++) {
    const z = o.zTip - (i / M) * L, w = 0.004 * Math.sin(i * 0.9);   // tiny waviness: real paper never lies dead flat
    P.push(new THREE.Vector3(o.x + 0.01 * Math.sin(i * 0.12), o.y + Math.max(0, w), z));
  }
  return P;
};

/** a ribbon mesh along the centreline, width across world X; printed face = the side facing +Y on the flat part.
 *  flipU mirrors the text across (so it reads from the camera side you choose). */
export const makeReceipt = (path: THREE.Vector3[], widthM: number, tex: THREE.Texture, texLenM: number, o: { flipU?: boolean; glow?: number } = {}) => {
  const n = path.length, pos = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), idx: number[] = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) s += path[i].distanceTo(path[i - 1]);
    const p = path[i];
    for (let k = 0; k < 2; k++) {
      const side = k === 0 ? -1 : 1, j = (i * 2 + k);
      pos[j * 3] = p.x + side * widthM / 2; pos[j * 3 + 1] = p.y; pos[j * 3 + 2] = p.z;
      const u = k === 0 ? 0 : 1; uv[j * 2] = o.flipU ? 1 - u : u; uv[j * 2 + 1] = s / texLenM;
    }
    if (i > 0) { const a = (i - 1) * 2, b = a + 1, c = i * 2, d = c + 1; idx.push(a, c, b, b, c, d); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  // which side is up on the flat part decides which material is the printed face
  const nUp = geo.getAttribute("normal").getY(n * 2 - 2) > 0;
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0, side: nUp ? THREE.FrontSide : THREE.BackSide,
    emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: o.glow ?? 0.08, emissiveMap: tex, polygonOffset: true, polygonOffsetFactor: -2 });
  const back = new THREE.MeshStandardMaterial({ color: "#efe8d8", roughness: 0.9, emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 0.12, side: nUp ? THREE.BackSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const g = new THREE.Group();
  const a = new THREE.Mesh(geo, front), b = new THREE.Mesh(geo, back);
  a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = true; g.add(a, b);
  return g;
};
