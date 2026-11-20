// HERO PROPS for "Lawnchair Larry", hand-built with care (realistic shapes, cartoon finish, no scenery outlines):
//  - 42 eight-foot latex WEATHER BALLOONS: teardrop lathe (round top -> short neck -> tied knot), milky translucent
//    latex shader (wrapped soft shade, sunlit glow through the skin, crisp highlight, soft rim), gentle wobble; four
//    tiers in a tall round cluster; thin white nylon lines knot -> ring -> chair frame; popped = curled rubber shreds.
//  - 1980s ALUMINIUM FOLDING LAWN CHAIR: rounded-bend tube frame, flat armrests, woven green + white webbing straps
//    (over / under at every crossing), clear plastic gallon WATER JUGS tied to both sides.
//  - BREAK-BARREL AIR RIFLE: grained wooden stock with a pistol grip, blued barrel + receiver, trigger guard, sights.
//  - CB RADIO with knobs + coiled cord to the hand mic, a small COOLER, a PARACHUTE PACK.
// Rig local origin = the SEAT CENTRE (seat webbing top y = 0), sitter faces +z.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, rng } from "./paint";
import { rbox } from "./planegeo";
import { NOINK } from "./ink";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const RING = V(0, 3.2, 0.0);        // tether ring above the chair (rig local)
export const BAL_R = 1.2;                  // 8-ft balloon: 2.4 m across

