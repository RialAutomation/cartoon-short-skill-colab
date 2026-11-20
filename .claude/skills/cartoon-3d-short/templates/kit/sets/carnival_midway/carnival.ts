// Carnival Games - the world: a MODERN COUNTY-FAIR MIDWAY AT DUSK (user look reference v2, spread-out layout per BUILD_SPEC).
// LOOK = the Lighthouse / Wishing Well warm storybook glow: dusk sky (peach/rose horizon -> soft blue, first stars), every
// bulb ON (honey-gold, bloom, light pools), painted soft textures, rounded solid shapes. Objects keep their own colours.
// Units: metres, +y up. The lane runs along -z (toward the Ferris wheel + carousel at the far end).
// Left of the lane: BASKETBALL (z = 0) + MILK BOTTLES (z = -7.5). Right: BALLOON DARTS (z = 0.5) + BUCKET TOSS (z = -7).
// Every booth: its own wooden building, open front with a counter at the lane edge, the target 2.4-2.8 m behind it.
import * as THREE from "three";
import { roundedBox, glowTex, pool, rnd, V, type Tex } from "./world";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const LANE_X = 3.6;                // booth counters stand at x = +-LANE_X (the lane is 7.2 m wide)
export const BW = 4.6, BD = 4.2;          // booth width (along the lane) and depth
export const COUNTER_H = 1.05;

// ---------------- materials / helpers
export const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };
const lathe = (pts: [number, number][], seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void, seed = 1, repeat = false) => {
  let st = seed * 9301 + 49297; const r = () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; };
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h, r);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** warm bulb colour (HDR, so bloom picks it up) */
export const BULB = new THREE.Color().setRGB(2.9, 2.0, 1.0);
const bulbMat = new THREE.MeshBasicMaterial({ color: BULB, toneMapped: false });
const glowPts = (col: string, size: number, op: number) => new THREE.PointsMaterial({ map: glowTex(), color: col, size, sizeAttenuation: true, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
/** a set of warm bulbs (one instanced mesh + one soft glow layer): add points, then build() */
export class Bulbs {
  pts: THREE.Vector3[] = [];
  add(p: THREE.Vector3) { this.pts.push(p.clone()); return this; }
  line(a: THREE.Vector3, b: THREE.Vector3, step = 0.32, skipEnds = false) { const n = Math.max(1, Math.round(a.distanceTo(b) / step)); for (let i = skipEnds ? 1 : 0; i <= n - (skipEnds ? 1 : 0); i++) this.add(a.clone().lerp(b, i / n)); return this; }
  sag(a: THREE.Vector3, b: THREE.Vector3, sag: number, step = 0.45) { const n = Math.max(2, Math.round(a.distanceTo(b) / step)); const out: THREE.Vector3[] = [];
    for (let i = 1; i < n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k) + 0.07; this.add(p); out.push(p); } return out; }
  build(r = 0.042, glowSize = 0.42, glowOp = 0.6) {
    const g = new THREE.Group(); if (!this.pts.length) return g;
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), bulbMat, this.pts.length); const m = new THREE.Matrix4();
    this.pts.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); }); im.castShadow = false; g.add(im);
    const geo = new THREE.BufferGeometry().setFromPoints(this.pts); const pm = new THREE.Points(geo, glowPts("#ffbe6a", glowSize, glowOp)); pm.renderOrder = 5; g.add(pm);
    return g;
  }
}
/** wire with a catenary sag between two points (for the zig-zag light strings) */
const wire = (a: THREE.Vector3, b: THREE.Vector3, sag: number, r = 0.01) => { const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) { const k = i / 24; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); pts.push(p); }
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 5), std({ color: "#1e1a16" }), false); };

