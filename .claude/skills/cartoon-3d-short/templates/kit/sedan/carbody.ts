// The car's smooth body (lofted, not extruded): a rounded lower body (superellipse sections along x, rounded nose and
// tail in plan and side view, real wheel arches cut out with dark wheel wells) and a rounded greenhouse (stacked
// rounded rings: A / B / C pillars, domed roof, real window openings). Faces facing up get material group 1 (top), the
// rest group 0 (sides), each with its own planar UV, so painted textures never smear. Car frame: front +x, ground y 0.
import * as THREE from "three";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const spow = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);
/** monotone-ish smooth interpolation through knots (x descending or ascending) */
const knots = (pts: [number, number][]) => (x: number) => {
  const P = [...pts].sort((a, b) => a[0] - b[0]);
  if (x <= P[0][0]) return P[0][1]; if (x >= P[P.length - 1][0]) return P[P.length - 1][1];
  let i = 0; while (x > P[i + 1][0]) i++;
  const u = (x - P[i][0]) / (P[i + 1][0] - P[i][0]), s = u * u * (3 - 2 * u);
  return P[i][1] + (P[i + 1][1] - P[i][1]) * s;
};
export const X0 = -2.14, X1 = 2.24;
export const WHEELS: [number, number][] = [[1.32, 0.34], [-1.45, 0.34]];
const yTop = knots([[2.24, 0.6], [2.12, 0.8], [1.9, 0.88], [1.4, 0.94], [0.95, 0.99], [0.0, 1.01], [-1.3, 1.03], [-1.8, 1.01], [-2.06, 0.92], [-2.14, 0.8]]);
const yBot = knots([[2.24, 0.42], [2.1, 0.3], [1.9, 0.28], [-1.9, 0.28], [-2.08, 0.32], [-2.14, 0.42]]);
const hWid = knots([[2.24, 0.74], [2.05, 0.86], [1.6, 0.9], [-1.6, 0.9], [-2.0, 0.87], [-2.14, 0.8]]);
const N_SEC = 4;   // section roundness (superellipse exponent)
/** plan / side rounding of the ends (1 in the middle, -> 0 at the tips) */
const endK = (x: number) => { const s = (x - X0) / (X1 - X0), d = Math.abs(2 * s - 1); return Math.pow(1 - Math.pow(d, 6), 1 / 6); };
export const section = (x: number) => {
  const e = endK(x), yt = yTop(x), yb = yBot(x), yc = (yt + yb) / 2, hy = ((yt - yb) / 2) * (0.35 + 0.65 * e), hw = hWid(x) * (0.25 + 0.75 * e);
  return { yc, hy, hw };
};
/** a point on the body section at angle a (0 = +z side, pi/2 = top); tumblehome: the top is a little narrower */
const secPt = (x: number, a: number) => {
  const { yc, hy, hw } = section(x), c = Math.cos(a), s = Math.sin(a);
  const y = yc + hy * spow(s, 2 / N_SEC), tw = 1 - 0.08 * clamp((y - yc) / hy, 0, 1);
  return new THREE.Vector3(x, y, hw * tw * spow(c, 2 / N_SEC));
};
/** the body's top surface height at (x, z) */
export const bodyTopY = (x: number, z: number) => {
  const { yc, hy, hw } = section(x), k = clamp(Math.abs(z) / (hw * 0.92), 0, 0.999);
  return yc + hy * Math.pow(1 - Math.pow(k, N_SEC), 1 / N_SEC);
};
/** the body's side surface z (>0) at (x, y) */
export const bodySideZ = (x: number, y: number) => {
  const { yc, hy, hw } = section(x), k = clamp(Math.abs(y - yc) / hy, 0, 0.999), tw = 1 - 0.08 * clamp((y - yc) / hy, 0, 1);
  return hw * tw * Math.pow(1 - Math.pow(k, N_SEC), 1 / N_SEC);
};
/** the front-most body x at (y, z) (for lights, grille, plate) */
export const bodyFrontX = (y: number, z: number, front = true) => {
  const xs = front ? [X1, 1.5] : [X0, -1.5];
  for (let i = 0; i <= 400; i++) { const x = xs[0] + (xs[1] - xs[0]) * (i / 400), { yc, hy } = section(x); if (Math.abs(y - yc) < hy * 0.98 && Math.abs(z) < bodySideZ(x, y)) return x; }
  return xs[1];
};

type Tri = { p: THREE.Vector3[]; n: THREE.Vector3[] };
/** split triangles into side (0) / top (1) groups with planar UVs: sides use (x, y), tops use (x, z) */
const build = (tris: Tri[], topUV: (p: THREE.Vector3) => [number, number], sideUV: (p: THREE.Vector3) => [number, number]) => {
  const side: Tri[] = [], top: Tri[] = [];
  for (const t of tris) { const fn = new THREE.Vector3().subVectors(t.p[1], t.p[0]).cross(new THREE.Vector3().subVectors(t.p[2], t.p[0])).normalize(); (Math.abs(fn.y) > 0.62 ? top : side).push(t); }
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const add = (L: Tri[], f: (p: THREE.Vector3) => [number, number]) => { for (const t of L) for (let k = 0; k < 3; k++) { pos.push(t.p[k].x, t.p[k].y, t.p[k].z); nor.push(t.n[k].x, t.n[k].y, t.n[k].z); uv.push(...f(t.p[k])); } };
  add(side, sideUV); add(top, topUV);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.addGroup(0, side.length * 3, 0); g.addGroup(side.length * 3, top.length * 3, 1);
  return g;
};
/** grid -> triangles with smooth normals (from an indexed grid), skipping quads where skip(centroid) */
const gridTris = (P: THREE.Vector3[][], skip: (c: THREE.Vector3, n: THREE.Vector3) => boolean, wrap: boolean, flip = false) => {
  const R = P.length, C = P[0].length;
  const pos: number[] = []; for (const row of P) for (const p of row) pos.push(p.x, p.y, p.z);
  const idx: number[] = [];
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < (wrap ? C : C - 1); j++) { const j2 = (j + 1) % C, a = i * C + j, b = i * C + j2, c = (i + 1) * C + j, d = (i + 1) * C + j2; flip ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nA = g.attributes.normal, V = (k: number) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]), N = (k: number) => new THREE.Vector3(nA.getX(k), nA.getY(k), nA.getZ(k));
  const tris: Tri[] = [];
  for (let q = 0; q < idx.length; q += 3) {
    const p = [V(idx[q]), V(idx[q + 1]), V(idx[q + 2])], n = [N(idx[q]), N(idx[q + 1]), N(idx[q + 2])];
    const c = p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1 / 3), cn = n[0].clone().add(n[1]).add(n[2]).normalize();
    if (!skip(c, cn)) tris.push({ p, n });
  }
  return tris;
};

