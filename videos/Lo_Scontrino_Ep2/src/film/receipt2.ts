// THE LONG RECEIPT for Ep. 2 (copied from Ep. 1): one strip; its shape on the floor is a path function (pulled out of the
// jacket pocket in the opening, then lying across the bedroom floor in front of the wardrobe).
// - pieces of <= 8192 px canvas (one ribbon mesh each) so the text stays sharp in close-ups
// - lines appear ("print") as the narrator reads them: uniform uReveal (metres from the top) per piece
// - the "Vocali da 7 min" count is a separate decal so it can tick 3.400 -> 3.401 at the end
// - the strip slides in under the door at the start (path arc-length offset), its loose end curling up
import * as THREE from "three";

export const PAPER = "#f4efe3", PRINT = "#33323a";
export type RL = { t?: string; big?: boolean; right?: string; centre?: boolean; rule?: boolean; gap?: number; id?: string; counter?: boolean };

/** content in reading order (Italian; doc "Lo scontrino – Ep. 2", column "A schermo") */
export const CONTENT: RL[] = [
  { gap: 0.6 },
  { t: "* * *", centre: true }, { t: "MIGLIORE", big: true, centre: true, id: "head" }, { t: "AMICO", big: true, centre: true }, { t: "dal banco di", centre: true }, { t: "terza elementare", centre: true }, { t: "CASSA 2", centre: true, id: "cassa" },
  { rule: true, gap: 0.4 },
  { t: "Compiti fatti", id: "compiti" }, { t: "copiare", right: "×1.100" },
  { gap: 1.1 }, { t: "\"Dorme da me\"", id: "dorme" }, { t: "(ai tuoi)", right: "×86" },
  { gap: 1.1 }, { t: "Ultimo pezzo di", id: "pizza" }, { t: "pizza, a te", right: "×240" },
  { gap: 1.1 }, { t: "Vocali da 7 min,", id: "vocali" }, { t: "ascoltati fino" }, { t: "alla fine", right: "×3.400", counter: true },
  { rule: true, gap: 0.6, id: "cambia" },
  { gap: 0.4 }, { t: "Notti in macchina", id: "macchina" }, { t: "fino alle 3", right: "×63" },
  { gap: 1.1 }, { t: "\"Non ti meritava\"", id: "meritava", right: "×11" },
  { gap: 1.1 }, { t: "Ripasso di storia,", id: "storia" }, { t: "notte prima della" }, { t: "tua maturità", right: "×1" },
  { rule: true, gap: 0.6, id: "diradano" },
  { gap: 3.0 }, { t: "\"Stasera non posso\"", id: "stasera" }, { t: "(tuo)", right: "×52" },
  { gap: 3.0 }, { t: "Auguri scritti", id: "auguri" }, { t: "per primo", right: "×14 su 14" },
  { gap: 3.0 }, { t: "\"Ci vediamo quando", id: "torni" }, { t: "torni?\"", right: "×19" }, { t: "risposta: \"certo!\"", id: "certo" },
  { rule: true, gap: 1.2 },
  { t: "PAGATO CON:", id: "pagato" }, { t: "  festa dei 18 (sua)", id: "festa" }, { t: "  lasciata alle 23" }, { t: "  un 4 in storia", id: "quattro" }, { t: "  (suo)" },
  { t: "  motorino graffiato", id: "motorino" }, { t: "  (suo)" },
  { rule: true, gap: 0.4 },
  { t: "TOTALE DA PAGARE", right: "0,00", id: "totale" },
  { rule: true, gap: 0.4 },
  { gap: 1.2 }, { t: "ARTICOLO NON PAGATO:", id: "nonpagato" }, { t: "1 vocale non", id: "vocale1" }, { t: "ascoltato" }, { t: "Durata 0:07", id: "durata" }, { t: "Inviato 8 mesi fa", id: "fine" },
  { gap: 9.0 }, { t: " ", id: "end" },
];

export const W_M = 0.2, PX = 1024, PPM = PX / W_M;      // 20 cm wide strip, 5120 px per metre
const COLS = 22, MARGIN = PX * 0.07, CW = (PX - 2 * MARGIN) / COLS, FS = CW / 0.6, LH = FS * 1.42;