// ================= balloon latex shader =================
const BAL_VERT = /* glsl */ `
uniform float uTime; uniform float uPhase; uniform float uSquash;
varying vec3 vN; varying vec3 vW; varying float vH;
void main() {
  vec3 p = position;
  float w = sin(uTime * 1.7 + uPhase + p.y * 1.3) * 0.018 + sin(uTime * 2.9 + uPhase * 1.7 + p.x * 2.0) * 0.010;
  p += normal * w * (0.5 + 0.5 * smoothstep(-1.0, 1.0, p.y));
  p.y *= mix(1.0, 0.8, uSquash); p.xz *= mix(1.0, 1.12, uSquash);
  vH = position.y;
  vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const BAL_FRAG = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uBase; uniform float uAlpha;
varying vec3 vN; varying vec3 vW; varying float vH;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun);
  if (!gl_FrontFacing) N = -N;
  float nl = dot(N, L);
  float wrap = clamp((nl + 0.45) / 1.45, 0.0, 1.0); wrap = wrap * wrap * (3.0 - 2.0 * wrap);
  vec3 amb = mix(uGround, uSky, N.y * 0.5 + 0.5);
  vec3 col = uBase * (amb * 0.55 + uSunCol * wrap * 0.8);
  // light passing through the thin latex: a warm glow on the shaded side, strongest at the rim and toward the sun
  float thin = pow(1.0 - abs(dot(N, V)), 1.6);
  float through = pow(max(dot(-V, L), 0.0), 2.0) * 0.55 + 0.18;
  col += vec3(1.0, 0.93, 0.78) * uSunCol * thin * through * 0.45 * (1.0 - wrap * 0.5);
  // crisp highlight + soft sheen
  vec3 H = normalize(L + V);
  col += uSunCol * (pow(max(dot(N, H), 0.0), 140.0) * 0.9 + pow(max(dot(N, H), 0.0), 18.0) * 0.08);
  // the neck is a little denser / more yellow
  col *= mix(vec3(0.94, 0.9, 0.8), vec3(1.0), smoothstep(-1.0, -0.3, vH / 1.3));
  gl_FragColor = vec4(col, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const balloonUniforms = { uTime: { value: 0 }, uSun: { value: V(0.5, 0.78, 0.62).normalize() }, uSunCol: { value: new THREE.Color(1.15, 1.08, 0.98) }, uSky: { value: new THREE.Color(0.62, 0.72, 0.9) }, uGround: { value: new THREE.Color(0.55, 0.52, 0.46) } };
const balloonMat = (phase: number, base: THREE.Color) => new THREE.ShaderMaterial({
  vertexShader: BAL_VERT, fragmentShader: BAL_FRAG, side: THREE.DoubleSide,
  uniforms: { ...balloonUniforms, uPhase: { value: phase }, uBase: { value: base }, uSquash: { value: 0 }, uAlpha: { value: 1 } },
});
/** teardrop weather balloon: round top, narrowing to a short neck and a knot; origin at the knot (y = 0), top up */
export const balloonGeo = (R = BAL_R) => {
  // nearly round, slightly flattened on top; a small short neck and a tied knot (origin at the knot, top up)
  const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -0.02 * R), new THREE.Vector2(0.06 * R, 0.0), new THREE.Vector2(0.075 * R, 0.07 * R), new THREE.Vector2(0.09 * R, 0.13 * R), new THREE.Vector2(0.17 * R, 0.2 * R)];
  const c = 0.26 * R + 0.949 * R;
  for (let i = 0; i <= 36; i++) { const th = -1.25 + (i / 36) * (Math.PI / 2 + 1.25); const ky = th > 0 ? 0.88 : 1.0; pts.push(new THREE.Vector2(Math.max(0.001, R * Math.cos(th)), c + ky * R * Math.sin(th))); }
  const g = new THREE.LatheGeometry(pts, 40); g.computeVertexNormals();
  return { g, H: c + 0.88 * R };
};
const knotGeo = () => { const g = new THREE.TorusGeometry(0.05, 0.03, 8, 14); g.rotateX(Math.PI / 2); return g; };

// ================= rounded-bend tube paths =================
/** polyline with rounded corners (radius rr) as a CurvePath */
const rounded = (pts: THREE.Vector3[], rr: number) => {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let prev = pts[0].clone();
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    const d1 = b.clone().sub(a), d2 = c.clone().sub(b), r = Math.min(rr, d1.length() / 2, d2.length() / 2);
    const p1 = b.clone().sub(d1.normalize().multiplyScalar(r)), p2 = b.clone().add(d2.normalize().multiplyScalar(r));
    if (prev.distanceTo(p1) > 1e-4) path.add(new THREE.LineCurve3(prev, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2)); prev = p2;
  }
  path.add(new THREE.LineCurve3(prev, pts[pts.length - 1].clone()));
  return path;
};
const tubeGeo = (pts: THREE.Vector3[], rad: number, rr = 0.05, seg = 64) => new THREE.TubeGeometry(rounded(pts, rr) as unknown as THREE.Curve<THREE.Vector3>, seg, rad, 12);

// ================= textures =================
const woodGrain = () => ctex("ll3_gunwood", 512, 128, (g, r) => {
  g.fillStyle = "#8a4f26"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${50 + r() * 30},${25 + r() * 15},10,${0.25 + r() * 0.3})`; g.lineWidth = 2 + r() * 3; g.beginPath(); const y = r() * 128; g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 6 + (r() - 0.5) * 3); g.stroke(); }
  g.fillStyle = "rgba(255,220,170,0.12)"; g.fillRect(0, 20, 512, 18);
});
const packTex = () => ctex("ll3_pack", 256, 256, (g, r) => {
  g.fillStyle = "#5d6640"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.strokeStyle = "rgba(30,34,20,0.6)"; g.lineWidth = 4; g.setLineDash([8, 6]); g.strokeRect(14, 14, 228, 228); g.setLineDash([]);
  g.fillStyle = "#3e4429"; g.fillRect(0, 110, 256, 36);
});

const aluTex = () => ctex("ll3_alu", 128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "#8d939c"); gr.addColorStop(0.3, "#f4f6f8"); gr.addColorStop(0.5, "#c3c8cf"); gr.addColorStop(0.7, "#eef1f4"); gr.addColorStop(1, "#9aa0a8"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const strapTex = (col: string) => ctex("ll3_strap" + col, 128, 64, (g, r) => { g.fillStyle = col; g.fillRect(0, 0, 128, 64); for (let y = 2; y < 64; y += 5) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y, 128, 1.5); } for (let x = 0; x < 128; x += 4) { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x, 0, 1.5, 64); } g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 0, 128, 4); g.fillRect(0, 60, 128, 4); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * 128, r() * 64, 2, 2); } });
const plasticTex = (col: string) => ctex("ll3_plastic" + col, 128, 128, (g, r) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * 128, r() * 128, 2, 2); } });