export const CABIN = { x0: -1.24, x1: 0.86, z: 0.76 };
/** the lower body: rounded sections along x, cabin well open at the top, wheel arches cut */
export const lowerBody = () => {
  const NX = 120, NA = 64, P: THREE.Vector3[][] = [];
  for (let i = 0; i <= NX; i++) { const x = X0 + (X1 - X0) * (i / NX), row: THREE.Vector3[] = []; for (let j = 0; j < NA; j++) row.push(secPt(x, (j / NA) * Math.PI * 2)); P.push(row); }
  // close the two ends with tiny end sections (the end rounding already shrinks them; add a centre point row)
  const capF = Array.from({ length: NA }, () => new THREE.Vector3(X1 + 0.004, section(X1).yc, 0)), capR = Array.from({ length: NA }, () => new THREE.Vector3(X0 - 0.004, section(X0).yc, 0));
  P.unshift(capR); P.push(capF);
  const skip = (c: THREE.Vector3) => {
    if (c.x > CABIN.x0 && c.x < CABIN.x1 && c.y > 0.8 && Math.abs(c.z) < CABIN.z) return true;                       // cabin well
    for (const [wx, wy] of WHEELS) if (Math.hypot(c.x - wx, c.y - wy) < 0.45 && Math.abs(c.z) > 0.25) return true;   // arches
    return false;
  };
  return build(gridTris(P, skip, true), (p) => [p.x * 0.9, p.z * 0.9], (p) => [(p.x + 2.2) / 4.4, p.y / 1.1]);
};
/** wheel wells: dark half tubes inside the arches */
export const wheelWells = (m: THREE.Material) => {
  const g = new THREE.Group();
  for (const [wx, wy] of WHEELS) for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 28, 1, true, Math.PI / 2, Math.PI), m);
    c.rotation.x = Math.PI / 2; c.rotation.y = 0; c.position.set(wx, wy, s * 0.52);
    c.rotateY(0); g.add(c);
  }
  return g;
};

// ---- the greenhouse: rounded rings stacked from the belt line to the domed roof ----
export const GH = { y0: 0.9, y1: 1.47, top: 1.53 };
export const ghFront = (y: number) => 0.95 - (y - 0.97) * (0.78 / 0.5);
export const ghRear = (y: number) => -1.5 + (y - 0.97) * (0.46 / 0.5);
export const ghHalf = (y: number) => 0.8 - clamp((y - 0.97) / 0.5) * 0.12;
const N_GH = 7;
export const greenhouse = () => {
  const NA = 384, rows: THREE.Vector3[][] = [];
  const ring = (y: number, shrink: number) => {
    const yy = Math.min(Math.max(y, 0.97), GH.y1), xf = ghFront(yy) - shrink, xr = ghRear(yy) + shrink, cx = (xf + xr) / 2, ax = (xf - xr) / 2, az = ghHalf(yy) - shrink, r: THREE.Vector3[] = [];
    for (let j = 0; j < NA; j++) { const a = (j / NA) * Math.PI * 2; r.push(new THREE.Vector3(cx + ax * spow(Math.cos(a), 2 / N_GH), y, az * spow(Math.sin(a), 2 / N_GH))); }
    return r;
  };
  for (let i = 0; i <= 48; i++) rows.push(ring(GH.y0 + (GH.y1 - GH.y0) * (i / 48), 0));
  for (let i = 1; i <= 6; i++) { const k = i / 6, a = k * Math.PI / 2; rows.push(ring(GH.y1 + (GH.top - GH.y1) * Math.sin(a), 0.1 * (1 - Math.cos(a)))); }
  const topY = GH.top + 0.008, cxTop = (ghFront(GH.y1) + ghRear(GH.y1)) / 2;
  rows.push(Array.from({ length: NA }, () => new THREE.Vector3(cxTop, topY, 0)));
  const skip = (c: THREE.Vector3, n: THREE.Vector3) => {
    const y = c.y, hw = ghHalf(y);
    if (y > 1.035 && y < 1.415 && Math.abs(c.z) > 0.8 * hw && Math.abs(n.x) < 0.75) {
      if (c.x > -0.12 && c.x < ghFront(y) - 0.12) return true;          // front side window (A + B pillar left)
      if (c.x > ghRear(y) + 0.17 && c.x < -0.27) return true;            // rear side window (B + C pillar left)
    }
    if (y > 1.0 && y < 1.44 && Math.abs(c.z) < hw - 0.13 && Math.abs(n.x) > 0.45) return true;   // windshield / rear glass
    return false;
  };
  return build(gridTris(rows, skip, true), (p) => [p.x * 0.9, p.z * 0.9], (p) => [(p.x + 2.2) / 4.4, p.y / 1.1]);
};