// ---------------- painted textures for the fair
export type CTex = Record<string, THREE.Texture>;
export const fairTex = (): CTex => {
  const T: CTex = {};
  // sawdust + packed dirt lane: warm tan with grain, wood chips and soft darker footpath blotches
  T.ground = canvasTex(1024, 1024, (x, w, h, r) => { x.fillStyle = "#b08a5e"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const px = r() * w, py = r() * h, rr = 40 + r() * 160; const gr = x.createRadialGradient(px, py, 0, px, py, rr); const c = r() > 0.5 ? "rgba(140,104,66,0.35)" : "rgba(212,176,128,0.3)"; gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); x.fillStyle = gr; x.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 2600; i++) { const px = r() * w, py = r() * h, a = r() * 6.28, l = 3 + r() * 9; x.strokeStyle = r() > 0.45 ? `rgba(226,194,140,${0.5 + r() * 0.4})` : `rgba(120,86,52,${0.4 + r() * 0.3})`; x.lineWidth = 1.5 + r() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    for (let i = 0; i < 900; i++) { x.fillStyle = r() > 0.5 ? "rgba(90,64,40,0.5)" : "rgba(236,210,160,0.5)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2, 0, 7); x.fill(); } }, 31, true);
  // red-and-cream striped awning canvas (soft painted stripes, a darker hem)
  T.awning = canvasTex(512, 256, (x, w, h, r) => { const n = 8; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? "#f3e6cc" : "#c8322c"; x.fillRect(i * w / n, 0, w / n + 1, h); }
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${r() > 0.5 ? "255,240,220" : "90,30,20"},0.06)`; x.fillRect(r() * w, r() * h, 2 + r() * 30, 2 + r() * 6); }
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(0,0,0,0.12)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.1)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }, 33);
  // the awning's scalloped hem (valance), same stripes, alpha-cut scallops
  T.valance = canvasTex(512, 96, (x, w, h) => { const n = 8; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? "#f3e6cc" : "#c8322c"; x.fillRect(i * w / n, 0, w / n + 1, h); }
    x.globalCompositeOperation = "destination-in"; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * 0.45);
    for (let i = n; i > 0; i--) { const a = i * w / n, b = (i - 1) * w / n; x.quadraticCurveTo((a + b) / 2, h * 1.25, b, h * 0.45); } x.closePath(); x.fill(); }, 34);
  // painted panels: a booth's inside back wall (deep teal / navy painted boards with a little gold pinstripe)
  const panel = (base: string, stripe: string, seed: number) => canvasTex(512, 512, (x, w, h, r) => { const n = 7; for (let i = 0; i < n; i++) { const v = 0.92 + r() * 0.16; x.fillStyle = base; x.globalAlpha = 1; x.fillRect(i * w / n, 0, w / n, h); x.fillStyle = `rgba(0,0,0,${0.08 * v})`; x.fillRect(i * w / n, 0, 4, h);
      for (let k = 0; k < 14; k++) { x.strokeStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; x.lineWidth = 1 + r() * 2; const xx = i * w / n + r() * w / n; x.beginPath(); x.moveTo(xx, 0); x.bezierCurveTo(xx + 5, h * 0.3, xx - 5, h * 0.6, xx + 2, h); x.stroke(); } }
    x.strokeStyle = stripe; x.lineWidth = 6; x.strokeRect(18, 18, w - 36, h - 36); }, seed);
  T.navy = panel("#26385c", "#d8a845", 41); T.teal = panel("#2a5a5a", "#e2b450", 42); T.red = panel("#8e2a26", "#f0c860", 43); T.green = panel("#3e6a3a", "#e8c050", 44);
  // the counter's front: painted boards, cream with a red band and gold stars (no words)
  T.counter = canvasTex(1024, 256, (x, w, h, r) => { x.fillStyle = "#efe0bf"; x.fillRect(0, 0, w, h); x.fillStyle = "#b8302a"; x.fillRect(0, h * 0.18, w, h * 0.2); x.fillRect(0, h * 0.78, w, h * 0.1);
    x.fillStyle = "#e8b440"; for (let i = 0; i < 8; i++) { const cx = (i + 0.5) * w / 8, cy = h * 0.58, R = 22; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.45 : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    for (let i = 0; i < 9; i++) { x.fillStyle = "rgba(90,60,30,0.25)"; x.fillRect(i * w / 8 - 2, 0, 4, h); }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(120,90,50,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 40, 2); } }, 45);
  // cork board
  T.cork = canvasTex(512, 512, (x, w, h, r) => { x.fillStyle = "#b8865a"; x.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { x.fillStyle = r() > 0.5 ? "rgba(90,58,32,0.45)" : "rgba(220,180,130,0.45)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2.2, 0, 7); x.fill(); } }, 46, true);
  // straw (hay bales + loose straw)
  T.straw = canvasTex(512, 512, (x, w, h, r) => { x.fillStyle = "#c8a050"; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const px = r() * w, py = r() * h, a = (r() - 0.5) * 0.8, l = 10 + r() * 30; x.strokeStyle = r() > 0.5 ? `rgba(240,206,120,${0.5 + r() * 0.4})` : `rgba(140,100,40,${0.4 + r() * 0.3})`; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }, 47, true);
  // basketball (orange, black seams) + softball (cream, red stitched seams)
  T.bball = canvasTex(512, 256, (x, w, h, r) => { x.fillStyle = "#e0702a"; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,170,100,0.25)" : "rgba(120,40,10,0.25)"; x.fillRect(r() * w, r() * h, 2, 2); }
    x.strokeStyle = "#2a160c"; x.lineWidth = 7; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); for (const xx of [w * 0.25, w * 0.75]) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, h); x.stroke(); }
    for (const c of [w * 0.25, w * 0.75]) { x.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40; x.lineTo(c + Math.sin(k * Math.PI * 2) * w * 0.12, k * h); } x.stroke(); } }, 48);
  T.softball = canvasTex(512, 256, (x, w, h) => { x.fillStyle = "#f2ead8"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c83228"; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 80; i++) { const k = i / 80; x.lineTo(k * w, h / 2 + Math.sin(k * Math.PI * 4) * h * 0.28); } x.stroke();
    x.lineWidth = 3; for (let i = 0; i < 40; i++) { const k = i / 40, yy = h / 2 + Math.sin(k * Math.PI * 4) * h * 0.28; x.beginPath(); x.moveTo(k * w - 6, yy - 9); x.lineTo(k * w + 6, yy + 9); x.stroke(); } }, 49);
  // basketball net (alpha diamonds)
  T.net = canvasTex(256, 256, (x, w, h) => { x.strokeStyle = "#f4f0e8"; x.lineWidth = 7; const n = 6; for (let i = -n; i <= 2 * n; i++) { x.beginPath(); x.moveTo(i * w / n, 0); x.lineTo(i * w / n + w, h); x.stroke(); x.beginPath(); x.moveTo(i * w / n, 0); x.lineTo(i * w / n - w, h); x.stroke(); } }, 50, true);
  // the safety net cage behind / round the hoop (dark mesh)
  T.cage = canvasTex(256, 256, (x, w, h) => { x.strokeStyle = "#2a2a2e"; x.lineWidth = 5; const n = 8; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * w / n, 0); x.lineTo(i * w / n, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / n); x.lineTo(w, i * h / n); x.stroke(); } }, 51, true);
  // ticket stub
  T.ticket = canvasTex(128, 64, (x, w, h) => { x.fillStyle = "#e8483a"; x.fillRect(0, 0, w, h); x.fillStyle = "#f8e2b0"; x.fillRect(8, 8, w - 16, h - 16); x.fillStyle = "#e8483a"; x.beginPath(); x.arc(w / 2, h / 2, 12, 0, 7); x.fill();
    x.fillStyle = "#f8e2b0"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(0, 6 + i * 11, 3, 0, 7); x.fill(); x.beginPath(); x.arc(w, 6 + i * 11, 3, 0, 7); x.fill(); } }, 52);
  // popcorn
  T.popcorn = canvasTex(256, 256, (x, w, h, r) => { x.fillStyle = "#f6e2a0"; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = r() > 0.4 ? "#fff6dc" : "#f2c860"; x.beginPath(); x.arc(r() * w, r() * h, 4 + r() * 7, 0, 7); x.fill(); } }, 53, true);
  return T;
};

// ---------------- the dusk sky: the golden moment after sunset (peach / gold / rose horizon -> soft deep blue, first stars)
export const DUSK_SUN = V(0.12, -0.035, -1).normalize();   // just below the horizon, down the lane (behind the Ferris wheel)
export const makeDuskSky = (Tx: Tex) => {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: DUSK_SUN.clone() }, uStars: { value: Tx.milkyway }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uSun; uniform float uTime; uniform sampler2D uStars;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }
      void main(){
        vec3 d = normalize(vD); float h = max(d.y, -0.05); float e = clamp(h, 0.0, 1.0);
        vec2 sh = normalize(uSun.xz), dh = normalize(d.xz + 1e-5); float toward = dot(sh, dh) * 0.5 + 0.5;   // 1 = toward the afterglow
        float tw = pow(toward, 1.6);
        vec3 hor = mix(vec3(0.92, 0.58, 0.55), vec3(1.25, 0.80, 0.46), tw);          // rose away from the sun, gold-peach toward it
        vec3 low = mix(vec3(0.78, 0.52, 0.60), vec3(1.05, 0.62, 0.52), tw);          // peach-rose band
        vec3 midc = vec3(0.50, 0.46, 0.66);                                           // soft lavender
        vec3 blue = vec3(0.20, 0.30, 0.58), zen = vec3(0.07, 0.11, 0.30);
        vec3 col = mix(hor, low, smoothstep(0.0, 0.07, e));
        col = mix(col, midc, smoothstep(0.06, 0.2, e));
        col = mix(col, blue, smoothstep(0.16, 0.42, e));
        col = mix(col, zen, smoothstep(0.4, 0.95, e));
        col += vec3(0.9, 0.55, 0.25) * pow(max(dot(d, normalize(uSun + vec3(0.0, 0.06, 0.0))), 0.0), 18.0) * 0.55;   // afterglow over the horizon
        // thin painted clouds lit peach / rose from below
        if (h > 0.0) {
          vec2 cp = d.xz / (h + 0.08) * 1.25;
          float c = fbm(cp * vec2(0.8, 3.0) + vec2(uTime * 0.008, 0.0));
          c = smoothstep(0.58, 0.85, c) * smoothstep(0.02, 0.1, h) * (1.0 - smoothstep(0.28, 0.6, h));
          vec3 lit = mix(vec3(1.0, 0.62, 0.52), vec3(1.2, 0.78, 0.5), tw), belly = vec3(0.55, 0.42, 0.55);
          col = mix(col, mix(belly, lit, smoothstep(0.35, 0.9, fbm(cp * 2.0 + 3.0))), c * 0.75);
        }
        // the first stars, only high up in the blue
        float a = atan(d.z, d.x); vec2 uv = vec2(a / 6.28318 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159 + 0.5);
        vec3 s = texture2D(uStars, uv).rgb; s = pow(s, vec3(1.6)) * 1.6;
        col += s * vec3(1.05, 0.98, 0.9) * smoothstep(0.3, 0.7, e) * 0.8;
        gl_FragColor = vec4(col * 0.9, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false;
  return { mesh: m, mat };
};

// ---------------- plush prizes
const PLUSH_COLS = ["#c88a52", "#f2b8c8", "#8ec4e8", "#f6d870", "#a8d890", "#d8a8e8", "#f2f0e8", "#f29a6a", "#9a6a4a"];
/** a small plush bear / bunny (rounded spheres, button eyes, a light muzzle) */
export const plush = (seed: number, s = 1, kind: "bear" | "bunny" | "duck" = "bear") => {
  const g = new THREE.Group(); const c = PLUSH_COLS[Math.floor(rnd(seed) * PLUSH_COLS.length)]; const m = std({ color: c, roughness: 0.95 }), lite = std({ color: new THREE.Color(c).lerp(new THREE.Color("#fff4e4"), 0.55), roughness: 0.95 }), eye = std({ color: "#1a1410", roughness: 0.4 });
  const body = mesh(new THREE.SphereGeometry(0.12 * s, 16, 12), m); body.scale.set(1, 1.1, 0.9); body.position.y = 0.12 * s; g.add(body);
  const belly = mesh(new THREE.SphereGeometry(0.08 * s, 12, 10), lite, false); belly.position.set(0, 0.11 * s, 0.06 * s); belly.scale.set(1, 1.1, 0.5); g.add(belly);
  const head = mesh(new THREE.SphereGeometry(0.1 * s, 16, 12), kind === "duck" ? std({ color: "#f6d870" }) : m); head.position.y = 0.3 * s; g.add(head);
  if (kind === "duck") { const bk = mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), std({ color: "#f2963a" })); bk.scale.set(1.2, 0.5, 1); bk.position.set(0, 0.29 * s, 0.1 * s); g.add(bk); }
  else { const mz = mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), lite, false); mz.scale.set(1.2, 0.8, 0.7); mz.position.set(0, 0.28 * s, 0.085 * s); g.add(mz);
    const ns = mesh(new THREE.SphereGeometry(0.016 * s, 8, 6), eye, false); ns.position.set(0, 0.295 * s, 0.115 * s); g.add(ns); }
  for (const sd of [-1, 1]) { const ey = mesh(new THREE.SphereGeometry(0.014 * s, 8, 6), eye, false); ey.position.set(sd * 0.04 * s, 0.33 * s, 0.088 * s); g.add(ey);
    if (kind === "bunny") { const ear = mesh(new THREE.CapsuleGeometry(0.03 * s, 0.12 * s, 4, 8), m); ear.position.set(sd * 0.05 * s, 0.45 * s, 0); ear.rotation.z = -sd * 0.2; g.add(ear); }
    else if (kind === "bear") { const ear = mesh(new THREE.SphereGeometry(0.035 * s, 10, 8), m); ear.position.set(sd * 0.075 * s, 0.39 * s, 0); g.add(ear); }
    const arm = mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), m); arm.scale.set(0.8, 1.3, 0.8); arm.position.set(sd * 0.12 * s, 0.15 * s, 0.03 * s); arm.rotation.z = sd * 0.5; g.add(arm);
    const leg = mesh(new THREE.SphereGeometry(0.05 * s, 10, 8), m); leg.scale.set(0.9, 0.8, 1.2); leg.position.set(sd * 0.065 * s, 0.03 * s, 0.05 * s); g.add(leg); }
  return g;
};
/** THE GIANT TEDDY BEAR: an original plain brown bear with a big red bow, hung up by a rope from a hook */
export const giantBear = () => {
  const g = new THREE.Group(); const fur = std({ color: "#a8743e", roughness: 0.95 }), lite = std({ color: "#e2b880", roughness: 0.95 }), dark = std({ color: "#2a1a10", roughness: 0.35 }), bowM = std({ color: "#c8262a", roughness: 0.6 });
  const s = 1.0; const bear = new THREE.Group(); g.add(bear);
  const body = mesh(new THREE.SphereGeometry(0.34 * s, 24, 18), fur); body.scale.set(1, 1.15, 0.85); body.position.y = -0.62; bear.add(body);
  const belly = mesh(new THREE.SphereGeometry(0.22 * s, 18, 14), lite, false); belly.scale.set(1, 1.15, 0.45); belly.position.set(0, -0.66, 0.2); bear.add(belly);
  const head = mesh(new THREE.SphereGeometry(0.26 * s, 24, 18), fur); head.scale.set(1.05, 0.95, 0.9); head.position.y = -0.16; bear.add(head);
  const mz = mesh(new THREE.SphereGeometry(0.11, 16, 12), lite, false); mz.scale.set(1.25, 0.85, 0.7); mz.position.set(0, -0.22, 0.2); bear.add(mz);
  const ns = mesh(new THREE.SphereGeometry(0.04, 12, 10), dark, false); ns.scale.set(1.3, 0.9, 0.8); ns.position.set(0, -0.18, 0.28); bear.add(ns);
  const smile = mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 16, Math.PI), dark, false); smile.rotation.z = Math.PI; smile.position.set(0, -0.24, 0.27); bear.add(smile);
  for (const sd of [-1, 1]) { const ey = mesh(new THREE.SphereGeometry(0.032, 12, 10), dark, false); ey.position.set(sd * 0.09, -0.08, 0.215); bear.add(ey);
    const sp = mesh(new THREE.SphereGeometry(0.009, 6, 6), std({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.4 }), false); sp.position.set(sd * 0.09 + 0.01, -0.07, 0.245); bear.add(sp);
    const ear = mesh(new THREE.SphereGeometry(0.085, 14, 10), fur); ear.scale.set(1, 1, 0.6); ear.position.set(sd * 0.19, 0.05, 0); bear.add(ear);
    const ein = mesh(new THREE.SphereGeometry(0.05, 12, 8), lite, false); ein.scale.set(1, 1, 0.4); ein.position.set(sd * 0.19, 0.05, 0.04); bear.add(ein);
    const arm = mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 12), fur); arm.position.set(sd * 0.33, -0.55, 0.06); arm.rotation.z = sd * 0.55; bear.add(arm);
    const leg = mesh(new THREE.CapsuleGeometry(0.1, 0.18, 6, 12), fur); leg.position.set(sd * 0.17, -0.98, 0.1); leg.rotation.x = -0.9; bear.add(leg);
    const pad = mesh(new THREE.CircleGeometry(0.075, 16), lite, false); pad.position.set(sd * 0.17, -1.05, 0.25); pad.rotation.x = -0.3; bear.add(pad);
    const loop = mesh(new THREE.SphereGeometry(0.1, 14, 10), bowM); loop.scale.set(1.3, 0.75, 0.6); loop.position.set(sd * 0.11, -0.4, 0.2); loop.rotation.z = sd * 0.25; bear.add(loop);
    const tail = mesh(new THREE.CapsuleGeometry(0.03, 0.12, 4, 8), bowM); tail.position.set(sd * 0.05, -0.5, 0.22); tail.rotation.z = sd * 0.35; bear.add(tail); }
  const knot = mesh(new THREE.SphereGeometry(0.05, 12, 10), bowM); knot.position.set(0, -0.4, 0.24); bear.add(knot);
  const rope = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32, 6), std({ color: "#d8c8a0" }), false); rope.position.y = 0.16; g.add(rope);
  bear.position.y = 0.0; g.userData.bear = bear;   // swing it with g.rotation.z / .x (the hook is at the group origin + 0.32)
  rope.position.y = 0.16; const hook = mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), std({ color: "#5a5a60", metalness: 0.4, roughness: 0.4 })); hook.position.y = 0.33; g.add(hook);
  g.children.forEach((c) => (c.position.y -= 0.33)); // hook at the origin
  return g;
};

// ---------------- props
/** a basketball (radius 0.12) with its seam texture */
export const ballMesh = (Tx: CTex, r = 0.12) => mesh(new THREE.SphereGeometry(r, 28, 20), std({ map: Tx.bball, roughness: 0.75 }));
/** a softball (radius 0.05); dead = matte, a touch greyer; bouncy = cleaner, satin sheen */
export const softball = (Tx: CTex, kind: "plain" | "dead" | "bouncy" = "plain", r = 0.05) => mesh(new THREE.SphereGeometry(r, 20, 14),
  std({ map: Tx.softball, roughness: kind === "bouncy" ? 0.25 : kind === "dead" ? 1.0 : 0.7, color: kind === "dead" ? "#9a9488" : "#ffffff", metalness: kind === "bouncy" ? 0.05 : 0 }));
/** a grey metal "milk bottle" (carnival steel bottle: round shoulders, short neck), 0.24 m tall */
export const milkBottle = () => mesh(lathe([[0, 0], [0.052, 0], [0.058, 0.01], [0.058, 0.13], [0.052, 0.16], [0.034, 0.19], [0.022, 0.21], [0.022, 0.235], [0.026, 0.24], [0, 0.24]], 28),
  std({ color: "#c2c8d0", metalness: 0.3, roughness: 0.35 }));
/** a dart: brass barrel, steel point, red flights */
export const dart = () => { const g = new THREE.Group(); const br = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8), std({ color: "#c8a050", metalness: 0.6, roughness: 0.35 })); br.rotation.x = Math.PI / 2; g.add(br);
  // a real dart point: a slim steel spike tapering to a SLIGHTLY rounded-over end (dull), never a ball on the tip
  const steel = std({ color: "#c4c8d0", metalness: 0.5, roughness: 0.35 });
  const tip = mesh(new THREE.CylinderGeometry(0.0011, 0.0034, 0.042, 12), steel); tip.rotation.x = Math.PI / 2; tip.position.z = 0.061; g.add(tip);
  const blunt = mesh(new THREE.SphereGeometry(0.0011, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), steel); blunt.rotation.x = Math.PI / 2; blunt.position.z = 0.082; g.add(blunt);
  for (let i = 0; i < 3; i++) { const f = mesh(new THREE.PlaneGeometry(0.03, 0.045), std({ color: "#d8302a", side: THREE.DoubleSide })); f.position.z = -0.055; f.rotation.set(0, Math.PI / 2, i * Math.PI / 3); f.rotateX(Math.PI / 2); g.add(f); }
  return g; };
/** a balloon (radius r) with a little knot; col keeps its natural colour, a soft sheen */
export const balloon = (col: string, r = 0.11, soft = 0) => { const g = new THREE.Group(); const m = std({ color: col, roughness: 0.35, metalness: 0.0, emissive: col, emissiveIntensity: 0.06 });
  const geo = new THREE.SphereGeometry(r, 28, 20); if (soft > 0) { const p = geo.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); const w = Math.sin(n.x * 9 + n.y * 4) * Math.sin(n.z * 8 - n.y * 6) * 0.06 + Math.sin(n.y * 13 + n.x * 5) * 0.035;
      const sag = n.y < 0 ? 1 + 0.3 * soft * n.y * n.y : 1 - 0.08 * soft * n.y; v.multiplyScalar(1 + w * soft); v.y *= sag; p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); }
  const b = mesh(geo, m); b.scale.set(1, 1.12 - soft * 0.12, 1 - soft * 0.15); g.add(b);
  const k = mesh(new THREE.ConeGeometry(r * 0.13, r * 0.2, 8), m); k.position.y = -r * 1.15 - r * 0.05; k.rotation.x = Math.PI; g.add(k); g.userData.b = b; return g; };

/** a softball cut in half: two leather-covered halves open like a clam, showing the light CORK core inside */
export const cutSoftball = (Tx: CTex, r = 0.05) => { const g = new THREE.Group(); const corkT = canvasTex(256, 256, (x, w, h, rr) => { x.fillStyle = "#c89a62"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { x.fillStyle = rr() > 0.5 ? "rgba(120,80,40,0.5)" : "rgba(236,200,150,0.5)"; x.beginPath(); x.arc(rr() * w, rr() * h, 1 + rr() * 3, 0, 7); x.fill(); }
    x.strokeStyle = "#f2ead8"; x.lineWidth = 18; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 9, 0, 7); x.stroke(); x.strokeStyle = "#a8743e"; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 22, 0, 7); x.stroke(); }, 61);
  for (const sd of [-1, 1]) { const h = new THREE.Group(); const shell = mesh(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), std({ map: Tx.softball, roughness: 0.7, side: THREE.DoubleSide })); h.add(shell);
    const face = mesh(new THREE.CircleGeometry(r * 0.995, 32), std({ map: corkT, roughness: 0.95 }), false); face.rotation.x = Math.PI / 2; h.add(face);
    h.rotation.z = sd * (Math.PI / 2 + 0.35); h.position.x = sd * r * 1.25; h.position.y = r * 0.35; g.add(h); }
  return g; };

// ---------------- a hand-pump with a pressure gauge (worker pumps the basketball)
export const makePump = () => { const g = new THREE.Group(); const red = std({ color: "#c8302a", roughness: 0.5 }), steel = std({ color: "#a8acb4", metalness: 0.5, roughness: 0.35 }), blk = std({ color: "#1e1e22", roughness: 0.6 });
  const base = mesh(roundedBox(0.22, 0.03, 0.08, 0.012, 3), blk); g.add(base);
  const barrel = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 18), red); barrel.position.y = 0.27; g.add(barrel);
  const rod = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), steel); rod.position.y = 0.6; g.add(rod); g.userData.rod = rod;
  const handle = mesh(new THREE.CapsuleGeometry(0.02, 0.2, 4, 10), blk); handle.rotation.z = Math.PI / 2; handle.position.y = 0.75; g.add(handle); g.userData.handle = handle;
  const gauge = new THREE.Group(); gauge.position.set(0, 0.36, 0.035); gauge.scale.setScalar(1.6); g.add(gauge); g.userData.gauge = gauge;
  const face = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#f6f2e6"; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.lineWidth = 22; x.strokeStyle = "#5aa84a"; x.beginPath(); x.arc(128, 128, 96, Math.PI * 0.75, Math.PI * 1.55); x.stroke();
    x.strokeStyle = "#e8b83a"; x.beginPath(); x.arc(128, 128, 96, Math.PI * 1.55, Math.PI * 1.95); x.stroke(); x.strokeStyle = "#d8302a"; x.beginPath(); x.arc(128, 128, 96, Math.PI * 1.95, Math.PI * 2.25); x.stroke();
    x.strokeStyle = "#2a2a2a"; x.lineWidth = 4; for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10; x.beginPath(); x.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); x.lineTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); x.stroke(); } });
  const rim = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 28), steel); rim.rotation.x = Math.PI / 2; gauge.add(rim);
  const fc = mesh(new THREE.CircleGeometry(0.052, 28), std({ map: face, roughness: 0.5 }), false); fc.position.z = 0.0135; gauge.add(fc);
  const needle = new THREE.Group(); needle.position.z = 0.016; gauge.add(needle); const nd = mesh(new THREE.BoxGeometry(0.004, 0.045, 0.002), std({ color: "#1a1a1a" }), false); nd.position.y = 0.02; needle.add(nd); g.userData.needle = needle;
  const hose = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.06, 0.03), V(0.08, 0.02, 0.1), V(0.15, 0.04, 0.14), V(0.2, 0.12, 0.13)]), 24, 0.008, 6), blk); g.add(hose);
  return g; };

// ---------------- THE BOOTHS
export type Kind = "hoop" | "bottles" | "darts" | "bucket";
export type Booth = { g: THREE.Group; kind: Kind; lights: THREE.PointLight[]; ud: Record<string, any> };
const SIGN_COL: Record<Kind, string> = { hoop: "#26385c", bottles: "#8e2a26", darts: "#2a5a5a", bucket: "#3e6a3a" };
/** the painted sign over each booth: a picture of its game (no words), on a board edged with bulbs */
const signPic = (kind: Kind) => canvasTex(512, 256, (x, w, h) => { x.fillStyle = SIGN_COL[kind]; x.fillRect(0, 0, w, h); x.strokeStyle = "#e8b440"; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = "#f4e6c4"; for (const sx of [60, w - 60]) { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 11 : 26; x.lineTo(sx + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.closePath(); x.fill(); }
  const cx = w / 2, cy = h / 2 + 6;
  if (kind === "hoop") { x.fillStyle = "#e0702a"; x.beginPath(); x.arc(cx - 40, cy + 10, 52, 0, 7); x.fill(); x.strokeStyle = "#2a160c"; x.lineWidth = 6; x.beginPath(); x.arc(cx - 40, cy + 10, 52, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx - 92, cy + 10); x.lineTo(cx + 12, cy + 10); x.stroke(); x.beginPath(); x.moveTo(cx - 40, cy - 42); x.lineTo(cx - 40, cy + 62); x.stroke();
    x.strokeStyle = "#e8502a"; x.lineWidth = 9; x.beginPath(); x.ellipse(cx + 70, cy - 30, 48, 12, 0, 0, 7); x.stroke(); x.strokeStyle = "#f4f0e8"; x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(cx + 26 + i * 17, cy - 26); x.lineTo(cx + 40 + i * 12, cy + 40); x.stroke(); } }
  if (kind === "bottles") { for (const [bx, by] of [[cx - 34, cy + 48], [cx + 34, cy + 48], [cx, cy - 22]]) { x.fillStyle = "#c8ccd2"; x.beginPath(); x.moveTo(bx - 26, by + 30); x.lineTo(bx - 26, by - 18); x.quadraticCurveTo(bx - 26, by - 36, bx - 10, by - 44); x.lineTo(bx - 10, by - 62); x.lineTo(bx + 10, by - 62); x.lineTo(bx + 10, by - 44); x.quadraticCurveTo(bx + 26, by - 36, bx + 26, by - 18); x.lineTo(bx + 26, by + 30); x.closePath(); x.fill(); x.strokeStyle = "#3a3a40"; x.lineWidth = 4; x.stroke(); }
    x.fillStyle = "#f2ead8"; x.beginPath(); x.arc(cx - 120, cy + 10, 30, 0, 7); x.fill(); x.strokeStyle = "#c83228"; x.lineWidth = 4; x.beginPath(); x.arc(cx - 130, cy + 10, 22, -1, 1); x.stroke(); }
  if (kind === "darts") { const cols = ["#e8402a", "#f2c030", "#3a8ae0", "#4ab84a", "#e05ab0"]; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.beginPath(); x.ellipse(cx - 100 + i * 50, cy + (i % 2 ? -14 : 10), 24, 30, 0, 0, 7); x.fill(); }
    x.strokeStyle = "#3a2a1a"; x.lineWidth = 5; x.beginPath(); x.moveTo(cx + 60, cy - 60); x.lineTo(cx + 140, cy - 20); x.stroke(); x.fillStyle = "#d8302a"; x.beginPath(); x.moveTo(cx + 140, cy - 20); x.lineTo(cx + 160, cy - 34); x.lineTo(cx + 150, cy - 8); x.fill(); }
  if (kind === "bucket") { x.fillStyle = "#c8ccd2"; x.beginPath(); x.moveTo(cx - 70, cy - 40); x.lineTo(cx + 70, cy - 40); x.lineTo(cx + 52, cy + 60); x.lineTo(cx - 52, cy + 60); x.closePath(); x.fill(); x.strokeStyle = "#3a3a40"; x.lineWidth = 5; x.stroke(); x.beginPath(); x.ellipse(cx, cy - 40, 70, 14, 0, 0, 7); x.fillStyle = "#7a8088"; x.fill(); x.stroke();
    x.fillStyle = "#f2ead8"; x.beginPath(); x.arc(cx, cy - 80, 22, 0, 7); x.fill(); x.strokeStyle = "#c83228"; x.lineWidth = 4; x.beginPath(); x.arc(cx - 8, cy - 80, 16, -1, 1); x.stroke(); }
});

export const makeBooth = (Tx: Tex, C: CTex, kind: Kind, seed: number): Booth => {
  const g = new THREE.Group(); const lights: THREE.PointLight[] = []; const ud: Record<string, any> = {}; const B = new Bulbs();
  const tall = kind === "hoop"; const H = tall ? 4.3 : 3.5; const hw = BW / 2;
  const wood = std({ map: Tx.planks, color: "#d8b088" }), woodD = std({ map: Tx.planks, color: "#a87a52" }), trim = std({ map: Tx.wood, color: "#8a5a34" });
  const backPan = std({ map: kind === "hoop" ? C.navy : kind === "bottles" ? C.red : kind === "darts" ? C.teal : C.green, roughness: 0.9 });
  // floor platform + back + side walls (outside = weathered planks, inside = painted panels)
  const floor = mesh(roundedBox(BW, 0.14, BD, 0.03, 2), woodD); floor.position.set(0, 0.07, -BD / 2); g.add(floor);
  const back = mesh(new THREE.BoxGeometry(BW, H, 0.1), wood); back.position.set(0, H / 2, -BD); g.add(back);
  const backIn = mesh(new THREE.PlaneGeometry(BW - 0.12, H - 0.3), backPan, false); backIn.position.set(0, H / 2 + 0.05, -BD + 0.056); g.add(backIn);
  for (const sd of [-1, 1]) {
    const side = mesh(new THREE.BoxGeometry(0.1, H, BD), wood); side.position.set(sd * hw, H / 2, -BD / 2); g.add(side);
    const sIn = mesh(new THREE.PlaneGeometry(BD - 0.12, H - 0.3), backPan, false); sIn.rotation.y = -sd * Math.PI / 2; sIn.position.set(sd * (hw - 0.056), H / 2 + 0.05, -BD / 2); g.add(sIn);
    // front corner posts with bulbs running up them
    const post = mesh(roundedBox(0.2, H + 0.25, 0.2, 0.04, 3), trim); post.position.set(sd * (hw - 0.02), (H + 0.25) / 2, 0.02); g.add(post);
    B.line(V(sd * (hw - 0.02) - sd * 0.0, 0.25, 0.135), V(sd * (hw - 0.02), H + 0.05, 0.135), 0.26);
  }
  // roof (gentle slope back) + header beam with bulbs
  const roof = mesh(roundedBox(BW + 0.5, 0.12, BD + 0.5, 0.04, 2), woodD); roof.position.set(0, H + 0.12, -BD / 2 + 0.1); roof.rotation.x = -0.05; g.add(roof);
  const header = mesh(roundedBox(BW + 0.1, 0.34, 0.16, 0.04, 2), trim); header.position.set(0, H - 0.05, 0.02); g.add(header);
  B.line(V(-hw + 0.15, H - 0.05, 0.12), V(hw - 0.15, H - 0.05, 0.12), 0.26);
  // striped awning sloping out over the counter + scalloped valance edged with bulbs
  { const aw = mesh(new THREE.PlaneGeometry(BW + 0.4, 1.25, 1, 6), std({ map: C.awning, side: THREE.DoubleSide, roughness: 0.9 }), true); const p = aw.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, 0.04 * Math.sin((y / 1.25 + 0.5) * Math.PI)); } aw.geometry.computeVertexNormals();
    aw.rotation.x = -Math.PI / 2 + 0.42; aw.position.set(0, H - 0.5, 0.62); g.add(aw);
    const vy = H - 0.5 - Math.sin(0.42) * 0.62 - 0.02, vz = 0.62 + Math.cos(0.42) * 0.62;
    const val = mesh(new THREE.PlaneGeometry(BW + 0.4, 0.3), std({ map: C.valance, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }), false); val.position.set(0, vy - 0.13, vz); g.add(val);
    B.line(V(-hw - 0.15, vy + 0.02, vz + 0.03), V(hw + 0.15, vy + 0.02, vz + 0.03), 0.28); ud.awY = vy; }
  // the picture sign on top (rounded board, bulb rim)
  { const sg = new THREE.Group(); sg.position.set(0, H + 0.62, 0.05); g.add(sg);
    const bd = mesh(roundedBox(2.3, 1.0, 0.1, 0.12, 3), trim); sg.add(bd);
    const pic = mesh(new THREE.PlaneGeometry(2.1, 0.86), std({ map: signPic(kind), roughness: 0.8, emissive: "#ffffff", emissiveMap: signPic(kind), emissiveIntensity: 0.12 }), false); pic.position.z = 0.055; sg.add(pic);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const px = Math.cos(a) * 1.17, py = Math.sin(a) * 0.52; B.add(V(cl(px, -1.12, 1.12), H + 0.62 + cl(py, -0.47, 0.47), 0.13)); } }
  // the counter at the lane edge: painted front, wooden top with bulbs along its front edge
  { if (kind === "hoop") { const ct = mesh(new THREE.BoxGeometry(BW - 0.3, COUNTER_H - 0.06, 0.5), woodD); ct.position.set(0, (COUNTER_H - 0.06) / 2, -0.12); g.add(ct);
    const cf = mesh(new THREE.PlaneGeometry(BW - 0.3, COUNTER_H - 0.06), std({ map: C.counter, roughness: 0.85 }), false); cf.position.set(0, (COUNTER_H - 0.06) / 2, 0.132); g.add(cf); }
    else { // tub toss: an open plank counter on turned posts with a painted apron board (people behind it stay whole)
      for (const x of [-hw + 0.3, hw - 0.3]) { const lg = mesh(new THREE.CylinderGeometry(0.045, 0.055, COUNTER_H - 0.06, 12), trim); lg.position.set(x, (COUNTER_H - 0.06) / 2, -0.1); g.add(lg); }
      const apronB = mesh(new THREE.BoxGeometry(BW - 0.3, 0.16, 0.04), std({ map: C.counter, roughness: 0.85 })); apronB.position.set(0, COUNTER_H - 0.14, 0.2); g.add(apronB); }
    const top = mesh(roundedBox(BW - 0.15, 0.07, 0.66, 0.025, 2), trim); top.position.set(0, COUNTER_H - 0.02, -0.1); g.add(top);
    B.line(V(-hw + 0.25, COUNTER_H - 0.1, 0.17), V(hw - 0.25, COUNTER_H - 0.1, 0.17), 0.24);
    // the under-counter shelf on the worker's side (the hidden boxes live here in the bucket booth)
    if (kind === "hoop") { const sh = mesh(new THREE.BoxGeometry(BW - 0.4, 0.04, 0.42), woodD); sh.position.set(0, 0.42, -0.6); g.add(sh); } }
  // prize shelves on both side walls, packed with plush toys; a row of plushies hanging from the header
  { let k = seed * 31; for (const sd of [-1, 1]) for (let row = 0; row < 3; row++) { const y = 1.35 + row * 0.62; const sh = mesh(new THREE.BoxGeometry(0.34, 0.04, BD * 0.62), woodD); sh.position.set(sd * (hw - 0.24), y, -BD * 0.36); g.add(sh);
      for (let i = 0; i < 6; i++) { const p = plush(k++, 0.95 + rnd(k) * 0.25, (["bear", "bunny", "bear", "duck"] as const)[Math.floor(rnd(k * 3) * 4)]); p.position.set(sd * (hw - 0.26), y + 0.02, -BD * 0.36 - BD * 0.27 + i * BD * 0.108); p.rotation.y = -sd * Math.PI / 2 + (rnd(k) - 0.5) * 0.6; g.add(p); } }
    for (let i = 0; i < 9; i++) { if (tall && Math.abs(i - 4) < 2) continue; const p = plush(k++, 0.8); p.position.set(-hw + 0.45 + i * (BW - 0.9) / 8, H - 0.85, -0.12); p.rotation.x = 0.1; g.add(p);
      const st = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.32, 4), std({ color: "#d8c8a0" }), false); st.position.set(p.position.x, H - 0.37, -0.12); g.add(st); } }
  for (let i = 0; i < 3; i++) B.sag(V(-hw + 0.1, H - 0.12, -0.3 - i * 1.3), V(hw - 0.1, H - 0.12, -0.95 - i * 1.3), 0.35, 0.34);
  // warm light inside the booth + a pool on the floor in front
  { const L = new THREE.PointLight("#ffb866", 10, 8, 1.4); L.position.set(0, H - 0.6, -0.9); g.add(L); lights.push(L);
    const pl = pool(2.6, "#ffaa55", 0.45); pl.position.set(0, 0.015, 1.5); g.add(pl); const pl2 = pool(2.0, "#ffaa55", 0.35); pl2.position.set(0, 0.15, -1.6); g.add(pl2); }

  // ---- the game itself
  if (kind === "hoop") {
    // pole + backboard + the OVAL orange rim (squeezed front-to-back) + net; a sloped return net down to the counter; a ball rack
    const RIM_Y = 2.75, RZ = -2.75; ud.RIM = V(0, RIM_Y, RZ + 0.36); ud.RIM_R = 0.235; ud.OVAL = 0.62;
    const pole = mesh(new THREE.CylinderGeometry(0.06, 0.07, RIM_Y + 0.9, 14), std({ color: "#3a3e48", metalness: 0.3, roughness: 0.5 })); pole.position.set(0, (RIM_Y + 0.9) / 2, RZ - 0.55); g.add(pole);
    const arm = mesh(new THREE.BoxGeometry(0.08, 0.08, 0.55), std({ color: "#3a3e48", metalness: 0.3, roughness: 0.5 })); arm.position.set(0, RIM_Y + 0.3, RZ - 0.28); g.add(arm);
    const bbT = canvasTex(512, 384, (x, w, h) => { x.fillStyle = "#e2d6c0"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c2302a"; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20); x.strokeRect(w * 0.33, h * 0.48, w * 0.34, h * 0.36); });
    const board = mesh(roundedBox(1.15, 0.8, 0.05, 0.03, 2), std({ map: bbT, roughness: 0.9, color: "#d8ccb8" })); board.position.set(0, RIM_Y + 0.33, RZ); g.add(board);
    const rimG = new THREE.Group(); rimG.position.copy(ud.RIM); g.add(rimG); ud.rimG = rimG;
    const rim = mesh(new THREE.TorusGeometry(ud.RIM_R, 0.014, 10, 48), std({ color: "#e8502a", roughness: 0.45, metalness: 0.2 })); rim.rotation.x = Math.PI / 2; rim.scale.set(1, ud.OVAL, 1); rimG.add(rim);
    const brk = mesh(new THREE.BoxGeometry(0.1, 0.03, 0.14), std({ color: "#e8502a", roughness: 0.5 })); brk.position.set(0, -0.01, -ud.RIM_R * ud.OVAL - 0.05); rimG.add(brk);
    const net = mesh(new THREE.CylinderGeometry(ud.RIM_R, ud.RIM_R * 0.62, 0.36, 24, 1, true), std({ map: C.net, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), false); net.scale.set(1, 1, ud.OVAL); net.position.y = -0.19; rimG.add(net); ud.net = net;
    // the safety cage net behind / above the hoop (lets the lane lights show through)
    const cage = mesh(new THREE.PlaneGeometry(BW - 0.3, H - 0.4), std({ map: C.cage, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), false); C.cage.repeat.set(4, 4); cage.position.set(0, H / 2 + 0.1, -BD + 0.2); g.add(cage);
    // sloped return net (balls roll back to the counter)
    const ramp = mesh(new THREE.PlaneGeometry(BW - 0.6, 2.6), std({ map: C.cage, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: "#cfd2d8" }), false); ramp.rotation.x = -Math.PI / 2 + 0.28; ramp.position.set(0, 0.95, -1.75); g.add(ramp);
    // ball rack beside the counter (inside)
    const rack = new THREE.Group(); rack.position.set(1.45, 0.14, -0.75); g.add(rack);
    for (const sd of [-1, 1]) { const rl = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), std({ color: "#5a5e68", metalness: 0.4, roughness: 0.4 })); rl.rotation.x = Math.PI / 2; rl.position.set(sd * 0.13, 0.7, 0); rack.add(rl); }
    for (let i = 0; i < 4; i++) { const bl = ballMesh(C); bl.position.set(0, 0.8, -0.33 + i * 0.22); bl.rotation.set(i, i * 2, 0); rack.add(bl); }
    for (const [x, z] of [[-0.2, -0.3], [0.2, 0.3], [-0.2, 0.3], [0.2, -0.3]]) { const lg = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), std({ color: "#5a5e68", metalness: 0.4, roughness: 0.4 })); lg.position.set(x * 0.7, 0.35, z * 1.4); rack.add(lg); }
    ud.bear = giantBear(); ud.bear.position.set(-1.0, H - 0.6, -1.75); g.add(ud.bear);
    const L2 = new THREE.PointLight("#ffb860", 3.2, 5, 1.6); L2.position.set(0.9, RIM_Y + 0.2, RZ + 1.6); g.add(L2); lights.push(L2);
  }
  if (kind === "bottles") {
    // a little wooden stand 2.4 m back; three grey metal milk bottles stacked 2 + 1; softballs in a basket on the counter
    const SZ = -2.4, SY = 0.95; ud.STAND = V(0, SY, SZ);
    const stand = mesh(roundedBox(0.5, 0.06, 0.4, 0.02, 2), trim); stand.position.set(0, SY - 0.03, SZ); g.add(stand);
    const leg = mesh(new THREE.CylinderGeometry(0.05, 0.08, SY - 0.2, 12), trim); leg.position.set(0, (SY - 0.2) / 2 + 0.14, SZ); g.add(leg);
    const foot = mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 18), trim); foot.position.set(0, 0.17, SZ); g.add(foot);
    ud.bottles = [V(-0.06, SY, SZ), V(0.06, SY, SZ), V(0, SY + 0.24, SZ)].map((p, i) => { const b = milkBottle(); b.material = (b.material as THREE.MeshStandardMaterial).clone(); b.position.copy(p); g.add(b);
      if (i < 2) { const lead = mesh(new THREE.CylinderGeometry(0.047, 0.049, 0.09, 24), std({ color: "#34363c", metalness: 0.35, roughness: 0.4, emissive: "#55585f", emissiveIntensity: 0.3 })); lead.position.y = 0.052; b.add(lead);
        const lt = mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.004, 24), std({ color: "#8a8e98", metalness: 0.4, roughness: 0.35 })); lt.position.y = 0.099; b.add(lt); b.userData.lead = [lead, lt]; }
      return b; });
    // padded canvas backstop behind the stand
    const pad = mesh(roundedBox(1.6, 1.4, 0.12, 0.05, 3), std({ color: "#5a4a3a", roughness: 0.95 })); pad.position.set(0, 1.2, -BD + 0.15); g.add(pad);
    const basket = makeBasket(); basket.position.set(-1.2, COUNTER_H + 0.0, -0.08); g.add(basket); for (let i = 0; i < 7; i++) { const s = softball(C); s.position.set(-1.2 + (rnd(i) - 0.5) * 0.18, COUNTER_H + 0.1 + (i > 3 ? 0.06 : 0), -0.08 + (rnd(i * 3) - 0.5) * 0.14); s.rotation.set(i, i * 2, 0); g.add(s); }
  }
  if (kind === "darts") {
    // a cork board covering the back wall, packed with coloured balloons; darts in a cup on the counter
    const cb = mesh(roundedBox(BW - 0.5, 2.3, 0.08, 0.03, 2), std({ map: C.cork, roughness: 0.95 })); C.cork.repeat.set(2, 1); cb.position.set(0, 1.85, -BD + 0.12); g.add(cb);
    const cols = ["#e23a2a", "#f2b82a", "#2a7ae0", "#3aa84a", "#e05aa8", "#f27a2a", "#8a4ae0", "#e8e8e8"];
    ud.balloons = [] as THREE.Group[]; let k = 0;
    for (let row = 0; row < 7; row++) for (let i = 0; i < 12; i++) { const x = -1.85 + i * 0.335 + (row % 2) * 0.16, y = 0.95 + row * 0.3; if (x > 1.95) continue;
      const b = balloon(cols[(k + row * 3) % cols.length], 0.115, 0.6); b.position.set(x, y, -BD + 0.27); b.rotation.z = (rnd(k) - 0.5) * 0.3; g.add(b); ud.balloons.push(b); k++; }
    const cup = mesh(lathe([[0, 0], [0.05, 0], [0.06, 0.12], [0.055, 0.12], [0.045, 0.01], [0, 0.01]], 20), std({ color: "#e8e2d4", roughness: 0.6 })); cup.position.set(1.55, COUNTER_H, -0.08); g.add(cup); ud.cup = cup;
    ud.cupDarts = [] as THREE.Group[]; for (let i = 0; i < 5; i++) { const d = dart(); d.position.set((i - 2) * 0.014, 0.12, (i % 2) * 0.012 - 0.006); d.rotation.set(-Math.PI / 2 + (i - 2) * 0.13, 0, (i % 2 - 0.5) * 0.2); cup.add(d); ud.cupDarts.push(d); }
    ud.bear = giantBear(); ud.bear.position.set(1.15, H - 0.45, -0.9); g.add(ud.bear);
  }
  if (kind === "bucket") {
    // a shiny tilted metal tub on a shelf 2.4 m back; a pile of softballs on the counter; two hidden boxes under the counter
    const SZ = -2.4, SY = 0.85; ud.TUB = V(0, SY, SZ);
    const shelf = mesh(roundedBox(1.2, 0.08, 0.7, 0.02, 2), trim); shelf.position.set(0, SY - 0.04, SZ); g.add(shelf);
    for (const sd of [-1, 1]) { const lg = mesh(roundedBox(0.08, SY - 0.14, 0.6, 0.02, 2), trim); lg.position.set(sd * 0.5, (SY - 0.14) / 2 + 0.14, SZ); g.add(lg); }
    const tub = new THREE.Group(); tub.position.set(0, SY + 0.14, SZ); tub.rotation.x = 0.75; g.add(tub); ud.tub = tub;   // tipped toward the player, its back propped on a wooden chock
    const chock = mesh(roundedBox(0.44, 0.2, 0.14, 0.02, 2), trim); chock.position.set(0, SY + 0.1, SZ - 0.22); g.add(chock);
    const tm = std({ color: "#a4acb6", metalness: 0.38, roughness: 0.3 });
    const wall = mesh(lathe([[0.22, 0.0], [0.235, 0.0], [0.32, 0.36], [0.335, 0.37], [0.32, 0.375], [0.305, 0.36], [0.215, 0.02], [0.0, 0.02]], 40), tm); wall.material.side = THREE.DoubleSide; tub.add(wall);
    const bot = mesh(new THREE.CircleGeometry(0.225, 32), tm, false); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.021; tub.add(bot);
    for (let i = 0; i < 3; i++) { const rb = mesh(new THREE.TorusGeometry(0.235 + i * 0.03 + 0.012, 0.007, 6, 40), tm); rb.rotation.x = Math.PI / 2; rb.position.y = 0.07 + i * 0.1; rb.scale.setScalar(1 + i * 0.0); tub.add(rb); }
    const pile = new THREE.Group(); pile.position.set(1.15, COUNTER_H, -0.1); g.add(pile); for (let i = 0; i < 9; i++) { const s = softball(C); const a = i * 2.4; s.position.set(Math.cos(a) * 0.08 * (i < 6 ? 1 : 0.3), 0.05 + (i < 6 ? 0 : 0.07), Math.sin(a) * 0.08 * (i < 6 ? 1 : 0.3)); s.rotation.set(i, i * 2, 0); pile.add(s); }
    // the two hidden boxes under the counter (worker's side): left = DEAD balls (dull, grey-cream), right = BOUNCY (bright, shiny)
    const box = (x: number, col: string, kind2: "dead" | "bouncy") => { const bx = new THREE.Group(); bx.position.set(x, 0.52, -0.56); g.add(bx);
      const crate = mesh(roundedBox(0.44, 0.38, 0.36, 0.02, 2), std({ map: Tx.planks, color: "#b88a5a" })); crate.position.y = -0.19; bx.add(crate);
      const bm = std({ color: col, roughness: 0.9 }); const w = 0.42, d = 0.34, h = 0.24;
      const b0 = mesh(new THREE.BoxGeometry(w, 0.02, d), bm); b0.position.y = 0.01; bx.add(b0);
      for (const [px, pz, sx, sz] of [[0, -d / 2, w, 0.02], [0, d / 2, w, 0.02], [-w / 2, 0, 0.02, d], [w / 2, 0, 0.02, d]]) { const s = mesh(new THREE.BoxGeometry(sx, h, sz), bm); s.position.set(px, h / 2, pz); bx.add(s); }
      for (let i = 0; i < 8; i++) { const s = softball(C, kind2); s.position.set(-0.14 + (i % 4) * 0.093, h - 0.06 + (i > 3 ? 0.04 : 0), (i > 3 ? 0.06 : -0.07)); s.rotation.set(i, i * 2, 0); bx.add(s); }
      return bx; };
    ud.deadBox = box(-0.86, "#4a4440", "dead"); ud.bouncyBox = box(0.08, "#d8a040", "bouncy");
    const L2 = new THREE.PointLight("#ffc070", 2.5, 3, 1.5); L2.position.set(-0.45, 0.85, -0.9); g.add(L2); lights.push(L2); ud.underL = L2;
  }
  g.add(B.build());
  return { g, kind, lights, ud };
};
const makeBasket = () => { const g = new THREE.Group(); const m = std({ color: "#b8864a", roughness: 0.95 });
  const b = mesh(lathe([[0, 0], [0.14, 0], [0.17, 0.12], [0.165, 0.125], [0.13, 0.01], [0, 0.01]], 24), m); b.material.side = THREE.DoubleSide; g.add(b);
  for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(0.145 + i * 0.01, 0.006, 4, 24), std({ color: "#8a5a2a" })); r.rotation.x = Math.PI / 2; r.position.y = 0.03 + i * 0.04; g.add(r); } return g; };

// ---------------- a background food / game booth (filled, lit, simpler) for the far lane
export const makeFarBooth = (Tx: Tex, C: CTex, seed: number) => {
  const g = new THREE.Group(); const B = new Bulbs(); const w = 3.6 + rnd(seed) * 1.2, h = 3.0 + rnd(seed * 3) * 0.6, d = 3.0; const hw = w / 2;
  const wood = std({ map: Tx.planks, color: ["#d8b088", "#c8a078", "#e2c094"][seed % 3] });
  const bx = mesh(new THREE.BoxGeometry(w, h, d), wood); bx.position.set(0, h / 2, -d / 2); g.add(bx);
  const opening = mesh(new THREE.PlaneGeometry(w - 0.6, h - 1.6), std({ map: [C.navy, C.red, C.teal, C.green][seed % 4], emissive: "#ffb060", emissiveIntensity: 0.18 }), false); opening.position.set(0, 1.0 + (h - 1.6) / 2, 0.01); g.add(opening);
  let k = seed * 13; for (let i = 0; i < 6; i++) { const p = plush(k++, 0.9); p.position.set(-hw + 0.6 + i * (w - 1.2) / 5, 1.05 + (i % 2) * 0.45, 0.06); g.add(p); }
  const aw = mesh(new THREE.PlaneGeometry(w + 0.3, 1.0), std({ map: C.awning, side: THREE.DoubleSide })); aw.rotation.x = -Math.PI / 2 + 0.45; aw.position.set(0, h - 0.3, 0.45); g.add(aw);
  const val = mesh(new THREE.PlaneGeometry(w + 0.3, 0.26), std({ map: C.valance, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), false); val.position.set(0, h - 0.3 - Math.sin(0.45) * 0.5 - 0.12, 0.45 + Math.cos(0.45) * 0.5); g.add(val);
  B.line(V(-hw, h - 0.3 - Math.sin(0.45) * 0.5, 0.95), V(hw, h - 0.3 - Math.sin(0.45) * 0.5, 0.95), 0.3);
  for (const sd of [-1, 1]) B.line(V(sd * hw, 0.3, 0.06), V(sd * hw, h, 0.06), 0.3);
  B.line(V(-hw, h + 0.05, 0.06), V(hw, h + 0.05, 0.06), 0.3);
  const ct = mesh(new THREE.BoxGeometry(w - 0.2, 1.0, 0.4), std({ map: C.counter })); ct.position.set(0, 0.5, 0.2); g.add(ct);
  g.add(B.build()); return g;
};

// ---------------- the FERRIS WHEEL (lit rims + spokes, coloured gondolas, A-frame legs); spin with wheel.userData.rot
export const makeFerris = (R = 7.5) => {
  const g = new THREE.Group(); const steel = std({ color: "#e8e2d8", roughness: 0.6, metalness: 0.15 }); const HY = R + 1.6;
  const rot = new THREE.Group(); rot.position.y = HY; g.add(rot); g.userData.rot = rot; const B = new Bulbs();
  for (const zz of [-0.45, 0.45]) { const rim = mesh(new THREE.TorusGeometry(R, 0.07, 8, 96), steel, false); rim.position.z = zz; rot.add(rim); const rim2 = mesh(new THREE.TorusGeometry(R * 0.72, 0.05, 8, 80), steel, false); rim2.position.z = zz; rot.add(rim2);
    for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2; B.add(V(Math.cos(a) * R, Math.sin(a) * R, zz * 1.2)); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const sp = mesh(new THREE.CylinderGeometry(0.04, 0.04, R, 6), steel, false); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, zz); sp.rotation.z = a - Math.PI / 2; rot.add(sp);
      if (zz > 0) for (let k = 1; k < 9; k++) B.add(V(Math.cos(a) * R * k / 9, Math.sin(a) * R * k / 9, zz + 0.08)); } }
  const hub = mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 24), std({ color: "#e8c050", emissive: "#ffb040", emissiveIntensity: 0.6 }), false); hub.rotation.x = Math.PI / 2; rot.add(hub);
  const hubStar = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.6, 1.6, 0.9), toneMapped: false })); hubStar.position.z = 0.62; rot.add(hubStar);
  rot.add(B.build(0.06, 0.9, 0.55));
  const gcols = ["#d8463a", "#3a8ac8", "#f2b83a", "#4aa86a", "#e07ab0", "#f28a3a"]; const gond: THREE.Group[] = [];
  for (let i = 0; i < 16; i++) { const gd = new THREE.Group(); const c = gcols[i % gcols.length];
    const cup = mesh(lathe([[0, -0.5], [0.42, -0.48], [0.5, -0.1], [0.46, 0.1], [0, 0.1]], 16), std({ color: c, roughness: 0.6 }), false); cup.scale.set(1, 1, 0.75); gd.add(cup);
    const roofG = mesh(new THREE.ConeGeometry(0.5, 0.28, 16), std({ color: "#f2ead8" }), false); roofG.position.y = 0.72; roofG.scale.set(1, 1, 0.75); gd.add(roofG);
    const bar = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), steel, false); bar.position.y = 0.4; gd.add(bar);
    rot.add(gd); gond.push(gd); }
  g.userData.gond = gond; g.userData.R = R;
  for (const sd of [-1, 1]) for (const zz of [-1.6, 1.6]) { const leg = mesh(new THREE.CylinderGeometry(0.12, 0.16, Math.hypot(HY, 3.2), 10), steel); leg.position.set(sd * 1.6, HY / 2, zz * 0.9); leg.rotation.z = -sd * Math.atan2(3.2, HY); leg.rotation.x = (zz > 0 ? 1 : -1) * 0.08; g.add(leg); }
  const base = mesh(roundedBox(5.2, 0.5, 3.6, 0.1, 2), std({ color: "#8a5a3a", map: undefined })); base.position.y = 0.25; g.add(base);
  const L = new THREE.PointLight("#ffb866", 14, 22, 1.3); L.position.set(0, HY, 2.5); g.add(L); g.userData.L = L;
  return g;
};
/** place the gondolas round the spinning wheel (they hang level) */
export const spinFerris = (fw: THREE.Group, t: number) => { const rot = fw.userData.rot as THREE.Group, R = fw.userData.R as number; const a0 = t * 0.11; rot.rotation.z = a0;
  (fw.userData.gond as THREE.Group[]).forEach((gd, i) => { const a = (i / 16) * Math.PI * 2; gd.position.set(Math.cos(a) * R, Math.sin(a) * R - 0.85, 0); gd.rotation.z = -a0 + 0.04 * Math.sin(t * 1.3 + i); }); };

// ---------------- the CAROUSEL (striped canopy edged with bulbs, mirrored crown, white horses on gold poles)
export const makeCarousel = (C: CTex, R = 4.3) => {
  const g = new THREE.Group(); const B = new Bulbs(); const turn = new THREE.Group(); g.add(turn); g.userData.turn = turn;
  const plat = mesh(new THREE.CylinderGeometry(R, R, 0.35, 48), std({ color: "#8a4a3a" })); plat.position.y = 0.3; turn.add(plat);
  const deck = mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, 0.02, 48), std({ map: undefined, color: "#c8a070" })); deck.position.y = 0.49; turn.add(deck);
  const col = mesh(new THREE.CylinderGeometry(0.7, 0.7, 3.4, 24), std({ color: "#f2e2c0", emissive: "#ffb060", emissiveIntensity: 0.25 })); col.position.y = 2.15; turn.add(col);
  const canT = C.awning.clone(); canT.wrapS = THREE.RepeatWrapping; canT.repeat.set(4, 1); canT.needsUpdate = true;
  const can = mesh(new THREE.ConeGeometry(R + 0.4, 1.7, 48, 1, true), std({ map: canT, side: THREE.DoubleSide })); can.position.y = 4.65; turn.add(can);
  const band = mesh(new THREE.CylinderGeometry(R + 0.4, R + 0.4, 0.55, 48, 1, true), std({ color: "#e8c868", emissive: "#ffb040", emissiveIntensity: 0.25, side: THREE.DoubleSide })); band.position.y = 3.55; turn.add(band);
  const val = mesh(new THREE.CylinderGeometry(R + 0.42, R + 0.42, 0.25, 48, 1, true), std({ map: C.valance, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); val.position.y = 3.15; turn.add(val);
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; B.add(V(Math.cos(a) * (R + 0.44), 3.55, Math.sin(a) * (R + 0.44))); B.add(V(Math.cos(a) * (R + 0.44), 3.8, Math.sin(a) * (R + 0.44))); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; B.line(V(Math.cos(a) * (R + 0.35), 3.85, Math.sin(a) * (R + 0.35)), V(Math.cos(a) * 0.3, 5.45, Math.sin(a) * 0.3), 0.4, true); }
  const top = mesh(new THREE.SphereGeometry(0.3, 16, 12), std({ color: "#e8c050", metalness: 0.4, roughness: 0.35 })); top.position.y = 5.6; turn.add(top);
  const flag = mesh(new THREE.PlaneGeometry(0.5, 0.3), std({ color: "#d8302a", side: THREE.DoubleSide })); flag.position.set(0.28, 6.1, 0); turn.add(flag); const fp = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), std({ color: "#e8c050" })); fp.position.y = 5.95; turn.add(fp);
  turn.add(B.build(0.05, 0.6, 0.6));
  const horses: THREE.Group[] = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = i % 2 ? R - 0.9 : R - 1.9; const h = makeHorse(i); h.position.set(Math.cos(a) * r, 1.2, Math.sin(a) * r); h.rotation.y = -a; turn.add(h); horses.push(h);
    const p = mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 8), std({ color: "#e8c050", metalness: 0.5, roughness: 0.3 })); p.position.set(Math.cos(a) * r, 2.0, Math.sin(a) * r); turn.add(p); }
  g.userData.horses = horses;
  const L = new THREE.PointLight("#ffb866", 10, 16, 1.4); L.position.set(0, 3.0, R + 1.5); g.add(L);
  return g;
};
const makeHorse = (i: number) => { const g = new THREE.Group(); const w = std({ color: ["#f4efe6", "#f0e4d0", "#e8dcd0"][i % 3], roughness: 0.5 }), sad = std({ color: ["#c8302a", "#2a6ac8", "#e8b030", "#3a9a5a"][i % 4], roughness: 0.5 }), mane = std({ color: "#e8c050", metalness: 0.3, roughness: 0.4 });
  const body = mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), w); body.rotation.z = Math.PI / 2; body.position.y = 0.0; g.rotation.y = 0; g.add(body);
  const neck = mesh(new THREE.CapsuleGeometry(0.11, 0.35, 4, 10), w); neck.position.set(0.38, 0.25, 0); neck.rotation.z = -0.6; g.add(neck);
  const head = mesh(new THREE.CapsuleGeometry(0.09, 0.22, 4, 10), w); head.position.set(0.55, 0.38, 0); head.rotation.z = Math.PI / 2 - 0.4; g.add(head);
  const mn = mesh(new THREE.CapsuleGeometry(0.05, 0.35, 4, 8), mane); mn.position.set(0.32, 0.36, 0); mn.rotation.z = -0.6; g.add(mn);
  const sd = mesh(new THREE.SphereGeometry(0.19, 12, 8), sad); sd.scale.set(1.1, 0.4, 1.15); sd.position.set(-0.02, 0.17, 0); g.add(sd);
  for (const [x, a] of [[0.25, -0.7], [0.18, 0.4], [-0.25, 0.6], [-0.3, -0.3]]) for (const z of [-0.09, 0.09]) { const l = mesh(new THREE.CapsuleGeometry(0.04, 0.32, 4, 8), w); l.position.set(x + Math.sin(a) * 0.1, -0.3, z); l.rotation.z = a; g.add(l); }
  const tail = mesh(new THREE.CapsuleGeometry(0.05, 0.3, 4, 8), mane); tail.position.set(-0.45, 0.0, 0); tail.rotation.z = 0.9; g.add(tail);
  return g; };

// ---------------- popcorn cart + cotton candy
export const makePopcornCart = (C: CTex) => {
  const g = new THREE.Group(); const red = std({ color: "#c8302a", roughness: 0.45 }), gold = std({ color: "#e8c050", metalness: 0.45, roughness: 0.35 });
  const body = mesh(roundedBox(1.1, 0.8, 0.7, 0.05, 3), red); body.position.y = 0.75; g.add(body);
  const pan = mesh(new THREE.BoxGeometry(1.0, 0.05, 0.6), std({ color: "#f2e8d0" })); pan.position.y = 1.18; g.add(pan);
  const glassM = new THREE.MeshPhysicalMaterial({ color: "#fff8e8", transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.75, 0.6), glassM); glass.position.y = 1.56; g.add(glass);
  for (const [x, z] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) { const p = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), gold); p.position.set(x, 1.57, z); g.add(p); }
  const corn = mesh(new THREE.SphereGeometry(0.42, 18, 12), std({ map: C.popcorn, color: "#fff2c8", emissive: "#ffcc66", emissiveIntensity: 0.25 })); corn.scale.set(1.1, 0.42, 0.62); corn.position.y = 1.28; g.add(corn);
  const kettle = mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.18, 16), gold); kettle.position.set(0, 1.72, 0); g.add(kettle);
  const roofG = mesh(roundedBox(1.25, 0.12, 0.85, 0.04, 2), red); roofG.position.y = 2.0; g.add(roofG);
  const stripe = mesh(new THREE.PlaneGeometry(1.24, 0.3), std({ map: C.awning, side: THREE.DoubleSide })); stripe.position.set(0, 2.2, 0.43); g.add(stripe);
  for (const sd of [-1, 1]) { const wh = mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 28), std({ color: "#3a2a1e" })); wh.position.set(sd * 0.6, 0.32, 0); wh.rotation.y = Math.PI / 2; g.add(wh);
    for (let k = 0; k < 6; k++) { const sp = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.58, 6), gold); sp.position.set(sd * 0.6, 0.32, 0); sp.rotation.x = k * Math.PI / 6; g.add(sp); } }
  const L = new THREE.PointLight("#ffd080", 2.5, 3.5, 1.5); L.position.set(0, 1.6, 0.6); g.add(L);
  // cotton candy on sticks in a holder at the side
  for (let i = 0; i < 3; i++) { const cc = mesh(new THREE.IcosahedronGeometry(0.15, 2), std({ color: i === 1 ? "#a8d8f2" : "#f6b0cc", roughness: 1, emissive: i === 1 ? "#4a7a9a" : "#9a4a6a", emissiveIntensity: 0.12 })); cc.scale.set(1, 1.25, 1); cc.position.set(0.62 + i * 0.08, 1.45 + (i % 2) * 0.12, 0.22 - i * 0.2); g.add(cc);
    const st = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 6), std({ color: "#f2ead8" })); st.position.set(0.62 + i * 0.08, 1.2 + (i % 2) * 0.12, 0.22 - i * 0.2); g.add(st); }
  return g;
};
/** a cotton-candy cone a fairgoer can hold (pink cloud on a paper stick) */
export const cottonCandy = (col = "#f6b0cc") => { const g = new THREE.Group(); const cc = mesh(new THREE.IcosahedronGeometry(0.11, 2), std({ color: col, roughness: 1 })); cc.scale.set(1, 1.3, 1); cc.position.y = 0.16; g.add(cc);
  const st = mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.22, 6), std({ color: "#f2ead8" })); st.position.y = 0.0; g.add(st); return g; };

// ---------------- ground clutter: hay bales, loose straw, confetti, ticket stubs, a popcorn box
export const makeClutter = (Tx: Tex, C: CTex, area: { x0: number; x1: number; z0: number; z1: number }, seed: number) => {
  const g = new THREE.Group();
  // loose straw tufts (instanced thin stalks)
  { const n = 2600; const geo = new THREE.BoxGeometry(0.008, 0.004, 0.16); const im = new THREE.InstancedMesh(geo, std({ color: "#e0b860", roughness: 1 }), n); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
    let k = 0; const nClumps = 130; for (let c = 0; c < nClumps; c++) { const cx = area.x0 + rnd(seed + c * 3) * (area.x1 - area.x0), cz = area.z0 + rnd(seed + c * 7) * (area.z1 - area.z0); const edge = Math.abs(cx) > 2.0 ? 1 : 0.5; const cnt = Math.round(20 * edge);
      for (let i = 0; i < cnt && k < n; i++, k++) { const r = Math.sqrt(rnd(k * 1.3 + seed)) * 0.35, a = rnd(k * 2.1) * 6.28; e.set((rnd(k * 3.3) - 0.5) * 0.3, rnd(k * 4.7) * 6.28, (rnd(k * 5.9) - 0.5) * 0.3); q.setFromEuler(e); s.set(1, 1, 0.6 + rnd(k) * 0.8);
        m.compose(V(cx + Math.cos(a) * r, 0.006 + rnd(k * 6.1) * 0.02, cz + Math.sin(a) * r), q, s); im.setMatrixAt(k, m); im.setColorAt(k, new THREE.Color().setHSL(0.11 + rnd(k) * 0.03, 0.55, 0.5 + rnd(k * 9) * 0.2)); } }
    im.count = k; im.receiveShadow = true; g.add(im); }
  // confetti (small coloured paper bits) + ticket stubs
  { const n = 900; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.022), std({ roughness: 0.8, side: THREE.DoubleSide }), n); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const cols = ["#e8402a", "#f2c030", "#3a8ae0", "#4ab84a", "#e05ab0", "#f28a3a", "#8a5ae0"];
    for (let i = 0; i < n; i++) { e.set(-Math.PI / 2 + (rnd(i * 3.1) - 0.5) * 0.2, 0, rnd(i * 1.7) * 6.28); q.setFromEuler(e); m.compose(V(area.x0 + rnd(i + seed) * (area.x1 - area.x0), 0.008, area.z0 + rnd(i * 2.3 + seed) * (area.z1 - area.z0)), q, V(1, 1, 1)); im.setMatrixAt(i, m); im.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
    g.add(im);
    const tm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.065), std({ map: C.ticket, roughness: 0.8, side: THREE.DoubleSide }), 60);
    for (let i = 0; i < 60; i++) { e.set(-Math.PI / 2, 0, rnd(i * 4.1) * 6.28); q.setFromEuler(e); m.compose(V(area.x0 + rnd(i * 5 + seed) * (area.x1 - area.x0), 0.01, area.z0 + rnd(i * 7.7 + seed) * (area.z1 - area.z0)), q, V(1, 1, 1)); tm.setMatrixAt(i, m); }
    g.add(tm); }
  return g;
};
export const hayBale = (Tx: CTex, s = 1) => { const b = mesh(roundedBox(1.0 * s, 0.45 * s, 0.55 * s, 0.08, 3), std({ map: Tx.straw, roughness: 1 })); b.position.y = 0.225 * s;
  const g = new THREE.Group(); g.add(b); for (const x of [-0.25, 0.25]) { const tw = mesh(new THREE.BoxGeometry(0.02, 0.47 * s, 0.57 * s), std({ color: "#8a6a3a" })); tw.position.set(x * s, 0.225 * s, 0); g.add(tw); } return g; };
/** a popcorn box (red-white stripes) lying on the ground */
export const popcornBox = (C: CTex) => { const g = new THREE.Group(); const t = canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#f6f0e4" : "#d8302a"; x.fillRect(i * w / 6, 0, w / 6 + 1, h); } });
  const b = mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.16, 4, 1, true), std({ map: t, side: THREE.DoubleSide })); b.rotation.y = Math.PI / 4; g.add(b);
  const pc = mesh(new THREE.SphereGeometry(0.06, 10, 8), std({ map: C.popcorn, color: "#fff2c8" })); pc.scale.set(1, 0.5, 1); pc.position.y = 0.08; g.add(pc); return g; };

// ---------------- light poles (tall wooden posts carrying the zig-zag bulb strings)
export const makeLightPole = (Tx: Tex, h = 5.4) => { const g = new THREE.Group(); const m = std({ map: Tx.wood, color: "#8a6040" });
  const p = mesh(new THREE.CylinderGeometry(0.08, 0.11, h, 10), m); p.position.y = h / 2; g.add(p);
  const cap = mesh(new THREE.SphereGeometry(0.1, 10, 8), m); cap.position.y = h; g.add(cap); return g; };
/** the zig-zag strings over the lane: crossing catenaries between the poles, bulbs every ~0.45 m */
export const makeStrings = (pairs: [THREE.Vector3, THREE.Vector3, number][]) => { const g = new THREE.Group(); const B = new Bulbs();
  for (const [a, b, s] of pairs) { g.add(wire(a, b, s)); B.sag(a, b, s, 0.42); }
  g.add(B.build(0.045, 0.5, 0.65)); return g; };

// ---------------- far trees (soft lumpy silhouettes against the afterglow)
export const makeTreeLine = (seed: number, n: number, x0: number, x1: number, z: number) => { const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const x = x0 + (i + rnd(seed + i) * 0.6) * (x1 - x0) / n; const s = 2.6 + rnd(seed + i * 3) * 2.4;
    const t = new THREE.Group(); const cols = ["#3a4a3a", "#424e3e", "#36443a"]; for (let k = 0; k < 5; k++) { const b = mesh(new THREE.IcosahedronGeometry(s * (0.45 + rnd(seed + i * 7 + k) * 0.25), 1), std({ color: cols[k % 3], roughness: 1 }), false); b.position.set((rnd(i * 11 + k) - 0.5) * s * 0.9, s * (0.9 + rnd(i * 13 + k) * 0.5), (rnd(i * 17 + k) - 0.5) * s * 0.5); t.add(b); }
    const tr = mesh(new THREE.CylinderGeometry(0.15 * s * 0.3, 0.25 * s * 0.3, s, 6), std({ color: "#3a2e24" }), false); tr.position.y = s / 2; t.add(tr); t.position.set(x, 0, z + (rnd(i * 19) - 0.5) * 4); g.add(t); }
  return g; };