// ================= the rig =================
export type Rig = {
  root: THREE.Group;              // place at the tether ring; rotation = sway
  chair: THREE.Group;             // seat centre frame
  balloons: THREE.Group[];        // each: the balloon body (+ knot), origin at its knot
  bmats: THREE.ShaderMaterial[];
  knots: THREE.Vector3[];         // rest knot positions (root local)
  lines: THREE.Mesh;              // nylon lines (rebuilt when balloons pop / drape)
  popOrder: number[];
  shreds: THREE.Group[];          // one shred burst per pop
  cooler: THREE.Group; cb: THREE.Group; pack: THREE.Mesh;
  setLines: (hidden: Set<number>, offsets?: Map<number, THREE.Vector3>) => void;
};
export const buildRig = (seed = 1, withLap = true): Rig => {
  const r = rng(seed);
  const root = new THREE.Group(), chair = new THREE.Group(); root.add(chair); chair.position.copy(RING).multiplyScalar(-1);
  const add = (m: THREE.Mesh, p: THREE.Object3D = chair) => { m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const alu = new THREE.MeshPhongMaterial({ map: aluTex(), shininess: 120, specular: "#ffffff" });
  // ---- frame (Sears-style): two side loops with rounded bends, cross tubes, flat armrests ----
  const W = 0.29, F = 0.24, BK = -0.22, Y0 = -0.36;             // half width, front / back of seat, floor level
  const frame: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const x = s * W;
    // front leg up to the arm, along the arm, down the back post: one bent tube
    frame.push(tubeGeo([V(x, Y0, F + 0.05), V(x, 0.2, F + 0.03), V(x, 0.22, BK + 0.02), V(x, 0.0, BK)], 0.0125, 0.06));
    // seat rail -> back upright (reclined), one tube
    frame.push(tubeGeo([V(x, 0.0, F), V(x, -0.015, BK), V(x, 0.62, BK - 0.17)], 0.0125, 0.05));
    // back leg (folding brace)
    frame.push(tubeGeo([V(x, 0.0, BK + 0.02), V(x, Y0, BK - 0.1)], 0.0125, 0.02));
    // armrest: flat white plastic pad on the arm tube
    // curved armrest: a white plastic cap arching over the arm tube from the back post to the front
    const arm = add(new THREE.Mesh(tubeGeo([V(x, 0.2, BK - 0.02), V(x, 0.255, (F + BK) / 2), V(x, 0.235, F + 0.06), V(x, 0.2, F + 0.08)], 0.022, 0.08, 40), new THREE.MeshPhongMaterial({ color: "#f2f1ea", shininess: 70, specular: "#888888" })));
    arm.scale.set(1.5, 1, 1); arm.position.x = x * -0.5;
  }
  const top = V(0, 0.62, BK - 0.17);
  frame.push(tubeGeo([V(-W, top.y, top.z), V(W, top.y, top.z)], 0.0125, 0.01, 8));
  frame.push(tubeGeo([V(-W, 0, F), V(W, 0, F)], 0.0125, 0.01, 8));
  frame.push(tubeGeo([V(-W, Y0, F + 0.05), V(W, Y0, F + 0.05)], 0.0125, 0.01, 8));
  frame.push(tubeGeo([V(-W, Y0, BK - 0.1), V(W, Y0, BK - 0.1)], 0.0125, 0.01, 8));
  // rivets / pivots
  for (const s of [-1, 1]) for (const [y, z] of [[0, BK], [0.0, F], [-0.18, BK - 0.04]]) { const g = new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10); g.rotateZ(Math.PI / 2); g.translate(s * (W + 0.012), y, z); frame.push(g); }
  add(new THREE.Mesh(mergeGeometries(frame), alu));
  // ---- woven webbing: straps over / under at every crossing ----
  const green = new THREE.MeshPhongMaterial({ map: strapTex("#2f8a4c"), shininess: 30, specular: "#333333", side: THREE.DoubleSide });
  const white = new THREE.MeshPhongMaterial({ map: strapTex("#f2f3ec"), shininess: 30, specular: "#333333", side: THREE.DoubleSide });
  /** a strap from a to b across a sagging surface; weave = +-1 per crossing (over / under) */
  const strap = (a: THREE.Vector3, b: THREE.Vector3, up: THREE.Vector3, sag: number, width: number, n: number, ph: number) => {
    const L = a.distanceTo(b), dir = b.clone().sub(a).normalize(), side = new THREE.Vector3().crossVectors(dir, up).normalize();
    const seg = 48, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, c = a.clone().lerp(b, u).addScaledVector(up, -sag * 4 * u * (1 - u) + 0.006 * Math.sin(Math.PI * (u * n + ph)));
      for (const s of [-1, 1]) { const p = c.clone().addScaledVector(side, (s * width) / 2); pos.push(p.x, p.y, p.z); }
    }
    for (let i = 0; i < seg; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    const uvs: number[] = []; for (let i = 0; i <= seg; i++) uvs.push((i / seg) * L * 4, 0, (i / seg) * L * 4, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  const sg: THREE.BufferGeometry[] = [], sw: THREE.BufferGeometry[] = [];
  const NS = 6, sw0 = 0.048;
  const UP = V(0, 1, 0);
  // seat: front-to-back straps + side-to-side straps
  for (let i = 0; i < NS; i++) { const x = -W + 0.035 + (i + 0.5) * ((2 * W - 0.07) / NS); (i % 2 ? sw : sg).push(strap(V(x, 0.0, F), V(x, -0.012, BK), UP, 0.03, sw0, NS, i)); }
  for (let j = 0; j < 5; j++) { const z = F - 0.03 - (j + 0.5) * ((F - BK - 0.06) / 5); (j % 2 ? sg : sw).push(strap(V(-W, -0.003, z), V(W, -0.003, z), UP, 0.03 * (1 - Math.pow((z - (F + BK) / 2) / ((F - BK) / 2), 2)), sw0, NS, j + 0.5)); }
  // back: vertical + horizontal straps on the reclined back plane
  const bn = top.clone().sub(V(0, 0, BK)).normalize(), bnorm = new THREE.Vector3().crossVectors(V(1, 0, 0), bn).normalize();
  for (let i = 0; i < NS; i++) { const x = -W + 0.035 + (i + 0.5) * ((2 * W - 0.07) / NS); (i % 2 ? sw : sg).push(strap(V(x, 0.0, BK), V(x, top.y, top.z), bnorm.clone().negate(), 0.025, sw0, 7, i)); }
  for (let j = 0; j < 6; j++) { const k = (j + 0.6) / 6.4, p = V(0, 0, BK).lerp(top, k); (j % 2 ? sg : sw).push(strap(V(-W, p.y, p.z), V(W, p.y, p.z), bnorm.clone().negate(), 0.02, sw0, NS, j + 0.5)); }
  add(new THREE.Mesh(mergeGeometries(sg), green)); add(new THREE.Mesh(mergeGeometries(sw), white));
  // ---- clear plastic gallon jugs on cords, both sides ----
  const jugGlass = new THREE.MeshPhongMaterial({ color: "#eef4f4", transparent: true, opacity: 0.42, shininess: 120, specular: "#ffffff", depthWrite: false, side: THREE.DoubleSide });
  const water = new THREE.MeshPhongMaterial({ color: "#bcd8e6", transparent: true, opacity: 0.38, shininess: 90, specular: "#ffffff", depthWrite: false });
  const capM = new THREE.MeshPhongMaterial({ color: "#2f6fb0", shininess: 50 });
  const cordM = new THREE.MeshLambertMaterial({ color: "#d9cdb0" });
  const jugs: [number, number, number][] = [[-0.45, 0.15, -0.55], [-0.47, -0.12, -0.7], [0.45, 0.13, -0.62], [0.47, -0.14, -0.5]];
  for (const [x, z, h] of jugs) {
    const j = new THREE.Group(); j.position.set(x, h, z); j.rotation.y = r() * 0.6 - 0.3; chair.add(j);
    const body = add(new THREE.Mesh(rbox(0.15, 0.24, 0.15, 0.035), jugGlass), j); body.position.y = 0.12; body.castShadow = false; body.renderOrder = 2;
    const wtr = add(new THREE.Mesh(rbox(0.135, 0.19, 0.135, 0.03), water), j); wtr.position.y = 0.1; wtr.castShadow = false; wtr.renderOrder = 1;
    const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.05, 16), jugGlass), j); sh.position.y = 0.265;
    const cap = add(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.025, 16), capM), j); cap.position.y = 0.3;
    const hd = add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 16, Math.PI), jugGlass), j); hd.position.set(0.035, 0.24, 0); hd.rotation.y = Math.PI / 2;
    add(new THREE.Mesh(tubeGeo([V(Math.sign(x) * W, 0.2, z), V(x * 0.96, (0.2 + h + 0.3) / 2, z), V(x, h + 0.29, z)], 0.005, 0.02, 12), cordM));
  }
  // ---- cooler on his lap, CB radio on it (coiled cord to the hand mic), parachute pack behind ----
  const cooler = new THREE.Group(), cb = new THREE.Group();
  { const red = new THREE.MeshPhongMaterial({ map: plasticTex("#c43a2c"), shininess: 60, specular: "#777777" }), wh = new THREE.MeshPhongMaterial({ map: plasticTex("#f3f1ea"), shininess: 60, specular: "#777777" });
    const b = add(new THREE.Mesh(rbox(0.3, 0.16, 0.2, 0.03), red), cooler); b.position.y = 0.08;
    const l = add(new THREE.Mesh(rbox(0.32, 0.045, 0.22, 0.02), wh), cooler); l.position.y = 0.175;
    const h = add(new THREE.Mesh(tubeGeo([V(-0.1, 0.19, 0), V(-0.1, 0.24, 0), V(0.1, 0.24, 0), V(0.1, 0.19, 0)], 0.009, 0.03, 16), wh), cooler); void h;
    const dk = new THREE.MeshPhongMaterial({ map: plasticTex("#2b2e33"), shininess: 50, specular: "#666666" }), chrome = new THREE.MeshPhongMaterial({ map: aluTex(), shininess: 110, specular: "#ffffff" });
    const box = add(new THREE.Mesh(rbox(0.17, 0.055, 0.12, 0.012), dk), cb); box.position.y = 0.0275;
    const face = add(new THREE.Mesh(rbox(0.15, 0.04, 0.005, 0.004), new THREE.MeshPhongMaterial({ color: "#a9aeb5", shininess: 80 })), cb); face.position.set(0, 0.03, 0.061);
    const disp = add(new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.014), new THREE.MeshBasicMaterial({ color: "#ff5a3a" })), cb); disp.position.set(-0.035, 0.033, 0.0645);
    for (const dx of [0.02, 0.05]) { const k = add(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 12), chrome), cb); k.rotation.x = Math.PI / 2; k.position.set(dx, 0.03, 0.068); }
    const mic = add(new THREE.Mesh(rbox(0.05, 0.075, 0.03, 0.014), dk), cb); mic.position.set(0.12, 0.04, 0.03); mic.rotation.z = -0.3;
    const coil: THREE.Vector3[] = []; for (let i = 0; i <= 120; i++) { const u = i / 120, a = u * Math.PI * 2 * 9; coil.push(V(0.085 + 0.035 * u + 0.008 * Math.cos(a), 0.035 - 0.02 * Math.sin(u * 3) + 0.008 * Math.sin(a), 0.055 - 0.02 * u)); }
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 240, 0.0025, 5), dk), cb);
    const ant = add(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.16, 6), chrome), cb); ant.position.set(-0.07, 0.13, -0.04);
    cb.position.set(-0.03, 0.2, 0.0); cooler.add(cb);
    cooler.position.set(0.0, 0.12, F + 0.02); if (withLap) chair.add(cooler); }
  const pack = add(new THREE.Mesh(rbox(0.38, 0.42, 0.16, 0.06), new THREE.MeshLambertMaterial({ map: packTex() })));
  pack.position.set(0, 0.3, BK - 0.08); pack.rotation.x = -0.27;
  // ---- balloons: four tiers, a tall round cluster ----
  const balloons: THREE.Group[] = [], bmats: THREE.ShaderMaterial[] = [], knots: THREE.Vector3[] = [];
  const { g: bg, H } = balloonGeo(), kg = knotGeo();
  const tiers: [number, number, number][] = [[6, 2.6, 2.4], [12, 4.6, 4.3], [14, 5.0, 6.8], [10, 3.6, 9.2]];   // count, radius, knot height above ring
  let n = 0;
  for (const [cnt, rad, h] of tiers) for (let i = 0; i < cnt; i++, n++) {
    const a = (i / cnt) * Math.PI * 2 + n * 0.37, rr = rad * (0.92 + 0.12 * r());
    const k = V(Math.cos(a) * rr, h + (r() - 0.5) * 0.6, Math.sin(a) * rr);
    const base = new THREE.Color().setHSL(0.11, 0.25 + 0.15 * r(), 0.9 + 0.04 * r());
    const m = balloonMat(r() * 6.28, base); bmats.push(m);
    const b = new THREE.Group(); b.position.copy(k); b.rotation.set((r() - 0.5) * 0.25 + Math.cos(a) * 0.15 * (rr / 5), r() * 6.28, (r() - 0.5) * 0.25 - Math.sin(a) * 0.15 * (rr / 5)); root.add(b);
    const body = new THREE.Mesh(bg, m); body.castShadow = true; body.receiveShadow = false; b.add(body);
    const kn = new THREE.Mesh(kg, m); kn.position.y = 0.02; b.add(kn);
    balloons.push(b); knots.push(k); void H;
  }
  // ---- nylon lines: ring -> knots, ring -> chair frame (rebuilt on pops / drape) ----
  const lineM = new THREE.MeshPhongMaterial({ color: "#f4f4ee", shininess: 40, specular: "#777777" });
  const lines = new THREE.Mesh(new THREE.BufferGeometry(), lineM); lines.castShadow = true; root.add(lines);
  const corners = [V(-W, 0.225, F - 0.02), V(W, 0.225, F - 0.02), V(-W, top.y, top.z), V(W, top.y, top.z)].map((c) => c.add(chair.position));
  const setLines = (hidden: Set<number>, offsets?: Map<number, THREE.Vector3>) => {
    const gs: THREE.BufferGeometry[] = [];
    for (const c of corners) gs.push(new THREE.TubeGeometry(new THREE.LineCurve3(c, V(0, 0, 0)), 1, 0.008, 5));
    knots.forEach((k, i) => { if (hidden.has(i)) return; const e = offsets?.get(i) ? k.clone().add(offsets.get(i)!) : k; gs.push(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0.02, 0), e), 1, 0.0055, 4)); });
    lines.geometry.dispose(); lines.geometry = mergeGeometries(gs);
  };
  setLines(new Set());
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20), alu); ring.rotation.x = Math.PI / 2; root.add(ring); }
  // pop order: three low balloons on the camera side (+z, +x), then more
  const popOrder = knots.map((k, i) => ({ i, s: k.y * 0.8 - k.z * 0.5 - k.x * 0.3 })).sort((a, b) => a.s - b.s).map((o) => o.i).slice(0, 8);
  // shreds: curled torn rubber strips
  const shredM = new THREE.MeshPhongMaterial({ color: "#efe7d4", shininess: 40, specular: "#555555", side: THREE.DoubleSide });
  const shreds = popOrder.map((_, j) => {
    const g = new THREE.Group(); g.visible = false; root.add(g);
    for (let q = 0; q < 6; q++) {
      const pts: THREE.Vector3[] = []; const L = 0.25 + r() * 0.3, curl = 2 + r() * 3;
      for (let i = 0; i <= 10; i++) { const u = i / 10, a = u * curl; pts.push(V(u * L, Math.sin(a) * 0.05 * u, (1 - Math.cos(a)) * 0.05 * u)); }
      const shape = new THREE.Shape(); shape.moveTo(0, -0.02); shape.lineTo(0.02, -0.02); shape.lineTo(0.02, 0.02); shape.lineTo(0, 0.02);
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.018, 3); geo.scale(1, 1, 0.25);
      const m = new THREE.Mesh(geo, shredM); m.userData = { v: V((r() - 0.5) * 2.4, 0.6 + r() * 1.4, (r() - 0.5) * 2.4), spin: V(r() * 6, r() * 6, r() * 6) }; g.add(m);
    }
    void j; return g;
  });
  return { root, chair, balloons, bmats, knots, lines, popOrder, shreds, cooler, cb, pack, setLines };
};