/** layout pass: each line's top and bottom in metres from the paper's top */
export type Laid = RL & { y0: number; y1: number };
export const layout = () => {
  let y = 0; const out: Laid[] = [];
  for (const L of CONTENT) {
    y += (L.gap ?? 0) * LH;
    if (!L.t && !L.rule && !L.right) { continue; }
    const h = L.big ? LH * 2.2 : LH;
    out.push({ ...L, y0: y / PPM, y1: (y + h) / PPM }); y += h;
  }
  return { lines: out, lengthM: y / PPM };
};
export const LAYOUT = layout();
export const lineById = (id: string) => LAYOUT.lines.find((l) => l.id === id)!;

const drawLine = (g: CanvasRenderingContext2D, L: Laid, yOff: number) => {
  const y = L.y0 * PPM - yOff; g.fillStyle = PRINT;
  if (L.rule) { g.font = `${FS}px "DejaVu Sans Mono", monospace`; g.textAlign = "left"; g.fillText("-".repeat(COLS), MARGIN, y + LH * 0.7); return; }
  const f = L.big ? FS * 2.1 : FS; g.font = `${L.big ? "bold " : ""}${f}px "DejaVu Sans Mono", monospace`;
  const yy = y + (L.big ? LH * 1.6 : LH * 0.8);
  if (L.t) { if (L.centre) { g.textAlign = "center"; g.fillText(L.t, PX / 2, yy); } else { g.textAlign = "left"; g.fillText(L.t, MARGIN, yy); } }
  if (L.right && !L.counter) { g.textAlign = "right"; g.font = `bold ${FS}px "DejaVu Sans Mono", monospace`; g.fillText(L.right, PX - MARGIN, yy); }
  g.textAlign = "left";
};
const paperBase = (g: CanvasRenderingContext2D, w: number, h: number, seed: number) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (w * h) / 1400; i++) { g.fillStyle = `rgba(120,110,90,${0.02 + r() * 0.03})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  const eg = g.createLinearGradient(0, 0, w, 0); eg.addColorStop(0, "rgba(150,135,110,0.22)"); eg.addColorStop(0.05, "rgba(150,135,110,0)");
  eg.addColorStop(0.95, "rgba(150,135,110,0)"); eg.addColorStop(1, "rgba(150,135,110,0.22)"); g.fillStyle = eg; g.fillRect(0, 0, w, h);
};
const MAXH = 8192;
type Piece = { s0: number; s1: number; tex: THREE.CanvasTexture; mat: THREE.MeshStandardMaterial; back: THREE.MeshStandardMaterial; mesh: THREE.Mesh; bmesh: THREE.Mesh; reveal: { value: number } };

/** the reveal-aware paper material: texels below uReveal (piece-local v) show blank paper */
const paperMat = (tex: THREE.Texture, reveal: { value: number }) => {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0, emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uReveal = reveal; sh.uniforms.uPaper = { value: new THREE.Color(PAPER).convertSRGBToLinear() };
    sh.fragmentShader = "uniform float uReveal; uniform vec3 uPaper;\n" + sh.fragmentShader.replace("#include <map_fragment>",
      `#ifdef USE_MAP
        vec4 sampledDiffuseColor = texture2D( map, vMapUv );
        float pr = step( vMapUv.y, uReveal );
        vec3 blank = uPaper * 0.97;
        sampledDiffuseColor.rgb = mix( blank, sampledDiffuseColor.rgb, pr );
        diffuseColor *= sampledDiffuseColor;
      #endif`).replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= diffuseColor.rgb;");
  };
  m.customProgramCacheKey = () => "paper_reveal";
  return m;
};

export type Receipt = {
  group: THREE.Group;
  /** place the strip: slideIn 0..1 (0 = all outside under the door, 1 = fully in), revealM = metres printed from the top */
  update: (slideIn: number, revealM: number, counter: number, tick: number) => void;
  /** world position of a point on the paper (s metres from the top, across -0.5..0.5 of the width), when fully in */
  at: (s: number, across?: number, lift?: number) => THREE.Vector3;
  /** the paper's "down the text" direction at s (unit, on the floor) */
  dir: (s: number) => THREE.Vector3;
  lengthM: number;
  /** replace the strip's shape: centreline at arc length s from the top (local coords) + optional across direction */
  setPath: (fn: PathFn, across?: (s: number) => THREE.Vector3) => void;
};
export type PathFn = (s: number) => THREE.Vector3;

