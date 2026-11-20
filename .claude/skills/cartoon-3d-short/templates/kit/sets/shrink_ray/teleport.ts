// The Teleport Heist sets (hand-built, warm storybook look): modern bank VAULT (steel panels, round vault door, deposit
// boxes, cash shelves, laser emitters), the PORTAL effect (swirling warm white-gold disc, crackling arcs, sparks, light),
// GARY'S LIVING ROOM (couch, lamp, TV whose screen shows a live render target), NEWS STUDIO + MUGSHOT WALL (own scenes,
// rendered into the TV), the JAIL CELL BLOCK (long corridor, barred cells, caged warm lamps). Cash bundles + flying bills.
import * as THREE from "three";
import { V, std, mesh, roundedBox, signTex, glow, pool, rnd, lathe, tube } from "./world";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const R = (s: number) => { let st = s * 9301 + 49297; return () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; }; };
const tex = (w: number, h: number, rep: [number, number], draw: (x: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void, seed = 1) => {
  const r = R(seed); const t = signTex(w, h, (x, ww, hh) => draw(x, ww, hh, r)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const noise = (x: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, a: number, light = "255,240,215", dark = "60,40,25") => {
  for (let i = 0; i < n; i++) { const rr = 6 + r() * 60, px = r() * w, py = r() * h; const g = x.createRadialGradient(px, py, 0, px, py, rr); const c = r() > 0.5 ? light : dark;
    g.addColorStop(0, `rgba(${c},${a * (0.4 + r() * 0.6)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } };

// ================================================================== textures
export const MONEY: { img: HTMLImageElement | null } = { img: null };
export type TT = ReturnType<typeof teleTex>;
export const teleTex = () => ({
  // warm brushed steel wall panels with seams + rivets (panel = 1.2 m; texture covers 2.4 x 2.4 m)
  steel: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#b4aca0"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? "rgba(255,246,228,0.10)" : "rgba(70,60,50,0.08)"; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + (r() - 0.5) * 3); x.stroke(); }
    noise(x, w, h, r, 30, 0.12);
    for (const p of [0, w / 2]) { x.fillStyle = "rgba(50,40,32,0.65)"; x.fillRect(p, 0, 5, h); x.fillRect(0, p, w, 5); x.fillStyle = "rgba(255,244,224,0.35)"; x.fillRect(p + 5, 0, 3, h); x.fillRect(0, p + 5, w, 3); }
    for (const px of [0, w / 2]) for (const py of [0, h / 2]) for (const [ox, oy] of [[16, 16], [w / 2 - 16, 16], [16, h / 2 - 16], [w / 2 - 16, h / 2 - 16]]) {
      const cx = px + ox, cy = py + oy; const g = x.createRadialGradient(cx - 2, cy - 2, 0, cx, cy, 7); g.addColorStop(0, "#efe6d6"); g.addColorStop(1, "#6a5e52"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); } }, 3),
  // polished warm concrete tiles (1 m) with soft thick grout
  tiles: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#9c948a"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = ["#a69d90", "#9a9185", "#a2988a", "#958c80"][i * 2 + j]; x.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
    noise(x, w, h, r, 80, 0.14); for (let i = 0; i < 900; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,245,230,0.12)" : "rgba(60,50,40,0.12)"; x.fillRect(r() * w, r() * h, 2, 2); }
    x.fillStyle = "rgba(60,48,38,0.55)"; for (const p of [0, w / 2]) { x.fillRect(p - 3, 0, 6, h); x.fillRect(0, p - 3, w, 6); } }, 5),
  // US-style cash: muted green-grey bill with portrait oval, border + a cream paper band (bundle top)
  // REAL US CURRENCY (user rule 2026-11-18): the current $100 note (public-domain BEP scan, reduced) on every bill face;
  // a bundle top = the note + a mustard paper strap; a bundle side = many thin paper edges + the strap
  bill: signTex(512, 216, (x, w, h) => { if (MONEY.img) x.drawImage(MONEY.img, 0, 0, w, h); else { x.fillStyle = "#d8dccb"; x.fillRect(0, 0, w, h); }
    x.fillStyle = "rgba(255,236,200,0.06)"; x.fillRect(0, 0, w, h); }),
  bandTop: signTex(512, 216, (x, w, h) => { if (MONEY.img) x.drawImage(MONEY.img, 0, 0, w, h); else { x.fillStyle = "#d8dccb"; x.fillRect(0, 0, w, h); }
    const bw = w * 0.16, bx = w * 0.42; x.fillStyle = "#c9a04a"; x.fillRect(bx, 0, bw, h); x.fillStyle = "rgba(255,240,200,0.35)"; x.fillRect(bx, 0, bw, 4); x.fillStyle = "rgba(90,60,20,0.35)"; x.fillRect(bx + bw - 3, 0, 3, h); x.fillRect(bx, 0, 3, h);
    x.save(); x.translate(bx + bw / 2, h / 2); x.rotate(-Math.PI / 2); x.fillStyle = "#4a3410"; x.font = "bold 30px serif"; x.textAlign = "center"; x.fillText("$10,000", 0, 10); x.restore(); }),
  bundleSide: signTex(256, 64, (x, w, h) => { for (let i = 0; i < 64; i++) { x.fillStyle = ["#e9ebde", "#d7dcc8", "#eef0e4", "#cfd6bf"][i % 4]; x.fillRect(0, i, w, 1); }
    x.fillStyle = "rgba(60,80,50,0.25)"; for (let i = 0; i < 64; i += 3) x.fillRect(0, i, w, 0.6);
    x.fillStyle = "#c9a04a"; x.fillRect(w * 0.42, 0, w * 0.16, h); x.fillStyle = "rgba(90,60,20,0.4)"; x.fillRect(w * 0.42, 0, 2, h); x.fillRect(w * 0.58 - 2, 0, 2, h); }),
  // safe-deposit box doors: brushed steel, brass number plate + keyholes (texture = 4 x 4 doors)
  boxes: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#3a3430"; x.fillRect(0, 0, w, h); const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const px = i * s + 7, py = j * s + 7, q = s - 14; const g = x.createLinearGradient(px, py, px + q, py + q); g.addColorStop(0, "#d2c8b6"); g.addColorStop(1, "#9c9282"); x.fillStyle = g; x.fillRect(px, py, q, q);
      x.fillStyle = "rgba(255,250,236,0.4)"; x.fillRect(px, py, q, 4); x.fillStyle = "#c89a48"; x.fillRect(px + q * 0.3, py + q * 0.18, q * 0.4, q * 0.16); x.fillStyle = "#5a4020"; x.font = `bold ${Math.round(q * 0.12)}px sans-serif`; x.fillText(String(100 + i * 4 + j + Math.floor(r() * 3)), px + q * 0.36, py + q * 0.31);
      for (const k of [0.38, 0.62]) { x.fillStyle = "#c89a48"; x.beginPath(); x.arc(px + q * k, py + q * 0.66, q * 0.07, 0, 7); x.fill(); x.fillStyle = "#2a1e10"; x.fillRect(px + q * k - 2, py + q * 0.63, 4, q * 0.08); } } }, 7),
  // warm cream painted cinder block (jail): 0.4 x 0.2 m blocks, soft mortar
  block: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#d8c8a8"; x.fillRect(0, 0, w, h); const bw = w / 3, bh = h / 6;
    for (let j = 0; j < 6; j++) for (let i = -1; i < 4; i++) { const px = i * bw + (j % 2) * bw / 2; x.fillStyle = ["#e2d2b2", "#dacaa8", "#e6d8ba", "#d4c4a2"][Math.floor(r() * 4)]; x.fillRect(px + 4, j * bh + 4, bw - 8, bh - 8);
      x.fillStyle = "rgba(255,248,230,0.35)"; x.fillRect(px + 4, j * bh + 4, bw - 8, 3); }
    noise(x, w, h, r, 50, 0.12); x.fillStyle = "rgba(120,96,70,0.18)"; for (let i = 0; i < 400; i++) x.fillRect(r() * w, r() * h, 2, 2); }, 9),
  // a lower stripe band for the jail walls (painted warm teal-grey wainscot)
  jailFloor: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#a89e8c"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 90, 0.16);
    for (let i = 0; i < 1500; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,240,220,0.1)" : "rgba(60,46,34,0.12)"; x.fillRect(r() * w, r() * h, 2, 2); }
    x.fillStyle = "rgba(70,56,44,0.35)"; x.fillRect(0, 0, w, 4); x.fillRect(0, 0, 4, h); }, 11),
  // warm damask wallpaper (living room)
  paper: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#d8b47a"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 40, 0.1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = (i + (j % 2) * 0.5) * w / 4 + w / 8, cy = j * h / 4 + h / 8; x.fillStyle = "rgba(170,120,60,0.35)";
      x.beginPath(); x.ellipse(cx, cy, 18, 30, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, cy - 34, 8, 10, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, cy + 34, 8, 10, 0, 0, 7); x.fill();
      x.strokeStyle = "rgba(240,210,150,0.4)"; x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy, 24, 38, 0, 0, 7); x.stroke(); }
    for (let i = 0; i < w; i += w / 16) { x.fillStyle = "rgba(160,110,60,0.12)"; x.fillRect(i, 0, 4, h); } }, 13),
  oak: tex(512, 512, [1, 1], (x, w, h, r) => { const n = 6, bw = h / n; for (let i = 0; i < n; i++) { x.fillStyle = ["#a8743e", "#b6814a", "#9c6a38", "#bd8a52"][Math.floor(r() * 4)]; x.fillRect(0, i * bw, w, bw);
      for (let k = 0; k < 16; k++) { const y = i * bw + r() * bw; x.strokeStyle = r() > 0.5 ? "rgba(90,52,24,0.22)" : "rgba(240,200,150,0.16)"; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(0, y); for (let s = 1; s <= 10; s++) x.lineTo(s * w / 10, y + Math.sin(s + k) * 2); x.stroke(); }
      x.fillStyle = "rgba(50,28,12,0.7)"; x.fillRect(0, i * bw + bw - 5, w, 5); x.fillRect((r() * 0.6 + 0.2) * w, i * bw, 4, bw); } }, 15),
  rug: signTex(512, 360, (x, w, h) => { x.fillStyle = "#8a2e24"; x.fillRect(0, 0, w, h); x.strokeStyle = "#e0b060"; x.lineWidth = 14; x.strokeRect(20, 20, w - 40, h - 40); x.strokeStyle = "#2a3a5a"; x.lineWidth = 10; x.strokeRect(44, 44, w - 88, h - 88);
    x.fillStyle = "#c87a3a"; x.beginPath(); x.ellipse(w / 2, h / 2, 110, 70, 0, 0, 7); x.fill(); x.fillStyle = "#e8c070"; x.beginPath(); x.ellipse(w / 2, h / 2, 60, 36, 0, 0, 7); x.fill();
    for (const [px, py] of [[90, 90], [w - 90, 90], [90, h - 90], [w - 90, h - 90]]) { x.fillStyle = "#e0b060"; x.beginPath(); x.arc(px, py, 22, 0, 7); x.fill(); } }),
  fabric: tex(256, 256, [2, 2], (x, w, h, r) => { x.fillStyle = "#6a7a52"; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { x.fillStyle = `rgba(40,50,30,${0.1 + r() * 0.1})`; x.fillRect(i, 0, 2, h); x.fillStyle = `rgba(200,210,170,${0.05 + r() * 0.06})`; x.fillRect(0, i, w, 2); } noise(x, w, h, r, 20, 0.12); }, 17),
});

// ================================================================== cash
const BUN = { w: 0.16, h: 0.034, d: 0.068 };
const bunMats = (T: TT) => { const side = std({ map: T.bundleSide, roughness: 0.8, emissive: "#ffd890", emissiveIntensity: 0.015 }), top = std({ map: T.bandTop, roughness: 0.55, emissive: "#ffd890", emissiveIntensity: 0.02 });
  return [side, side, top, top, side, side]; };
/** a neat stack of banded cash bundles (instanced): rows x cols x layers, with a little jitter */
export const makeCashStack = (T: TT, cols: number, rows: number, layers: number, seed = 1) => {
  const n = cols * rows * layers; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(BUN.w, BUN.h, BUN.d), bunMats(T), n); im.castShadow = true; im.receiveShadow = true;
  const r = R(seed); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let l = 0; l < layers; l++) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { e.set(0, (r() - 0.5) * 0.08, 0); q.setFromEuler(e);
    m.compose(V((i - (cols - 1) / 2) * (BUN.w + 0.006) + (r() - 0.5) * 0.008, BUN.h / 2 + l * BUN.h, (j - (rows - 1) / 2) * (BUN.d + 0.006)), q, V(1, 1, 1)); im.setMatrixAt(k++, m); }
  return im; };
/** single loose bundles (for bursting off the shelves / the duffel) */
export const makeBundle = (T: TT) => mesh(new THREE.BoxGeometry(BUN.w, BUN.h, BUN.d), bunMats(T) as unknown as THREE.Material);
/** n loose flying bills: double-sided planes; tick places them on ballistic flutter paths */
export const makeBills = (T: TT, n: number) => { const g = new THREE.Group(); const m = std({ map: T.bill, side: THREE.DoubleSide, roughness: 0.7, emissive: "#ffe0a0", emissiveIntensity: 0.06 });
  const list = Array.from({ length: n }, () => { const b = mesh(new THREE.PlaneGeometry(0.156, 0.066), m, false); g.add(b); return b; });
  /** burst from p0 at time t0 toward dir (spread), gravity + flutter; floor at y=0 */
  const tick = (t: number, t0: number, p0: THREE.Vector3, dir: THREE.Vector3, spread = 1, speed = 4) => list.forEach((b, i) => {
    const a = t - t0 - rnd(i * 3) * 0.12; b.visible = a > 0; if (a <= 0) return;
    const v = dir.clone().normalize().multiplyScalar(speed * (0.6 + rnd(i * 5) * 0.7)).add(V((rnd(i * 7) - 0.5) * 3 * spread, (rnd(i * 11) - 0.3) * 2.2 * spread, (rnd(i * 13) - 0.5) * 3 * spread));
    const drag = 1 - Math.exp(-a * 2.2); const p = p0.clone().addScaledVector(v, drag / 2.2); p.y += -0.55 * a * a * 0.6 + 0.08 * Math.sin(a * 7 + i);
    p.x += 0.1 * Math.sin(a * 5 + i * 2); b.position.copy(p); if (b.position.y < 0.005) b.position.y = 0.005;
    b.rotation.set(a * (3 + rnd(i) * 5) + i, a * (2 + rnd(i * 2) * 4), a * (1 + rnd(i * 9) * 3)); });
  return { g, list, tick }; };

// ================================================================== the PORTAL
const PORTAL_FRAG = `
uniform float uT; uniform float uOpen; uniform float uGain; uniform float uAlpha; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 p = vUv*2.-1.; float r = length(p); float a = atan(p.y, p.x);
  float R = uOpen; if (r > R*1.08) discard;
  float sw = a*3. + r*9. - uT*7.;
  float arms = 0.5+0.5*sin(sw); float arms2 = 0.5+0.5*sin(a*5. - r*14. - uT*11. + 1.3);
  float nz = n2(p/(r+0.05)*1.7 + vec2(uT*0.9, -uT*0.6) + r*5.0);
  float core = exp(-r*r/(0.18*R*R+1e-4));
  float rim = exp(-pow((r - R*0.97)/(0.06*R+1e-4), 2.));
  vec3 gold = vec3(1.0, 0.74, 0.30), white = vec3(1.0, 0.93, 0.74), amber = vec3(0.92, 0.36, 0.08);
  vec3 c = mix(amber*0.75, gold*1.15, arms*arms) * (0.5 + 0.7*nz) ;
  c = mix(c, white, arms2*0.3*smoothstep(0.9,0.2,r/R));
  c += vec3(1.0,0.86,0.6)*core*0.9 + vec3(1.0,0.78,0.42)*rim*1.6;
  float edge = smoothstep(R*1.08, R*0.9, r);
  float lum = (0.9 + 0.9*arms*nz) * (1.0 - 0.35*smoothstep(0.3,0.9,r/R));
  gl_FragColor = vec4(c*lum*1.05*uGain, edge*uAlpha);
}`;
export const makePortal = () => {
  const g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({ vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: PORTAL_FRAG,
    uniforms: { uT: { value: 0 }, uOpen: { value: 1 }, uGain: { value: 1 }, uAlpha: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); g.add(disc);
  const halo = glow("#ffa850", 7, 0.5); g.add(halo); halo.position.z = 0.4;
  const halo2 = glow("#ffd890", 3, 0.35); g.add(halo2); halo2.position.z = 0.02;
  const light = new THREE.PointLight("#ffcc80", 0, 14, 1.3); light.position.z = 0.6; g.add(light);
  // crackling arcs: jagged gold-white lines around the rim (regenerated every 2 frames)
  const arcM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.3, 1.2), transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const arcs: THREE.Mesh[] = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), arcM); g.add(m); return m; });
  // sparks streaking outward
  const spM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 1.0), toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const sparks: THREE.Mesh[] = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.002, 0.16, 4), spM); m.geometry.rotateX(Math.PI / 2); g.add(m); return m; });
  let lastKey = -1;
  /** k = size 0..1 (opening / snapping shut), radius in metres */
  const tick = (t: number, k: number, radius = 1.2) => {
    g.visible = k > 0.01; if (!g.visible) { light.intensity = 0; return; }
    mat.uniforms.uT.value = t; mat.uniforms.uOpen.value = 0.92; disc.scale.setScalar(radius * k);
    halo.scale.setScalar(radius * 3.6 * k); halo.material.opacity = 0.32 * k; halo2.scale.setScalar(radius * 2.4 * k);
    light.intensity = 13 * k * (0.92 + 0.08 * Math.sin(t * 13));
    const key = Math.floor(t * 15);
    if (key !== lastKey) { lastKey = key; arcs.forEach((m, i) => { const r = R(key * 31 + i * 7); const a0 = r() * Math.PI * 2, len = 0.5 + r() * 0.9; const pts: THREE.Vector3[] = [];
      const n = 9; for (let s = 0; s <= n; s++) { const a = a0 + (s / n) * len, rr = radius * k * (0.95 + (r() - 0.3) * 0.32 + (s > 0 && s < n ? 0.12 * Math.sin(s * 2.1) : 0)); pts.push(V(Math.cos(a) * rr, Math.sin(a) * rr, 0.03 + r() * 0.08)); }
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1), 24, 0.012 + r() * 0.01, 4); m.visible = r() < 0.8; }); }
    sparks.forEach((s, i) => { const life = 0.5, ph = ((t * 1.0 + rnd(i * 3)) % life) / life; const a = rnd(i * 5) * Math.PI * 2; const rr = radius * k * (0.9 + ph * 1.4);
      s.position.set(Math.cos(a) * rr, Math.sin(a) * rr - ph * ph * 0.4, 0.1 + ph * 1.2 * rnd(i * 7)); s.lookAt(g.localToWorld(V(Math.cos(a) * 3, Math.sin(a) * 3, 1.0))); s.scale.setScalar(k * (1 - ph)); });
  };
  return { g, tick, light, mat };
};

// ================================================================== the VAULT (origin = room centre on the floor)
export const VAULT = { x0: -2.9, x1: 3.1, z0: -5.0, z1: 4.6, h: 3.4 };
export const PORTAL_V = V(-0.75, 1.6, -4.55);     // the portal's centre in front of the back wall
export const makeVault = (T: TT) => {
  const g = new THREE.Group(); const Vt = VAULT, W = Vt.x1 - Vt.x0, D = Vt.z1 - Vt.z0;
  const stM = (w: number, h: number) => { const m = std({ map: T.steel.clone(), color: "#bcb6ac", roughness: 0.42, metalness: 0.42 }); m.map!.repeat.set(w / 2.4, h / 2.4); m.map!.needsUpdate = true; return m; };
  const fl = mesh(new THREE.PlaneGeometry(W, D), (() => { const m = std({ map: T.tiles.clone(), roughness: 0.42 }); m.map!.repeat.set(W / 2, D / 2); m.map!.needsUpdate = true; return m; })(), false);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (Vt.z0 + Vt.z1) / 2); g.add(fl);
  const wallMats: THREE.MeshStandardMaterial[] = [];
  const wall = (w: number, h: number, pos: THREE.Vector3, ry: number) => { const mm = stM(w, h); wallMats.push(mm); const m = mesh(new THREE.PlaneGeometry(w, h), mm, false); m.position.copy(pos); m.rotation.y = ry; g.add(m); return m; };
  wall(W, Vt.h, V(0, Vt.h / 2, Vt.z0), 0); wall(D, Vt.h, V(Vt.x0, Vt.h / 2, (Vt.z0 + Vt.z1) / 2), Math.PI / 2); wall(D, Vt.h, V(Vt.x1, Vt.h / 2, (Vt.z0 + Vt.z1) / 2), -Math.PI / 2);
  wall(W, Vt.h, V(0, Vt.h / 2, Vt.z1), Math.PI);
  const ceil = mesh(new THREE.PlaneGeometry(W, D), std({ color: "#8a8078", roughness: 0.9 }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, Vt.h, (Vt.z0 + Vt.z1) / 2); g.add(ceil);
  // dark steel skirting + crown trim (hides wall/floor seams)
  const trimM = std({ color: "#5a524a", roughness: 0.5, metalness: 0.25 });
  for (const [w, x, z, ry] of [[W, 0, Vt.z0 + 0.03, 0], [D, Vt.x0 + 0.03, (Vt.z0 + Vt.z1) / 2, Math.PI / 2], [D, Vt.x1 - 0.03, (Vt.z0 + Vt.z1) / 2, Math.PI / 2]] as number[][]) {
    for (const y of [0.06, Vt.h - 0.06]) { const b = mesh(roundedBox(w, 0.12, 0.06, 0.02, 2), trimM); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); } }
  // ---- the round vault door (closed) on the back wall, right of the portal
  const door = new THREE.Group(); door.position.set(1.95, 1.55, Vt.z0 + 0.02); g.add(door);
  { const frameM = std({ color: "#8a8276", roughness: 0.45, metalness: 0.35 }), faceM = std({ color: "#b8ae9e", roughness: 0.4, metalness: 0.35 }), brass = std({ color: "#d8a850", roughness: 0.35, metalness: 0.5, emissive: "#6a4010", emissiveIntensity: 0.25 });
    const ring = mesh(new THREE.TorusGeometry(1.2, 0.13, 20, 64), frameM); ring.position.z = 0.1; door.add(ring);
    const face = mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.22, 64), faceM); face.rotation.x = Math.PI / 2; face.position.z = 0.12; door.add(face);
    for (let i = 0; i < 3; i++) { const rr = mesh(new THREE.TorusGeometry(0.4 + i * 0.25, 0.022, 8, 64), frameM); rr.position.z = 0.24; door.add(rr); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12), brass); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.25); door.add(b); }
    const wheel = new THREE.Group(); wheel.position.z = 0.32; door.add(wheel);
    const hub = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 24), brass); hub.rotation.x = Math.PI / 2; wheel.add(hub);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const sp = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 10), brass); sp.position.set(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
      const kn = mesh(new THREE.SphereGeometry(0.045, 12, 8), brass); kn.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0); wheel.add(kn); }
    const hinge = mesh(roundedBox(0.22, 0.9, 0.3, 0.05, 3), frameM); hinge.position.set(-1.3, 0, 0.12); door.add(hinge);
    door.userData.wheel = wheel; }
  // ---- safe-deposit wall (right wall, back half) + steel cash shelves (left wall + right-front)
  { const bw = 3.6, bh = 2.4; const m = std({ map: T.boxes.clone(), roughness: 0.5, metalness: 0.25 }); m.map!.repeat.set(bw / 1.2, bh / 1.2); m.map!.needsUpdate = true;
    const b = mesh(new THREE.BoxGeometry(0.12, bh, bw), [trimM, m, trimM, trimM, trimM, trimM] as unknown as THREE.Material); b.position.set(Vt.x1 - 0.06, 0.25 + bh / 2, -2.9); g.add(b);
    const base = mesh(roundedBox(0.4, 0.25, bw, 0.03, 2), trimM); base.position.set(Vt.x1 - 0.2, 0.125, -2.9); g.add(base); }
  const shelves: THREE.Group[] = [];
  const shelfUnit = (len: number, pos: THREE.Vector3, ry: number, seed: number) => { const s = new THREE.Group(); s.position.copy(pos); s.rotation.y = ry; g.add(s); shelves.push(s);
    const postM = std({ color: "#6e665c", roughness: 0.45, metalness: 0.35 }), boardM = std({ color: "#9a9284", roughness: 0.5, metalness: 0.25 });
    for (const x of [-len / 2, len / 2]) for (const z of [-0.22, 0.22]) { const p = mesh(roundedBox(0.05, 2.5, 0.05, 0.012, 2), postM); p.position.set(x, 1.25, z); s.add(p); }
    const levels = [0.12, 0.72, 1.32, 1.92, 2.45];
    levels.forEach((y, li) => { const b = mesh(roundedBox(len + 0.06, 0.04, 0.5, 0.012, 2), boardM); b.position.set(0, y, 0); s.add(b);
      if (li < 4) { const nst = Math.floor(len / 0.5); for (let i = 0; i < nst; i++) { const st = makeCashStack(T, 2, 5, 3 + Math.floor(rnd(seed + li * 7 + i) * 6), seed * 13 + li * 5 + i);
        st.position.set(-len / 2 + 0.27 + i * 0.5, y + 0.02, 0.0); st.rotation.y = Math.PI / 2 + (rnd(i + li) - 0.5) * 0.06; s.add(st); } } });
    return s; };
  shelfUnit(3.0, V(Vt.x0 + 0.32, 0, -2.9), Math.PI / 2, 1);
  shelfUnit(3.0, V(Vt.x0 + 0.32, 0, 1.0), Math.PI / 2, 2);
  shelfUnit(2.4, V(Vt.x1 - 0.32, 0, 1.4), -Math.PI / 2, 3);
  // a pallet of shrink-wrapped cash bricks in the middle (rich foreground)
  { for (const [px, pz, py] of [[2.2, -3.8, -0.3]]) { const pal = new THREE.Group(); pal.position.set(px, 0, pz); pal.rotation.y = py; g.add(pal); const wd = std({ color: "#b8885a", roughness: 0.8 });
    for (let i = 0; i < 3; i++) { const sl = mesh(roundedBox(1.0, 0.04, 0.16, 0.01, 2), wd); sl.position.set(0, 0.12, (i - 1) * 0.38); pal.add(sl); }
    for (const x of [-0.42, 0, 0.42]) { const bl = mesh(roundedBox(0.12, 0.1, 0.9, 0.01, 2), wd); bl.position.set(x, 0.05, 0); pal.add(bl); }
    const st = makeCashStack(T, 6, 12, 5, 77); st.position.y = 0.14; pal.add(st); } }
  // laser emitters (little black boxes with red lenses) on both side walls
  const lensM = std({ color: "#ff4030", emissive: "#ff2010", emissiveIntensity: 1.6, roughness: 0.3 });
  const emitters: THREE.Vector3[] = [];
  for (const [x, z, y] of [[Vt.x0 + 0.05, -3.8, 0.55], [Vt.x0 + 0.05, -0.6, 1.25], [Vt.x0 + 0.05, 2.6, 0.85], [Vt.x1 - 0.05, -0.2, 0.7], [Vt.x1 - 0.05, 3.2, 1.45]] as number[][]) {
    const e = mesh(roundedBox(0.1, 0.12, 0.16, 0.02, 2), std({ color: "#2a2624", roughness: 0.5 })); e.position.set(x + Math.sign(-x) * 0.05, y, z); g.add(e);
    const l = mesh(new THREE.SphereGeometry(0.03, 12, 8), lensM); l.position.set(x + Math.sign(-x) * 0.11, y, z); g.add(l); emitters.push(V(x + Math.sign(-x) * 0.12, y, z)); }
  // red laser beams: bright glowing core + soft red glow sheath + a wide faint halo, a glowing red DOT where each hits the wall
  const beamCore = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 0.5, 0.35), toneMapped: false });
  const beamSoft = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.12, 0.06), toneMapped: false, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  const beamHalo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.06, 0.03), toneMapped: false, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending });
  const beams = emitters.map(() => { const b = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 8), beamCore);
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 10), beamSoft), s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 12), beamHalo); b.add(c, s1, s2); g.add(b); b.visible = false;
    const dot = glow("#ff2a14", 0.45, 1.0); const core = glow("#ffd0c0", 0.09, 1.0); const d = new THREE.Group(); d.add(dot, core); g.add(d); d.visible = false; b.userData.dot = d;
    const em = glow("#ff3018", 0.3, 0.9); g.add(em); em.visible = false; b.userData.em = em; return b; });
  const setBeam = (i: number, a: THREE.Vector3, b: THREE.Vector3) => { const bm = beams[i]; bm.visible = true; bm.position.copy(a).lerp(b, 0.5); bm.scale.set(1, a.distanceTo(b), 1); bm.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    const d = bm.userData.dot as THREE.Group; d.visible = true; d.position.copy(b).addScaledVector(b.clone().sub(a).normalize(), -0.02); const em = bm.userData.em as THREE.Sprite; em.visible = true; em.position.copy(a); };
  const hideBeams = () => beams.forEach((b) => { b.visible = false; (b.userData.dot as THREE.Object3D).visible = false; (b.userData.em as THREE.Object3D).visible = false; });
  // warm recessed ceiling lights (glowing panels + pools)
  const lamps: THREE.PointLight[] = [];
  const panM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.05), toneMapped: false });
  for (const [x, z] of [[-1.3, -3.2], [1.5, -3.2], [-1.3, 0.2], [1.5, 0.2], [0, 3.2]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), panM); p.rotation.x = Math.PI / 2; p.position.set(x, Vt.h - 0.01, z); g.add(p);
    const rim = mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 32), trimM, false); rim.rotation.x = Math.PI / 2; rim.position.set(x, Vt.h - 0.02, z); g.add(rim);
    const L = new THREE.PointLight("#ffb870", 4.2, 7.5, 1.5); L.position.set(x, Vt.h - 0.3, z); g.add(L); lamps.push(L);
    const pl = pool(1.4, "#ffb868", 0.32); pl.position.set(x, 0.006, z); g.add(pl); }
  // a red rotating alarm beacon over the door (off until the alarm)
  const beacon = new THREE.Group(); beacon.position.set(1.95, 3.05, Vt.z0 + 0.12); g.add(beacon);
  { const dome = mesh(new THREE.SphereGeometry(0.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: "#c02818", emissive: "#ff2010", emissiveIntensity: 0.2, transparent: true, opacity: 0.9 })); beacon.add(dome); beacon.userData.dome = dome; }
  return { g, door, shelves, emitters, beams, setBeam, hideBeams, lamps, beacon, wallMats };
};

// ================================================================== GARY'S LIVING ROOM (origin = room centre on the floor), night
export const LIV = { x0: -3.2, x1: 3.2, z0: -2.6, z1: 3.4, h: 2.7 };
export const TVPOS = V(0.2, 1.22, -2.48);   // the TV screen centre (on the back wall stand)
export const TVSIZE = [1.36, 0.765] as const;
export const makeLiving = (T: TT) => {
  const g = new THREE.Group(); const L = LIV, W = L.x1 - L.x0, D = L.z1 - L.z0;
  const fl = mesh(new THREE.PlaneGeometry(W, D), (() => { const m = std({ map: T.oak.clone(), roughness: 0.6 }); m.map!.repeat.set(W / 1.6, D / 1.6); m.map!.needsUpdate = true; return m; })(), false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (L.z0 + L.z1) / 2); g.add(fl);
  const pm = (w: number) => { const m = std({ map: T.paper.clone(), roughness: 0.9 }); m.map!.repeat.set(w / 1.5, L.h / 1.5); m.map!.needsUpdate = true; return m; };
  const wall = (w: number, pos: THREE.Vector3, ry: number) => { const m = mesh(new THREE.PlaneGeometry(w, L.h), pm(w), false); m.position.copy(pos); m.rotation.y = ry; g.add(m); };
  wall(W, V(0, L.h / 2, L.z0), 0); wall(D, V(L.x0, L.h / 2, (L.z0 + L.z1) / 2), Math.PI / 2); wall(D, V(L.x1, L.h / 2, (L.z0 + L.z1) / 2), -Math.PI / 2); wall(W, V(0, L.h / 2, L.z1), Math.PI);
  const ceil = mesh(new THREE.PlaneGeometry(W, D), std({ color: "#e8d4b0" }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, L.h, (L.z0 + L.z1) / 2); g.add(ceil);
  const woodM = std({ map: T.oak, color: "#c08a58", roughness: 0.55 }), darkWood = std({ map: T.oak, color: "#7a4a2a", roughness: 0.55 });
  // wainscot + skirting
  for (const [w, x, z, ry] of [[W, 0, L.z0 + 0.02, 0], [D, L.x0 + 0.02, (L.z0 + L.z1) / 2, Math.PI / 2], [D, L.x1 - 0.02, (L.z0 + L.z1) / 2, Math.PI / 2]] as number[][]) {
    const wa = mesh(new THREE.BoxGeometry(w, 0.9, 0.03), darkWood); wa.position.set(x, 0.45, z); wa.rotation.y = ry; g.add(wa);
    const cap = mesh(roundedBox(w, 0.05, 0.06, 0.015, 2), woodM); cap.position.set(x, 0.92, z); cap.rotation.y = ry; g.add(cap); }
  const rug = mesh(new THREE.PlaneGeometry(3.0, 2.1), std({ map: T.rug, roughness: 0.95 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.004, 0.3); g.add(rug);
  // TV cabinet + the TV (rounded bezel; screen = a material whose map is set by the scene)
  const cab = mesh(roundedBox(2.0, 0.55, 0.45, 0.04, 3), woodM); cab.position.set(TVPOS.x, 0.275, L.z0 + 0.26); g.add(cab);
  for (const x of [-0.5, 0.5]) { const kn = mesh(new THREE.SphereGeometry(0.02, 10, 8), std({ color: "#d8a850", metalness: 0.5, roughness: 0.35 })); kn.position.set(TVPOS.x + x, 0.3, L.z0 + 0.49); g.add(kn);
    const dr = mesh(roundedBox(0.9, 0.42, 0.02, 0.02, 2), darkWood); dr.position.set(TVPOS.x + x, 0.28, L.z0 + 0.48); g.add(dr); }
  const tv = new THREE.Group(); tv.position.copy(TVPOS); g.add(tv);
  const bezel = mesh(roundedBox(TVSIZE[0] + 0.08, TVSIZE[1] + 0.08, 0.07, 0.03, 3), std({ color: "#1e1c1c", roughness: 0.4 })); tv.add(bezel);
  const screenM = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(TVSIZE[0], TVSIZE[1]), screenM); screen.position.z = 0.037; tv.add(screen);
  const overlay = new THREE.Mesh(new THREE.PlaneGeometry(TVSIZE[0], TVSIZE[1]), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false })); overlay.position.z = 0.039; tv.add(overlay);
  const stand = mesh(roundedBox(0.4, 0.05, 0.22, 0.02, 2), std({ color: "#1e1c1c" })); stand.position.set(TVPOS.x, 0.575, L.z0 + 0.22); g.add(stand);
  const neck = mesh(roundedBox(0.08, 0.2, 0.04, 0.01, 2), std({ color: "#1e1c1c" })); neck.position.set(TVPOS.x, 0.68, L.z0 + 0.12); g.add(neck);
  const tvGlow = new THREE.PointLight("#bcd0ff", 1.6, 4.5, 1.6); tvGlow.position.set(TVPOS.x, TVPOS.y, TVPOS.z + 0.8); g.add(tvGlow);
  // floor lamp (lit, warm shade) + side table + plant + bookshelf with junk inventions + framed pictures + window (night city)
  const lamp = new THREE.Group(); lamp.position.set(-1.55, 0, L.z0 + 0.5); g.add(lamp);
  { const brass = std({ color: "#c89a48", metalness: 0.5, roughness: 0.35 }); const base = mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24), brass); base.position.y = 0.02; lamp.add(base);
    const pole = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 10), brass); pole.position.y = 0.77; lamp.add(pole);
    const shadeM = std({ color: "#f2d8a8", emissive: "#ffb860", emissiveIntensity: 1.1, side: THREE.DoubleSide, roughness: 0.9 });
    const shade = mesh(lathe([[0.16, 0], [0.24, -0.28], [0.25, -0.29]], 32), shadeM, false); shade.position.y = 1.72; lamp.add(shade);
    const bulb = glow("#ffcf88", 1.4, 0.8); bulb.position.y = 1.55; lamp.add(bulb);
    const Ll = new THREE.PointLight("#ffb868", 6, 6, 1.4); Ll.position.y = 1.5; lamp.add(Ll); lamp.userData.light = Ll;
    const pl = pool(1.3, "#ffb060", 0.42); pl.position.y = 0.008; lamp.add(pl); }
  const shelf = new THREE.Group(); shelf.position.set(1.85, 0, L.z0 + 0.2); g.add(shelf);
  { const sm = woodM; const back = mesh(new THREE.BoxGeometry(1.0, 1.9, 0.03), darkWood); back.position.set(0, 0.95, -0.15); shelf.add(back);
    for (const x of [-0.5, 0.5]) { const s = mesh(new THREE.BoxGeometry(0.04, 1.9, 0.34), sm); s.position.set(x, 0.95, 0); shelf.add(s); }
    const r = R(5); for (const y of [0.02, 0.5, 0.98, 1.46, 1.88]) { const b = mesh(new THREE.BoxGeometry(1.0, 0.035, 0.34), sm); b.position.set(0, y, 0); shelf.add(b);
      if (y > 1.8) continue; let x = -0.46; while (x < 0.4) { const bw = 0.04 + r() * 0.04, bh = 0.24 + r() * 0.14; if (r() < 0.25) { x += 0.08; continue; }
        const bk = mesh(roundedBox(bw, bh, 0.22, 0.008, 1), std({ color: ["#8a2e24", "#2e4a6a", "#c8a050", "#4a6a3a", "#6a3a5a", "#d8c8a0"][Math.floor(r() * 6)], roughness: 0.8 })); bk.position.set(x + bw / 2, y + 0.02 + bh / 2, 0); bk.rotation.z = (r() - 0.5) * 0.1; shelf.add(bk); x += bw + 0.008; } }
    // a little tin robot (failed invention) on top
    const tin = std({ color: "#b8b0a0", metalness: 0.4, roughness: 0.4 }); const rb = new THREE.Group(); rb.position.set(-0.2, 1.9, 0); shelf.add(rb);
    const bd = mesh(roundedBox(0.16, 0.18, 0.12, 0.03, 2), tin); bd.position.y = 0.12; rb.add(bd); const hd = mesh(roundedBox(0.12, 0.1, 0.1, 0.03, 2), tin); hd.position.y = 0.27; rb.add(hd);
    for (const s of [-1, 1]) { const ey = mesh(new THREE.SphereGeometry(0.015, 8, 6), std({ color: "#ffcc60", emissive: "#ffaa30", emissiveIntensity: 1.2 })); ey.position.set(s * 0.025, 0.28, 0.051); rb.add(ey); } }
  const plant = new THREE.Group(); plant.position.set(-0.95, 0, L.z0 + 0.32); g.add(plant);
  { const pot = mesh(lathe([[0, 0], [0.14, 0], [0.18, 0.3], [0.19, 0.32], [0, 0.32]], 24), std({ color: "#b8603a", roughness: 0.8 })); plant.add(pot); const lm = std({ color: "#4a7a3a", roughness: 0.7, side: THREE.DoubleSide });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const lf = mesh(new THREE.SphereGeometry(0.12, 10, 8), lm); lf.scale.set(0.45, 0.15, 1.6); lf.position.set(Math.cos(a) * 0.14, 0.55 + rnd(i) * 0.35, Math.sin(a) * 0.14); lf.rotation.set(0.6 * Math.sin(a), -a, 0.5); plant.add(lf); } }
  const frames: THREE.Mesh[] = [];
  for (const [x, y, w, h, c1, c2] of [[-0.75, 1.95, 0.42, 0.32, "#e8a860", "#5a7aa0"], [1.05, 2.0, 0.36, 0.46, "#c8d8a0", "#8a5a3a"], [-2.3, 1.7, 0.5, 0.38, "#f0c080", "#7a4a8a"]] as [number, number, number, number, string, string][]) {
    const pic = signTex(128, 128, (x2, w2, h2) => { const gr = x2.createLinearGradient(0, 0, 0, h2); gr.addColorStop(0, c1); gr.addColorStop(1, c2); x2.fillStyle = gr; x2.fillRect(0, 0, w2, h2); x2.fillStyle = "rgba(60,40,30,0.5)"; x2.beginPath(); x2.moveTo(0, h2); x2.lineTo(w2 * 0.4, h2 * 0.55); x2.lineTo(w2 * 0.7, h2 * 0.75); x2.lineTo(w2, h2 * 0.5); x2.lineTo(w2, h2); x2.fill(); });
    const fr = mesh(roundedBox(w + 0.06, h + 0.06, 0.03, 0.01, 2), std({ color: "#6a3e20" })); fr.position.set(x, y, L.z0 + 0.03); g.add(fr);
    const im = mesh(new THREE.PlaneGeometry(w, h), std({ map: pic }), false); im.position.set(x, y, L.z0 + 0.047); g.add(im); frames.push(im); }
  // window on the left wall: night city with warm lit windows
  { const city = signTex(512, 384, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#14204a"); gr.addColorStop(0.7, "#3a3a6a"); gr.addColorStop(1, "#8a5a5a"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      const r = R(21); for (let i = 0; i < 60; i++) { x.fillStyle = "rgba(255,240,210,0.8)"; x.fillRect(r() * w, r() * h * 0.5, 2, 2); }
      let px = 0; while (px < w) { const bw = 30 + r() * 60, bh = 80 + r() * 200; x.fillStyle = ["#2a2440", "#30284a", "#26203a"][Math.floor(r() * 3)]; x.fillRect(px, h - bh, bw, bh);
        for (let yy = h - bh + 10; yy < h - 8; yy += 16) for (let xx = px + 6; xx < px + bw - 8; xx += 12) if (r() < 0.45) { x.fillStyle = r() < 0.7 ? "#ffc870" : "#ffe0a0"; x.fillRect(xx, yy, 6, 8); } px += bw + 4; } });
    const wm = new THREE.MeshBasicMaterial({ map: city, toneMapped: true }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), wm); win.position.set(L.x0 + 0.03, 1.6, 0.4); win.rotation.y = Math.PI / 2; g.add(win);
    const fm = std({ color: "#f0e6d4", roughness: 0.6 }); for (const [w, h, y, z] of [[0.08, 1.2, 1.6, 0.4 - 0.69], [0.08, 1.2, 1.6, 0.4 + 0.69], [1.46, 0.08, 2.19, 0.4], [1.5, 0.1, 1.02, 0.4], [1.3, 0.04, 1.6, 0.4]] as number[][]) {
      const b = mesh(roundedBox(0.08, h, w === 0.08 ? 0.08 : w, 0.015, 2), fm); b.position.set(L.x0 + 0.05, y, z); g.add(b); }
    const curtM = std({ color: "#8a3a2a", roughness: 0.95, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 14, 1, true), curtM); c.scale.set(0.35, 1, 1); c.position.set(L.x0 + 0.12, 1.25, 0.4 + s * 0.92); g.add(c); } }
  // the couch (facing the TV) + coffee table with a cereal bowl
  const couch = new THREE.Group(); couch.position.set(0.2, 0, 1.6); g.add(couch);
  { const cm = std({ map: T.fabric, color: "#c8d0b0", roughness: 0.95 }); const base = mesh(roundedBox(2.2, 0.42, 0.9, 0.08, 3), cm); base.position.y = 0.21; couch.add(base);
    const back = mesh(roundedBox(2.2, 0.62, 0.22, 0.1, 3), cm); back.position.set(0, 0.62, 0.36); couch.add(back);
    for (const s of [-1, 1]) { const arm = mesh(roundedBox(0.22, 0.62, 0.9, 0.1, 3), cm); arm.position.set(s * 1.1, 0.31, 0); couch.add(arm);
      const cu = mesh(roundedBox(0.98, 0.16, 0.7, 0.07, 3), cm); cu.position.set(s * 0.5, 0.5, -0.06); couch.add(cu); }
    const pil = mesh(roundedBox(0.36, 0.34, 0.12, 0.08, 3), std({ color: "#d88a40", roughness: 0.95 })); pil.position.set(-0.75, 0.72, 0.18); pil.rotation.set(-0.2, 0.2, 0.15); couch.add(pil); }
  const table = new THREE.Group(); table.position.set(-1.75, 0, 0.9); table.rotation.y = 0.5; g.add(table);
  { const top = mesh(roundedBox(1.1, 0.05, 0.55, 0.02, 2), woodM); top.position.y = 0.42; table.add(top); for (const x of [-0.48, 0.48]) for (const z of [-0.22, 0.22]) { const l = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.4, 8), darkWood); l.position.set(x, 0.2, z); table.add(l); }
    const mag = mesh(new THREE.BoxGeometry(0.22, 0.01, 0.3), std({ color: "#c84a3a" })); mag.position.set(-0.3, 0.45, 0.02); mag.rotation.y = 0.3; table.add(mag);
    const remote = mesh(roundedBox(0.05, 0.02, 0.18, 0.01, 2), std({ color: "#2a2828" })); remote.position.set(0.32, 0.455, 0.05); remote.rotation.y = -0.4; table.add(remote); }
  const ceilL = new THREE.PointLight("#ffb870", 2.5, 7, 1.5); ceilL.position.set(0.5, 2.4, 0.6); g.add(ceilL);
  return { g, tv, screen, screenM, overlay, couch, table, lamp, tvGlow };
};

// ================================================================== the NEWS STUDIO (its own scene, filmed by its own camera)
export const makeNews = (T: TT) => {
  const s = new THREE.Scene(); s.background = new THREE.Color("#2a1a12");
  const hemi = new THREE.HemisphereLight("#ffe0c0", "#5a3a2a", 0.9); s.add(hemi);
  const key = new THREE.DirectionalLight("#ffd8a8", 2.4); key.position.set(-2, 4, 5); s.add(key); s.add(key.target);
  // backdrop: warm night skyline glass wall with lit windows + soft bokeh
  const sky = signTex(1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1a2448"); gr.addColorStop(0.6, "#4a3a5a"); gr.addColorStop(1, "#c07a4a"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const r = R(41); let px = 0; while (px < w) { const bw = 40 + r() * 80, bh = 120 + r() * 300; x.fillStyle = ["#20203a", "#2a2440", "#1c1a30"][Math.floor(r() * 3)]; x.fillRect(px, h - bh, bw, bh);
      for (let yy = h - bh + 12; yy < h - 8; yy += 18) for (let xx = px + 6; xx < px + bw - 8; xx += 14) if (r() < 0.5) { x.fillStyle = r() < 0.7 ? "#ffc870" : "#ffe6b0"; x.fillRect(xx, yy, 7, 9); } px += bw + 6; }
    for (let i = 0; i < 40; i++) { const bx = r() * w, by = h * (0.4 + r() * 0.6), br = 8 + r() * 26; const g2 = x.createRadialGradient(bx, by, 0, bx, by, br); g2.addColorStop(0, "rgba(255,200,120,0.5)"); g2.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = g2; x.fillRect(bx - br, by - br, br * 2, br * 2); } });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: sky, toneMapped: true })); bg.position.set(0, 2.1, -3.2); s.add(bg);
  // floor + desk (curved, wood + warm light strip) + logo pillar
  const fl = mesh(new THREE.PlaneGeometry(12, 8), std({ color: "#3a2a22", roughness: 0.35, metalness: 0.1 }), false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  const desk = new THREE.Group(); desk.position.set(-1.25, 0, -0.6); s.add(desk);
  { const top = mesh(roundedBox(1.9, 0.06, 0.75, 0.03, 3), std({ color: "#e8d8c0", roughness: 0.3 })); top.position.y = 0.95; desk.add(top);
    const front = mesh(roundedBox(1.8, 0.88, 0.5, 0.08, 3), std({ color: "#7a3a2a", roughness: 0.45 })); front.position.y = 0.46; desk.add(front);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.7), toneMapped: false })); strip.position.set(0, 0.2, 0.26); desk.add(strip);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: signTex(300, 100, (x, w, h) => { x.fillStyle = "#f2d890"; x.font = "bold 64px AlfaSlab, serif"; x.textAlign = "center"; x.fillText("NEWS 8", w / 2, h * 0.72); }), transparent: true, toneMapped: false }));
    logo.position.set(0, 0.55, 0.26); desk.add(logo);
    const mug = mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), std({ color: "#f0e8d8" })); mug.position.set(0.6, 1.03, 0.1); desk.add(mug);
    const papers = mesh(new THREE.BoxGeometry(0.3, 0.015, 0.22), std({ color: "#f4efe4" })); papers.position.set(-0.4, 0.99, 0.12); papers.rotation.y = 0.2; desk.add(papers); }
  // the big screen behind her (right): its map = the mugshot render target
  const scr = new THREE.Group(); scr.position.set(1.05, 1.75, -0.9); scr.rotation.y = -0.2; scr.scale.setScalar(1.25); s.add(scr);
  const scrFrame = mesh(roundedBox(1.95, 1.2, 0.06, 0.03, 3), std({ color: "#1e1c1c", roughness: 0.4 })); scr.add(scrFrame);
  const scrM = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }); const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.1), scrM); scrMesh.position.z = 0.032; scr.add(scrMesh);
  const fillL = new THREE.PointLight("#ffcc99", 3, 6, 1.4); fillL.position.set(-0.5, 2.0, 1.6); s.add(fillL);
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 50);
  return { s, cam, scrM, desk, scr };
};
/** the lower third drawn over the TV picture (BREAKING NEWS bar) */
export const lowerThird = () => signTex(1024, 576, (x, w, h) => { x.clearRect(0, 0, w, h);
  x.fillStyle = "#c8281e"; x.fillRect(0, h - 118, 300, 48); x.fillStyle = "#fff4e0"; x.font = "bold 32px AlfaSlab, sans-serif"; x.fillText("BREAKING NEWS", 14, h - 83);
  x.fillStyle = "rgba(250,244,230,0.95)"; x.fillRect(0, h - 70, w, 44); x.fillStyle = "#2a1a14"; x.font = "bold 30px sans-serif"; x.fillText("VAULT ROBBER CAUGHT AGAIN", 18, h - 37);
  x.fillStyle = "#1a2448"; x.fillRect(0, h - 26, w, 26); x.fillStyle = "#f2d890"; x.font = "bold 18px sans-serif"; x.fillText("NEWS 8  LIVE", 18, h - 7); });

// ================================================================== the MUGSHOT WALL (its own scene)
export const makeMugshot = () => {
  const s = new THREE.Scene(); s.background = new THREE.Color("#3a3a40");
  const chart = signTex(512, 1024, (x, w, h) => { x.fillStyle = "#d8d4c8"; x.fillRect(0, 0, w, h); x.fillStyle = "#2a2a30"; x.font = "bold 34px sans-serif";
    for (let i = 0; i <= 20; i++) { const y = h - i * (h / 20); x.fillRect(0, y - 2, i % 2 ? w * 0.25 : w, i % 2 ? 3 : 5); if (i % 4 === 0) { x.fillText(`${Math.round(i / 4 + 3)}'`, 10, y - 10); x.fillText(`${Math.round(i / 4 + 3)}'`, w - 56, y - 10); } } });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.6), new THREE.MeshStandardMaterial({ map: chart, roughness: 0.9 })); wall.position.set(0, 1.3, -0.6); s.add(wall);
  s.add(new THREE.HemisphereLight("#fff0e0", "#605040", 1.3)); const k = new THREE.DirectionalLight("#fff4e8", 1.8); k.position.set(1, 3, 4); s.add(k);
  const cam = new THREE.PerspectiveCamera(22, 1.85 / 1.1, 0.05, 30); cam.position.set(0, 1.3, 2.5); cam.lookAt(0, 1.22, 0);
  return { s, cam };
};

// ================================================================== the JAIL CELL BLOCK: two tiers of barred cells both sides of a
// tall corridor (upper tier = walkway with a railing), caged warm lamps, warm cream block walls. Corridor runs along -z from z0.
export const JAIL = { hw: 3.6, cell: 2.6, depth: 2.6, h: 3.0, n: 10, z0: 2.0, walk: 1.0 };   // cells per side per tier; tier height h
export const cellZ = (i: number) => JAIL.z0 - (i + 0.5) * JAIL.cell;                 // centre of cell i along z
export const makeJail = (T: TT) => {
  const g = new THREE.Group(); const J = JAIL, len = J.n * J.cell + 8, zc = J.z0 - len / 2 + 4, H = J.h * 2 + 0.3, X = J.hw + J.depth;
  const flM = std({ map: T.jailFloor.clone(), roughness: 0.5 }); flM.map!.repeat.set((X * 2) / 2.5, len / 2.5); flM.map!.needsUpdate = true;
  const fl = mesh(new THREE.PlaneGeometry(X * 2 + 0.4, len), flM, false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, zc); g.add(fl);
  const stripe = mesh(new THREE.PlaneGeometry(0.12, len), std({ color: "#c8a040", roughness: 0.6 }), false); stripe.rotation.x = -Math.PI / 2; stripe.position.set(0, 0.003, zc); g.add(stripe);
  const ceil = mesh(new THREE.PlaneGeometry(X * 2 + 0.4, len), std({ color: "#a89878", roughness: 0.9 }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, zc); g.add(ceil);
  const bM = (w: number, h: number) => { const m = std({ map: T.block.clone(), roughness: 0.85 }); m.map!.repeat.set(w / 1.2, h / 1.2); m.map!.needsUpdate = true; return m; };
  const wain = std({ color: "#5e7a72", roughness: 0.7 });
  const barM = std({ color: "#55605e", roughness: 0.35, metalness: 0.45 }), frameM = std({ color: "#44504e", roughness: 0.4, metalness: 0.4 });
  const bunkM = std({ color: "#6e7a7e", roughness: 0.5, metalness: 0.3 }), blanket = std({ map: T.fabric, color: "#e8b088", roughness: 0.95 }), steelM = std({ color: "#c8c4bc", metalness: 0.45, roughness: 0.35 });
  const railM = std({ color: "#c8a040", roughness: 0.45, metalness: 0.3 }), slabM = std({ color: "#8a7e6c", roughness: 0.7 });
  const lamps: THREE.PointLight[] = []; const cageM = std({ color: "#3a3430", metalness: 0.4, roughness: 0.5 }); const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1.0), toneMapped: false });
  const cageLamp = (p: THREE.Vector3, light: boolean, pl = true) => { const cage = new THREE.Group(); cage.position.copy(p); g.add(cage);
    cage.add(new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), bulbM));
    for (let k = 0; k < 4; k++) { const w2 = mesh(new THREE.TorusGeometry(0.115, 0.008, 6, 18, Math.PI), cageM, false); w2.rotation.y = (k / 4) * Math.PI; w2.rotation.x = Math.PI; cage.add(w2); }
    cage.add(glow("#ffc070", 0.9, 0.55)); if (pl) { const po = pool(1.3, "#ffb060", 0.34); po.position.set(0, -p.y + 0.012, 0); cage.add(po); }
    if (light) { const L = new THREE.PointLight("#ffbe78", 5, 7.5, 1.4); L.position.copy(p).add(V(0, -0.2, 0)); g.add(L); lamps.push(L); } };
  for (const sd of [-1, 1]) {
    const back = mesh(new THREE.PlaneGeometry(len, H), bM(len, H), false); back.position.set(sd * X, H / 2, zc); back.rotation.y = -sd * Math.PI / 2; g.add(back);
    for (let tier = 0; tier < 2; tier++) { const y0 = tier * (J.h + 0.3);
      const bw = mesh(new THREE.PlaneGeometry(len, 0.9), wain, false); bw.position.set(sd * (X - 0.01), y0 + 0.45, zc); bw.rotation.y = -sd * Math.PI / 2; g.add(bw);
      for (let i = 0; i <= J.n; i++) { const z = J.z0 - i * J.cell; const p = mesh(new THREE.BoxGeometry(J.depth, J.h, 0.2), bM(J.depth, J.h)); p.position.set(sd * (J.hw + J.depth / 2), y0 + J.h / 2, z); g.add(p);
        const pc = mesh(roundedBox(0.26, J.h, 0.3, 0.04, 2), frameM); pc.position.set(sd * J.hw, y0 + J.h / 2, z); g.add(pc); }
      const hdr = mesh(new THREE.BoxGeometry(0.3, 0.5, len), bM(0.3, 0.5)); hdr.position.set(sd * (J.hw + 0.05), y0 + J.h - 0.25, zc); g.add(hdr);
      for (let i = 0; i < J.n; i++) { const zc2 = cellZ(i);
        const front = new THREE.Group(); front.position.set(sd * J.hw, y0, zc2); g.add(front); front.userData.cell = [sd, tier, i];
        const span = J.cell - 0.3; const nb = 7;
        for (let b = 0; b < nb; b++) { const z = -span / 2 + 0.06 + (b / (nb - 1)) * (span - 0.12); const bar = mesh(new THREE.CylinderGeometry(0.017, 0.017, J.h - 0.52, 10), barM); bar.position.set(0, (J.h - 0.5) / 2, z); front.add(bar); }
        for (const y of [0.05, 0.34, J.h - 0.53]) { const rail = mesh(roundedBox(0.08, 0.07, span, 0.02, 2), frameM); rail.position.set(0, y, 0); front.add(rail); }
        const lock = mesh(roundedBox(0.14, 0.24, 0.16, 0.03, 2), frameM); lock.position.set(0, 0.95, span / 2 - 0.02); front.add(lock);
        const bunk = new THREE.Group(); bunk.position.set(sd * (X - 0.45), y0, zc2 - 0.1); g.add(bunk);
        const fr = mesh(roundedBox(0.8, 0.06, 1.9, 0.02, 2), bunkM); fr.position.y = 0.48; bunk.add(fr); const mt = mesh(roundedBox(0.76, 0.12, 1.86, 0.05, 3), blanket); mt.position.y = 0.57; bunk.add(mt);
        const pil = mesh(roundedBox(0.5, 0.1, 0.3, 0.05, 3), std({ color: "#f0ece4" })); pil.position.set(0, 0.68, 0.75); bunk.add(pil);
        for (const z of [-0.9, 0.9]) { const lg = mesh(roundedBox(0.7, 0.45, 0.05, 0.02, 2), bunkM); lg.position.set(0, 0.24, z); bunk.add(lg); }
        const toil = mesh(lathe([[0, 0], [0.16, 0], [0.18, 0.3], [0.2, 0.42], [0, 0.42]], 20), steelM); toil.position.set(sd * (X - 0.35), y0, zc2 + J.cell / 2 - 0.4); g.add(toil);
        if ((i + tier) % 3 === 1) { const pst = mesh(new THREE.PlaneGeometry(0.45, 0.6), std({ map: signTex(90, 120, (x, w, h) => { x.fillStyle = ["#e8c870", "#a8c8e0", "#e8a090"][i % 3]; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(60,40,30,0.5)"; x.beginPath(); x.arc(w / 2, h * 0.45, w * 0.3, 0, 7); x.fill(); }) }), false);
          pst.position.set(sd * (X - 0.012), y0 + 1.8, zc2 + 0.5); pst.rotation.y = -sd * Math.PI / 2; g.add(pst); }
        // a warm wall lamp inside each cell (lights the face at the bars)
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), bulbM); sc.position.set(sd * (X - 0.03), y0 + 2.4, zc2); sc.rotation.z = sd * Math.PI / 2; g.add(sc);
        if (i < 7) { const L = new THREE.PointLight("#ffb070", 2.6, 4.0, 1.5); L.position.set(sd * (X - 0.5), y0 + 2.3, zc2); g.add(L); lamps.push(L); }
      }
    }
    // upper-tier walkway (slab with a dark edge) + yellow railing; caged lamps under it light the lower cells
    const y1 = J.h + 0.3; const slab = mesh(new THREE.BoxGeometry(J.walk, 0.3, len), slabM); slab.position.set(sd * (J.hw - J.walk / 2), J.h + 0.15, zc); g.add(slab);
    const top = mesh(new THREE.PlaneGeometry(J.walk + J.depth, len), flM, false); top.rotation.x = -Math.PI / 2; top.position.set(sd * (J.hw - J.walk + (J.walk + J.depth) / 2), y1 + 0.004, zc); g.add(top);
    const rx = sd * (J.hw - J.walk + 0.06);
    for (const y of [y1 + 0.6, y1 + 0.3]) { const r = mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 10), railM); r.rotation.x = Math.PI / 2; r.position.set(rx, y, zc); g.add(r); }
    for (let k = 0; k <= J.n * 2; k++) { const z = J.z0 - k * J.cell / 2; const post = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.6, 8), railM); post.position.set(rx, y1 + 0.3, z); g.add(post); }
    for (let i = -1; i < J.n; i++) cageLamp(V(sd * (J.hw - J.walk * 0.6), J.h - 0.12, cellZ(i)), i % 2 === 0 && i < 8, true);
  }
  for (let i = -1; i < J.n; i += 2) cageLamp(V(0, H - 0.2, cellZ(i)), i < 6, false);
  const endW = mesh(new THREE.PlaneGeometry(X * 2, H), bM(X * 2, H), false); endW.position.set(0, H / 2, J.z0 - J.n * J.cell - 0.1); g.add(endW);
  const door = mesh(roundedBox(1.2, 2.3, 0.1, 0.03, 2), std({ color: "#5e7a72", roughness: 0.6, metalness: 0.2 })); door.position.set(0, 1.15, J.z0 - J.n * J.cell - 0.05); g.add(door);
  const nearW = mesh(new THREE.PlaneGeometry(X * 2, H), bM(X * 2, H), false); nearW.position.set(0, H / 2, J.z0 + 6.0); nearW.rotation.y = Math.PI; g.add(nearW);
  return { g, lamps };
};
export { tube };

// ================================================================== OPENER PHYSICS: the tall CASH TOWER that explodes, the
// cloud of loose BILLS that blasts up and FLUTTERS down (real paper: rocking, spinning, drifting), the money MOUND he lands
// in, the open DUFFEL BAG. All analytic (pure functions of time) so any frame renders the same.
const G = 9.8;
/** a tall stack of banded bundles (cols x rows x layers) at the origin; tick(t, t0, impact) bursts the upper part */
export const makeCashTower = (T: TT, cols = 6, rows = 7, layers = 36) => {
  const n = cols * rows * layers; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(BUN.w, BUN.h, BUN.d), bunMats(T), n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
  const base: THREE.Vector3[] = [], yaw: number[] = [];
  for (let l = 0; l < layers; l++) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const k = base.length;
    base.push(V((i - (cols - 1) / 2) * (BUN.w + 0.004) + (rnd(k) - 0.5) * 0.01, BUN.h / 2 + l * BUN.h, (j - (rows - 1) / 2) * (BUN.d + 0.004) + (rnd(k * 3) - 0.5) * 0.01)); yaw.push((rnd(k * 7) - 0.5) * 0.06); }
  const m = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), p = V(0, 0, 0);
  /** impact = local point where he hits; bias = extra world-ish push (toward the camera) */
  const tick = (t: number, t0: number, impact: THREE.Vector3, bias: THREE.Vector3) => {
    const a = t - t0;
    for (let k = 0; k < n; k++) { const b = base[k];
      if (a <= 0) { e.set(0, yaw[k], 0); qq.setFromEuler(e); m.compose(b, qq, one); im.setMatrixAt(k, m); continue; }
      const d = b.clone().sub(impact); const dist = d.length(); const hit = Math.max(0, 1 - dist / 1.15) + (b.y > 0.45 ? 0.35 : 0);
      if (hit < 0.12) { const jig = Math.exp(-a * 6) * 0.01; e.set(jig * Math.sin(k), yaw[k], 0); qq.setFromEuler(e); p.copy(b); p.x += jig * Math.sin(k * 3 + a * 40); m.compose(p, qq, one); im.setMatrixAt(k, m); continue; }
      const dir = d.normalize(); const sp = 1.6 + hit * 3.2 * (0.6 + rnd(k * 5) * 0.8);
      const v = V(dir.x * sp + bias.x * hit + (rnd(k * 11) - 0.5) * 1.2, 1.2 + hit * 3.0 * rnd(k * 13) + Math.max(0, dir.y) * 1.5, dir.z * sp + bias.z * hit + (rnd(k * 17) - 0.5) * 1.2);
      const y0 = b.y, floorY = BUN.h / 2 + (rnd(k * 19) < 0.3 ? BUN.h : 0);
      const tl = (v.y + Math.sqrt(v.y * v.y + 2 * G * Math.max(0, y0 - floorY))) / G;   // landing time
      if (a < tl) { p.set(b.x + v.x * a, y0 + v.y * a - 0.5 * G * a * a, b.z + v.z * a); e.set(a * (4 + rnd(k) * 8), yaw[k] + a * 3, a * (3 + rnd(k * 2) * 6)); }
      else { const s = a - tl, slide = (1 - Math.exp(-s * 6)) / 6 * 0.6; p.set(b.x + v.x * tl + v.x * slide, floorY, b.z + v.z * tl + v.z * slide); e.set(0, yaw[k] + rnd(k * 23) * 3, 0); }
      qq.setFromEuler(e); m.compose(p, qq, one); im.setMatrixAt(k, m); }
    im.instanceMatrix.needsUpdate = true; };
  tick(0, 1, V(0, 1, 0), V(0, 0, 0));
  return { g: im, tick, height: layers * BUN.h, w: cols * (BUN.w + 0.004), d: rows * (BUN.d + 0.004) };
};
/** n loose bills blasted from a volume at t0: up and out fast, then air drag takes over and they flutter down */
export const makeBillCloud = (T: TT, n = 360) => {
  const mat = std({ map: T.bill, side: THREE.DoubleSide, roughness: 0.8, emissive: "#ffe0a0", emissiveIntensity: 0.06 });
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.156, 0.066), mat, n); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true;
  const m = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), hid = new THREE.Matrix4().makeScale(0, 0, 0), p = V(0, 0, 0);
  /** centre = world burst centre, spread = size of the burst volume, bias = drift (toward the camera) */
  const tick = (t: number, t0: number, centre: THREE.Vector3, bias: THREE.Vector3, camPos?: THREE.Vector3, face?: THREE.Vector3) => {
    const fd = camPos && face ? face.clone().sub(camPos) : null, flen = fd ? fd.length() : 0; if (fd) fd.normalize();
    for (let i = 0; i < n; i++) { const a = t - t0 - rnd(i * 29) * 0.12; if (a <= 0) { im.setMatrixAt(i, hid); continue; }
      const ang = rnd(i) * Math.PI * 2, out = 1.2 + rnd(i * 3) * 3.4;
      const v0 = V(Math.cos(ang) * out + bias.x * (0.5 + rnd(i * 5)), 3.0 + rnd(i * 7) * 5.5, Math.sin(ang) * out + bias.z * (0.5 + rnd(i * 5)));
      const k = 2.6, vt = V(0, -(0.38 + rnd(i * 9) * 0.3), 0), ek = (1 - Math.exp(-k * a)) / k;
      const ph = rnd(i * 11) * 6.28, w = 2.2 + rnd(i * 13) * 2.2, fl = Math.min(1, a * 0.8);
      p.set(centre.x + (rnd(i * 15) - 0.5) * 0.7 + (v0.x - vt.x) * ek + 0.22 * fl * Math.sin(w * a + ph),
            centre.y + (rnd(i * 17) - 0.3) * 0.9 + (v0.y - vt.y) * ek + vt.y * a + 0.05 * fl * Math.sin(2 * w * a + ph),
            centre.z + (rnd(i * 19) - 0.5) * 0.6 + (v0.z - vt.z) * ek + 0.18 * fl * Math.cos(0.8 * w * a + ph));
      if (p.y <= 0.004) { p.y = 0.004 + (i % 5) * 0.0015; e.set(-Math.PI / 2, 0, ph); }               // settled flat on the floor
      else { const spin = Math.exp(-a * 1.5) * a * 14; e.set(-Math.PI / 2 + 0.9 * Math.sin(w * a + ph) + spin, ph + a * 1.3, 0.7 * Math.cos(w * a * 1.1 + ph)); }   // rocking flutter
      if (camPos && p.distanceTo(camPos) < 0.9) { im.setMatrixAt(i, hid); continue; }
      if (fd && camPos) { const wv = p.clone().sub(camPos), along = wv.dot(fd); if (along > 0 && along < flen + 0.2 && wv.addScaledVector(fd, -along).length() < 0.42 + 0.05 * along) { im.setMatrixAt(i, hid); continue; } }   // never over his face   // never a giant bill smeared over the lens
      qq.setFromEuler(e); m.compose(p, qq, one); im.setMatrixAt(i, m); }
    im.instanceMatrix.needsUpdate = true; };
  tick(0, 1, V(0, 0, 0), V(0, 0, 0));
  return { g: im, tick };
};
/** a lumpy heap of loose cash + bundles (radius r, height h): bill collage texture */
export const makeMound = (T: TT, r = 0.85, h = 0.55) => {
  const tx = signTex(512, 512, (x, w, hh) => { x.fillStyle = "#b8c4a0"; x.fillRect(0, 0, w, hh); const rr = R(61);
    for (let i = 0; i < 160; i++) { x.save(); x.translate(rr() * w, rr() * hh); x.rotate(rr() * 6.28); const s = 0.6 + rr() * 0.5; x.scale(s, s); x.drawImage(T.bill.image as CanvasImageSource, -64, -27, 128, 55);
      x.strokeStyle = "rgba(60,80,50,0.35)"; x.lineWidth = 2; x.strokeRect(-64, -27, 128, 55); if (rr() < 0.2) { x.fillStyle = "#e8c860"; x.fillRect(-11, -27, 22, 55); } x.restore(); } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2, 1);
  const geo = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); const pa = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const nz = 1 + 0.12 * Math.sin(x * 9 + z * 5) * Math.cos(z * 7 - x * 3); pa.setXYZ(i, x * r * nz, y * h * nz, z * r * nz); }
  geo.computeVertexNormals();
  return mesh(geo, std({ map: tx, roughness: 0.85, emissive: "#ffd890", emissiveMap: tx, emissiveIntensity: 0.08 }));
};
/** a big open duffel bag (navy canvas, tan straps, open zip mouth showing cash); fill 0..1 raises the cash inside */
export const makeDuffel = (T: TT) => {
  const g = new THREE.Group(); const can = std({ color: "#a8402e", roughness: 0.85 }), strap = std({ color: "#c89a5a", roughness: 0.7 }), zip = std({ color: "#c8b070", metalness: 0.5, roughness: 0.4 });
  const body = mesh(new THREE.CapsuleGeometry(0.24, 0.62, 8, 20), can); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.95); body.position.y = 0.25; g.add(body);
  for (const x of [-0.25, 0.25]) { const h = mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 20, Math.PI), strap); h.position.set(x, 0.47, 0.12); h.rotation.y = 0.2; g.add(h);
    const band = mesh(new THREE.TorusGeometry(0.245, 0.012, 6, 30), strap); band.rotation.y = Math.PI / 2; band.position.set(x, 0.25, 0); g.add(band); }
  const mouth = mesh(new THREE.CapsuleGeometry(0.07, 0.6, 6, 12), std({ color: "#3a1a14", roughness: 1 })); mouth.rotation.z = Math.PI / 2; mouth.scale.set(1, 1, 1.4); mouth.position.set(0, 0.45, -0.02); g.add(mouth);
  for (const s of [-1, 1]) { const zz = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 6), zip); zz.rotation.z = Math.PI / 2; zz.position.set(0, 0.47, s * 0.1); g.add(zz); }
  const cash = makeCashStack(T, 4, 2, 2, 91); cash.position.set(0, 0.36, -0.02); g.add(cash);
  const setFill = (k: number) => { cash.position.y = 0.32 + 0.12 * k; cash.visible = k > 0.02; };
  return { g, setFill };
};