// ================= break-barrel air rifle =================
/** origin = the pistol grip (right hand), muzzle along +x, forestock (left hand) at x = 0.28; ~0.95 m long */
export const buildGun = () => {
  const g = new THREE.Group();
  const wood = new THREE.MeshPhongMaterial({ map: woodGrain(), shininess: 70, specular: "#7a5533" });
  const blued = new THREE.MeshPhongMaterial({ map: aluTex(), color: "#3a3f47", shininess: 100, specular: "#9aa2ac" });
  // stock side profile: curved butt, comb, narrow pistol grip dropping below the wrist, a fore-end tapering to the tip
  const s = new THREE.Shape();
  s.moveTo(-0.44, -0.075); s.quadraticCurveTo(-0.455, -0.02, -0.44, 0.04);          // curved butt end
  s.quadraticCurveTo(-0.32, 0.05, -0.14, 0.032);                                    // comb
  s.quadraticCurveTo(-0.08, 0.026, -0.04, 0.03);
  s.lineTo(0.34, 0.026); s.quadraticCurveTo(0.385, 0.022, 0.39, 0.008);              // fore-end top -> tip
  s.quadraticCurveTo(0.385, -0.01, 0.35, -0.012); s.lineTo(0.06, -0.022);            // tapered fore-end underside
  s.quadraticCurveTo(0.025, -0.025, 0.012, -0.045); s.quadraticCurveTo(0.0, -0.1, -0.03, -0.11);   // pistol grip front
  s.quadraticCurveTo(-0.055, -0.105, -0.05, -0.07); s.quadraticCurveTo(-0.07, -0.035, -0.13, -0.04);  // grip back -> belly
  s.quadraticCurveTo(-0.3, -0.06, -0.44, -0.075);
  const sg = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.009, bevelSegments: 4, curveSegments: 14 });
  sg.translate(0, 0, -0.015); { const p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.45) * 1.15, (p.getY(i) + 0.12) * 3.2); }
  g.add(new THREE.Mesh(sg, wood));
  // curved rubber butt pad
  const bp = new THREE.Shape(); bp.moveTo(0, -0.08); bp.quadraticCurveTo(-0.022, -0.02, 0, 0.045); bp.lineTo(0.012, 0.045); bp.quadraticCurveTo(-0.008, -0.02, 0.012, -0.08); bp.closePath();
  const bpg = new THREE.ExtrudeGeometry(bp, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2 }); bpg.translate(-0.452, 0, -0.02);
  g.add(new THREE.Mesh(bpg, new THREE.MeshPhongMaterial({ color: "#1f1a18", shininess: 20 })));
  // round receiver tube, breech, ROUND barrel, muzzle with a front sight, rear sight
  const cylX = (r0: number, r1: number, len: number, x: number, y: number, m: THREE.Material) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 24), m); c.rotation.z = -Math.PI / 2; c.position.set(x + len / 2, y, 0); g.add(c); return c; };
  cylX(0.017, 0.017, 0.25, -0.06, 0.047, blued);
  const brch = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.05, 24), blued); brch.rotation.z = -Math.PI / 2; brch.position.set(0.215, 0.049, 0); g.add(brch);
  cylX(0.0105, 0.0095, 0.42, 0.24, 0.05, blued);
  cylX(0.0135, 0.0135, 0.055, 0.64, 0.05, blued);
  const fs = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.022, 10), blued); fs.position.set(0.672, 0.07, 0); g.add(fs);
  const rs = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.022), blued); rs.position.set(0.17, 0.07, 0); g.add(rs);
  // trigger guard + trigger
  const tg = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0045, 8, 24, Math.PI * 1.1), blued); tg.rotation.z = Math.PI * 0.95; tg.position.set(0.035, -0.022, 0); g.add(tg);
  const tr = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 6, 12, Math.PI * 0.6), blued); tr.rotation.z = Math.PI * 1.15; tr.position.set(0.035, -0.01, 0); g.add(tr);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
};
/** cast-style ball hand (ink) to sit over a held prop */
export const inkHand = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: "#121014" })); m.layers.set(NOINK); return m; };