/** default shape: lying on the floor from the local origin (in front of the wardrobe) toward +z, gentle S-bend */
export const floorPath: PathFn = (u) => {
  const z = u * 0.96, x = 0.14 * Math.sin(u * 1.3) + (u > 2.2 ? -0.05 * (u - 2.2) * (u - 2.2) : 0);
  return new THREE.Vector3(x, 0.003, z);
};

export const makeReceipt = (): Receipt => {
  const { lines, lengthM } = LAYOUT, group = new THREE.Group();
  const totalPx = Math.ceil(lengthM * PPM), pieces: Piece[] = [];
  for (let p0 = 0; p0 < totalPx; p0 += MAXH) {
    const h = Math.min(MAXH, totalPx - p0), c = document.createElement("canvas"); c.width = PX; c.height = h;
    const g = c.getContext("2d")!; paperBase(g, PX, h, 7 + p0);
    for (const L of lines) if (L.y1 * PPM > p0 - LH && L.y0 * PPM < p0 + h + LH) drawLine(g, L, p0);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; tex.flipY = false; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    const reveal = { value: 0 }, mat = paperMat(tex, reveal);
    const back = new THREE.MeshStandardMaterial({ color: "#efe8d8", roughness: 0.9, emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 0.12, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const geo = new THREE.BufferGeometry(), mesh = new THREE.Mesh(geo, mat), bmesh = new THREE.Mesh(geo, back);
    mesh.receiveShadow = bmesh.receiveShadow = true; mesh.castShadow = bmesh.castShadow = false; group.add(mesh, bmesh);   // flat on the floor: no self-shadow (shadow acne shimmered on the GPU)
    pieces.push({ s0: p0 / PPM, s1: (p0 + h) / PPM, tex, mat, back, mesh, bmesh, reveal });
  }
  // counter decal for "×3.400" -> "×3.401"
  const cl = lines.find((l) => l.counter)!, cc = document.createElement("canvas"); cc.width = 512; cc.height = 128;
  const ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace; ctex.anisotropy = 16;
  const cmat = new THREE.MeshStandardMaterial({ map: ctex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, depthWrite: false });
  const cw = 512 / PPM * 1.0, ch = 128 / PPM, cmesh = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), cmat); group.add(cmesh);
  let lastCounter = "";
  const drawCounter = (n: number, tick: number) => {
    const key = n + ":" + tick.toFixed(2); if (key === lastCounter) return; lastCounter = key;
    const g = cc.getContext("2d")!; g.clearRect(0, 0, 512, 128); g.font = `bold ${FS}px "DejaVu Sans Mono", monospace`; g.fillStyle = PRINT; g.textAlign = "right"; g.textBaseline = "alphabetic";
    const x = 512 - 6, base = 128 * 0.66;
    // "×3.40" + the rolling last digit: old digit slides up and out, new one rolls in from below
    const cwid = FS * 0.6; g.fillText("×3.40", x - cwid, base);
    g.save(); g.beginPath(); g.rect(x - cwid - 2, 0, cwid + 8, 128); g.clip();
    const k = Math.min(1, Math.max(0, tick)), e = k * k * (3 - 2 * k);
    g.fillText(String(n), x, base - e * 110); if (k > 0) g.fillText(String(n + 1), x, base + 110 - e * 110);
    g.restore(); ctex.needsUpdate = true;
  };
  const SEG = 0.012;   // metres per ribbon segment
  let curSlide = 1, dirty = false;
  let pathFn: PathFn = floorPath, acrossFn: ((s: number) => THREE.Vector3) | undefined, curl = true;
  const posOn = (s: number, _slide: number) => {
    const lead = lengthM - s;   // distance from the loose (bottom) end
    const P = pathFn(s);
    if (curl && lead < 0.14) {   // the loose end curls up and back over itself
      const k = (0.14 - lead) / 0.14, a = k * Math.PI * 1.25, r = 0.05;
      const e = pathFn(s - (0.14 - lead)), d = pathFn(s - (0.14 - lead) + 0.01).sub(e).normalize();
      return e.clone().addScaledVector(d, r * Math.sin(a)).add(new THREE.Vector3(0, r - r * Math.cos(a), 0));
    }
    return P;
  };
  const build = (pc: Piece, slide: number) => {
    const n = Math.max(2, Math.ceil((pc.s1 - pc.s0) / SEG) + 1), pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const s = pc.s0 + (pc.s1 - pc.s0) * (i / (n - 1)), p = posOn(s, slide), q = posOn(Math.min(s + 0.004, lengthM), slide);
      const t = q.clone().sub(p); if (t.lengthSq() < 1e-10) t.set(0, 0, 1); t.normalize();
      const across = acrossFn ? acrossFn(s).clone().normalize() : new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 1, 0)); if (across.lengthSq() < 1e-8) across.set(1, 0, 0); across.normalize();
      for (let k = 0; k < 2; k++) { const side = k === 0 ? -0.5 : 0.5, j = i * 2 + k, v = p.clone().addScaledVector(across, side * W_M);
        pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; uv[j * 2] = 1 - k; uv[j * 2 + 1] = (s - pc.s0) / (pc.s1 - pc.s0); }
      if (i > 0) { const a = (i - 1) * 2, b = a + 1, c = i * 2, d = c + 1; idx.push(a, b, c, b, d, c); }
    }
    const g = pc.mesh.geometry as THREE.BufferGeometry;
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const up = g.getAttribute("normal").getY(Math.floor(n / 2) * 2) > 0;
    pc.mat.side = up ? THREE.FrontSide : THREE.BackSide; pc.back.side = up ? THREE.BackSide : THREE.FrontSide;
  };
  const dirAt = (s: number, slide = 1) => posOn(Math.min(s + 0.01, lengthM), slide).sub(posOn(s, slide)).setY(0).normalize();
  const update = (slide: number, revealM: number, counter: number, tick: number) => {
    if (dirty || slide !== curSlide || !(pieces[0].mesh.geometry as THREE.BufferGeometry).getAttribute("position")) { for (const pc of pieces) build(pc, slide); curSlide = slide; dirty = false; }
    for (const pc of pieces) pc.reveal.value = (revealM - pc.s0) / (pc.s1 - pc.s0);
    drawCounter(counter, tick);
    const s = (cl.y0 + cl.y1) / 2, p = posOn(s, slide), d = dirAt(s, slide), across = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
    // decal on the right column: text coordinate u (0 = text left) sits at p + across * (u - 0.5) * W ... u = 0 is the +across edge
    const u = 1 - MARGIN / PX + 6 / PX - 256 / PX;
    cmesh.position.copy(p).addScaledVector(across, (0.5 - u) * W_M).add(new THREE.Vector3(0, 0.0015, 0));
    const m = new THREE.Matrix4().makeBasis(across.clone().negate(), d.clone().negate(), new THREE.Vector3().crossVectors(across, d)); cmesh.quaternion.setFromRotationMatrix(m);
    cmesh.visible = revealM > cl.y1 && slide > 0.999;
  };
  for (const pc of pieces) build(pc, 1);
  /** across: -0.5 = text left edge .. 0.5 = text right edge */
  /** world position (the group may be moved / turned about y) */
  const at = (s: number, across = 0, lift = 0) => { const p = posOn(s, 1), d = dirAt(s), a = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
    group.updateMatrixWorld(); return group.localToWorld(p.addScaledVector(a, -across * W_M)).add(new THREE.Vector3(0, lift, 0)); };
  const dirW = (s: number) => dirAt(s).applyQuaternion(group.quaternion);
  const setPath = (fn: PathFn, across?: (s: number) => THREE.Vector3) => { pathFn = fn; acrossFn = across; curl = !across; dirty = true; };
  return { group, update, at, dir: dirW, lengthM, setPath };
};
