// Parachute Fail - REALISTIC WORLD (user rule 2026-11-15 16:13): real CC0 photo textures (public/tex, SOURCES.md),
// generated volumetric cloud impostors, a real hazy sky, aerial farmland composed from real ground textures, a glossy
// 3D helmet shell, a real Cordura container with a glass X-ray, real canopies, a textured rigging loft.
// The cast stays our cartoon cards. World units = metres.
import * as THREE from "three";
import { staticFile } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const rng = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return (s % 100000) / 100000; }; };

// ------------------------------------------------------------------ textures (preloaded before the first frame)
export const TEX = ["cordura", "ripstop", "nylon", "concrete", "corrugated", "woodtable", "plaster", "grass", "sparse", "leafy", "wheat", "plowed", "forest", "meadow", "soil", "steel", "chipboard", "webbing", "dirt"] as const;
type TexName = typeof TEX[number];
const IMG: Partial<Record<TexName, HTMLImageElement>> = {};
export const PHOTO: Record<string, HTMLImageElement> = {};
const PHOTOS = ["ground.jpg", "groundA.jpg", ...Array.from({ length: 10 }, (_, i) => `cloud_${String(i).padStart(2, "0")}.png`)];
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
export const preload = () => Promise.all([...TEX.map((n) => loadImg(staticFile(`tex/${n}.png`)).then((im) => { IMG[n] = im; })), ...PHOTOS.map((n) => loadImg(staticFile(`tex/photo/${n}`)).then((im) => { PHOTO[n] = im; }))]);
const photoTex = (n: string) => { const t = new THREE.Texture(PHOTO[n]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; return t; };
/** REAL PHOTO cloud cutouts (Wikimedia Commons, CC BY-SA 4.0, see README) */
export const photoCloud = (i: number) => photoTex(`cloud_${String(i % 10).padStart(2, "0")}.png`);
const tcache = new Map<string, THREE.Texture>();
/** a repeating colour texture from a real photo map, optionally tinted (multiply) and with a canvas overlay */
export const tex = (n: TexName, rx = 1, ry = 1, tint?: string, over?: (g: CanvasRenderingContext2D, w: number, h: number) => void, key = "") => {
  const k = `${n}|${tint}|${key}`; let base = tcache.get(k);
  if (!base) {
    const im = IMG[n]!, c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d")!;
    g.drawImage(im, 0, 0); if (tint) { g.globalCompositeOperation = "multiply"; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "source-over"; }
    if (over) over(g, c.width, c.height);
    base = new THREE.CanvasTexture(c); base.colorSpace = THREE.SRGBColorSpace; base.wrapS = base.wrapT = THREE.RepeatWrapping; base.anisotropy = 16; tcache.set(k, base);
  }
  const t = base.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t;
};
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.002, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const tube = (p: THREE.Object3D, pts: THREE.Vector3[], r: number, m: THREE.Material, seg = 32) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8, false), m); o.castShadow = true; p.add(o); return o; };

// ------------------------------------------------------------------ SKY: deep blue overhead -> pale hazy blue horizon, sun glare
export const SUN_DIR = V(0.55, 0.42, 0.72).normalize();
export const makeSkyDome = (r = 20000, withGround = true) => {
  // the real angled aerial photo ("French countryside", CC BY 2.0) is the far ground + horizon below the horizon line
  const gt = withGround && PHOTO["groundA.jpg"] ? photoTex("groundA.jpg") : null; if (gt) { gt.wrapS = THREE.MirroredRepeatWrapping; gt.wrapT = THREE.ClampToEdgeWrapping; }
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: SUN_DIR.clone() }, photo: { value: gt }, hasPhoto: { value: gt ? 1 : 0 } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `uniform vec3 sun; uniform sampler2D photo; uniform float hasPhoto; varying vec3 vD;
      void main(){ float y = vD.y;
        vec3 zen = vec3(0.09, 0.28, 0.66), mid = vec3(0.33, 0.56, 0.88), hor = vec3(0.86, 0.88, 0.9), below = vec3(0.70, 0.76, 0.80);
        vec3 c = y > 0.0 ? mix(mix(hor, mid, smoothstep(0.0, 0.22, y)), zen, smoothstep(0.18, 0.85, y)) : mix(hor, below, smoothstep(0.0, -0.2, y));
        if (hasPhoto > 0.5 && y < 0.03) {
          float el = asin(clamp(y, -1.0, 1.0)), az = atan(vD.x, vD.z);
          float u = az / 1.15;                              // the photo spans ~66 deg of azimuth (mirrored around)
          float v = (0.03 - el) / 1.08; v = v > 1.0 ? 2.0 - v : v;   // horizon at the top row, ~60 deg down at the bottom row
          vec3 p = texture2D(photo, vec2(u, 1.0 - clamp(v, 0.0, 1.0))).rgb;
          c = mix(p, c, smoothstep(-0.03, 0.03, y));
        }
        float s = max(dot(vD, sun), 0.0);
        c += vec3(1.0, 0.86, 0.66) * (pow(s, 600.0) * 3.0 + pow(s, 40.0) * 0.35 + pow(s, 6.0) * 0.12);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
};

// ------------------------------------------------------------------ AERIAL FARMLAND from real ground textures
/** 4096 px canvas over 9 km: irregular fields (crop rows, real grass / wheat / plowed soil grain), hedgerows with
 *  tree clumps, forest patches, a winding river with glints, thin roads, farm buildings. */
export const farmland = () => {
  const N = 4096, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!, r = rng(7);
  const pat = (n: TexName, scale: number, tint?: string) => { const im = IMG[n]!, cc = document.createElement("canvas"); const s = Math.max(8, Math.round(im.width * scale)); cc.width = cc.height = s; const gg = cc.getContext("2d")!; gg.drawImage(im, 0, 0, s, s); if (tint) { gg.globalCompositeOperation = "multiply"; gg.fillStyle = tint; gg.fillRect(0, 0, s, s); } return g.createPattern(cc, "repeat")!; };
  const kinds = [
    { p: pat("grass", 0.16), base: "#4f8a32" }, { p: pat("grass", 0.16, "#d8f090"), base: "#6aa23c" }, { p: pat("grass", 0.14, "#a8d070"), base: "#5c9636" },
    { p: pat("wheat", 0.18, "#ffe7a8"), base: "#d8b45a" }, { p: pat("wheat", 0.18, "#ffd890"), base: "#c99e48" }, { p: pat("plowed", 0.2), base: "#7a5e40" },
    { p: pat("leafy", 0.2, "#c8e090"), base: "#7c9a40" }, { p: pat("meadow", 0.2, "#d0e890"), base: "#78963c" }, { p: pat("wheat", 0.16, "#f0e0a0"), base: "#bfa452" },
  ];
  g.fillStyle = "#64883a"; g.fillRect(0, 0, N, N);
  // fields: rotated blocks of irregular quads
  for (let b = 0; b < 30; b++) {
    const cx = r() * N, cy = r() * N, rot = (r() - 0.5) * 1.2, nI = 4 + Math.floor(r() * 4), nJ = 3 + Math.floor(r() * 4);
    g.save(); g.translate(cx, cy); g.rotate(rot);
    const xs = [0], ys = [0]; for (let i = 0; i < nI; i++) xs.push(xs[i] + 50 + r() * 110); for (let j = 0; j < nJ; j++) ys.push(ys[j] + 45 + r() * 120);
    const ox = -xs[nI] / 2, oy = -ys[nJ] / 2;
    for (let i = 0; i < nI; i++) for (let j = 0; j < nJ; j++) {
      const k = kinds[Math.floor(r() * kinds.length)], j1 = () => (r() - 0.5) * 10;
      const q = [[xs[i] + j1(), ys[j] + j1()], [xs[i + 1] + j1(), ys[j] + j1()], [xs[i + 1] + j1(), ys[j + 1] + j1()], [xs[i] + j1(), ys[j + 1] + j1()]].map(([x, y]) => [x + ox, y + oy]);
      g.beginPath(); q.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
      g.fillStyle = k.base; g.fill(); g.globalAlpha = 0.75; g.fillStyle = k.p; g.fill(); g.globalAlpha = 1;
      // crop rows / tractor lines
      if (r() < 0.7) { g.save(); g.clip(); g.globalAlpha = 0.12 + r() * 0.1; g.strokeStyle = r() < 0.5 ? "#2e3a1c" : "#f4e6b8"; g.lineWidth = 1.6; const ang = r() < 0.5 ? 0 : Math.PI / 2, step = 4 + r() * 3;
        for (let s = -300; s < 300; s += step) { g.beginPath(); if (ang) { g.moveTo(xs[i] + ox + s + 150, ys[j] + oy - 20); g.lineTo(xs[i] + ox + s + 150, ys[j + 1] + oy + 20); } else { g.moveTo(xs[i] + ox - 20, ys[j] + oy + s + 150); g.lineTo(xs[i + 1] + ox + 20, ys[j] + oy + s + 150); } g.stroke(); }
        g.restore(); g.globalAlpha = 1; }
      // large-scale light variation inside the field
      const gx = (q[0][0] + q[2][0]) / 2, gy = (q[0][1] + q[2][1]) / 2, gr = g.createRadialGradient(gx, gy, 0, gx, gy, 120); gr.addColorStop(0, r() < 0.5 ? "rgba(255,240,200,0.10)" : "rgba(30,40,20,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.beginPath(); q.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = gr; g.fill();
    }
    // hedgerows + tree clumps along the borders
    g.strokeStyle = "rgba(40,58,26,0.85)"; g.lineWidth = 3.2;
    for (let i = 0; i <= nI; i++) { g.beginPath(); g.moveTo(xs[i] + ox, oy); g.lineTo(xs[i] + ox, ys[nJ] + oy); g.stroke(); }
    for (let j = 0; j <= nJ; j++) { g.beginPath(); g.moveTo(ox, ys[j] + oy); g.lineTo(xs[nI] + ox, ys[j] + oy); g.stroke(); }
    for (let t = 0; t < 60; t++) { const ii = Math.floor(r() * (nI + 1)), y = oy + r() * ys[nJ]; g.fillStyle = r() < 0.5 ? "#33481f" : "#2a3c1a"; g.beginPath(); g.arc(xs[ii] + ox, y, 3 + r() * 4, 0, 7); g.fill(); }
    g.restore();
  }
  // forest patches (clumpy canopy)
  const fp = pat("forest", 0.12, "#5d7a3c");
  for (let f = 0; f < 22; f++) { const cx = r() * N, cy = r() * N, R = 40 + r() * 120;
    for (let k = 0; k < 140; k++) { const a = r() * 7, d = Math.sqrt(r()) * R, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8, rr = 4 + r() * 7;
      g.fillStyle = k % 3 ? "#2c4120" : "#3a5228"; g.beginPath(); g.arc(x + 1.5, y + 1.5, rr, 0, 7); g.fill(); g.globalAlpha = 0.6; g.fillStyle = fp; g.beginPath(); g.arc(x, y, rr * 0.9, 0, 7); g.fill(); g.globalAlpha = 1; } }
  // roads
  g.lineCap = "round"; g.strokeStyle = "#a8a49a"; g.lineWidth = 3;
  for (let k = 0; k < 6; k++) { g.beginPath(); let x = r() * N, y = 0; g.moveTo(x, y); while (y < N) { x += (r() - 0.5) * 60; y += 120; g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 5; k++) { g.beginPath(); let y = r() * N, x = 0; g.moveTo(x, y); while (x < N) { y += (r() - 0.5) * 60; x += 120; g.lineTo(x, y); } g.stroke(); }
  // river: dark water, green banks, sun glints
  const riv: [number, number][] = []; for (let i = 0; i <= 90; i++) { const y = (i / 90) * (N + 200) - 100; riv.push([N * 0.62 + Math.sin(i * 0.31) * 220 + Math.sin(i * 0.093) * 380, y]); }
  const path = () => { g.beginPath(); riv.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  g.lineJoin = "round"; g.strokeStyle = "#3d5a2a"; g.lineWidth = 34; path(); g.stroke(); g.strokeStyle = "#4b6670"; g.lineWidth = 20; path(); g.stroke(); g.strokeStyle = "#6c8c98"; g.lineWidth = 9; path(); g.stroke();
  for (let i = 0; i < 40; i++) { const [x, y] = riv[Math.floor(r() * riv.length)]; g.fillStyle = "rgba(255,250,230,0.55)"; g.fillRect(x - 3 + r() * 6, y, 5, 2); }
  // small towns: a street grid, roofs, trees
  for (let k = 0; k < 4; k++) { const cx = 600 + r() * (N - 1200), cy = 600 + r() * (N - 1200), a = r() * 0.6; g.save(); g.translate(cx, cy); g.rotate(a);
    g.fillStyle = "#b8b0a0"; g.fillRect(-120, -100, 240, 200);
    g.strokeStyle = "#9a958c"; g.lineWidth = 3; for (let x = -120; x <= 120; x += 30) { g.beginPath(); g.moveTo(x, -100); g.lineTo(x, 100); g.stroke(); } for (let y = -100; y <= 100; y += 25) { g.beginPath(); g.moveTo(-120, y); g.lineTo(120, y); g.stroke(); }
    for (let i = 0; i < 260; i++) { const x = -116 + r() * 232, y = -96 + r() * 192; g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x + 1.5, y + 1.5, 6, 5); g.fillStyle = ["#a8483a", "#d8d2c6", "#6e7278", "#c06a48", "#e8e2d8"][Math.floor(r() * 5)]; g.fillRect(x, y, 6, 5); }
    for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.5 ? "#355a24" : "#40682a"; g.beginPath(); g.arc(-120 + r() * 240, -100 + r() * 200, 2.5 + r() * 2.5, 0, 7); g.fill(); }
    g.restore(); }
  // farm buildings + yards
  for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, a = r() * 3;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(-4, -2, 12, 8); g.fillStyle = r() < 0.4 ? "#9a4a3a" : r() < 0.7 ? "#d8d4cc" : "#7a7f86"; g.fillRect(-5, -4, 11, 7); g.fillStyle = "#bfb6a2"; g.fillRect(-12, 4, 9, 6); g.restore();
    for (let k = 0; k < 4; k++) { g.fillStyle = "#2f4521"; g.beginPath(); g.arc(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, 4 + r() * 3, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};

// ------------------------------------------------------------------ VOLUMETRIC CLOUD impostors (generated, lit from the sun)
const hash = (x: number, y: number, s: number) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const vnoise = (x: number, y: number, s: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi, s) * (1 - u) + hash(xi + 1, yi, s) * u) * (1 - v) + (hash(xi, yi + 1, s) * (1 - u) + hash(xi + 1, yi + 1, s) * u) * v; };
const fbm = (x: number, y: number, s: number) => { let a = 0.5, f = 1, t = 0; for (let o = 0; o < 5; o++) { t += a * vnoise(x * f, y * f, s + o * 13); a *= 0.5; f *= 2.03; } return t; };
const ccache = new Map<string, THREE.Texture>();
/** cumulus: flat-ish base, billowing domes, wispy edges, sun-lit tops, blue-grey bellies */
export const cloudTex = (seed: number, wispy = false) => {
  const key = seed + (wispy ? "w" : ""); const hit = ccache.get(key); if (hit) return hit;
  const W = 384, H = 256, r = rng(seed * 11 + 5), dens = new Float32Array(W * H);
  const puffs = Array.from({ length: wispy ? 7 : 11 }, () => { const x = 0.18 + r() * 0.64, rad = 0.1 + r() * 0.16; return { x, y: 0.72 - rad * (0.6 + r() * 0.9), r: rad }; });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i / W, y = j / H * (H / W); let d = 0;
    for (const p of puffs) { const dx = (x - p.x) / p.r, dy = (y - p.y * (H / W)) / (p.r * 0.85); d = Math.max(d, 1 - (dx * dx + dy * dy)); }
    if (!wispy) d *= ss((0.72 * (H / W) - y) / 0.04 + 0.5);   // flat base
    const n = fbm(x * 9, y * 9, seed);
    dens[j * W + i] = cl(d * (wispy ? 1.0 : 1.35) + (n - 0.55) * (wispy ? 1.1 : 0.8));
  }
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!, img = g.createImageData(W, H);
  const lx = -0.35, ly = -0.95;   // towards the sun (up, slightly left) in pixels
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const d = dens[j * W + i]; const o = (j * W + i) * 4; if (d <= 0.001) { img.data[o + 3] = 0; continue; }
    let od = 0; for (let k = 1; k <= 7; k++) { const x = Math.round(i + lx * k * 4), y = Math.round(j + ly * k * 4); if (x < 0 || y < 0 || x >= W || y >= H) break; od += dens[y * W + x]; }
    const T = Math.exp(-od * 0.55), bot = cl((j / H - 0.35) / 0.5);
    const lit = [255, 247, 228], sh = [168 - 20 * bot, 176 - 18 * bot, 198 - 10 * bot];
    const k = 0.25 + 0.75 * T;
    img.data[o] = sh[0] + (lit[0] - sh[0]) * k; img.data[o + 1] = sh[1] + (lit[1] - sh[1]) * k; img.data[o + 2] = sh[2] + (lit[2] - sh[2]) * k;
    img.data[o + 3] = 255 * cl(ss(d / (wispy ? 0.6 : 0.32)) * (wispy ? 0.75 : 1));
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; ccache.set(key, t); return t;
};

export type Sky = { g: THREE.Group; clouds: THREE.Sprite[]; wisps: THREE.Sprite[]; ground: THREE.Mesh };
/** sky + ground + clouds (column he falls through, y 150..1450, >= 24 m from the fall line) + near wisps */
export const makeSky = (): Sky => {
  const g = new THREE.Group(); g.add(makeSkyDome());
  const gt = photoTex("ground.jpg"); gt.wrapS = gt.wrapT = THREE.MirroredRepeatWrapping; gt.repeat.set(14, 14); gt.offset.set(-6.5, -6.5); gt.generateMipmaps = true; gt.minFilter = THREE.LinearMipmapLinearFilter;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(81000, 54000), new THREE.MeshBasicMaterial({ map: gt, fog: true })); ground.rotation.x = -Math.PI / 2; ground.visible = false; g.add(ground);
  const R = rng(91), clouds: THREE.Sprite[] = [];
  for (let i = 0; i < 90; i++) {
    const a = R() * Math.PI * 2, d = 70 + R() * 260, y = 250 + R() * 1250, s = 60 + R() * 110;
    const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: photoCloud(i), transparent: true, depthWrite: false, fog: true }));
    c.position.set(Math.cos(a) * d, y, Math.sin(a) * d); c.scale.set(s, s * 1.1, 1); c.userData.base = c.position.clone(); g.add(c); clouds.push(c);
  }
  // a far cumulus deck between him and the ground
  for (let i = 0; i < 34; i++) { const a = R() * Math.PI * 2, d = 2600 + R() * 4000, s = 260 + R() * 340; const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: photoCloud(i + 3), transparent: true, depthWrite: false, fog: true })); c.position.set(Math.cos(a) * d, 180 + R() * 260, Math.sin(a) * d); c.scale.set(s, s * 0.667, 1); g.add(c); }
  // near wisps that whip up past the camera (see-through, soft)
  const wisps: THREE.Sprite[] = [];
  for (let i = 0; i < 14; i++) { const w = new THREE.Sprite(new THREE.SpriteMaterial({ map: photoCloud(i + 5), transparent: true, depthWrite: false, opacity: 0.55, fog: false })); g.add(w); wisps.push(w); }
  return { g, clouds, wisps, ground };
};

// ------------------------------------------------------------------ HELMET (3D glossy shell over the card's head)
/** open-face skydiving helmet in card-local units (child of the card mesh). Centre = head centre, radii = head blob.
 *  open = the face opening faces +z (the camera) for front views; back views rotate it 180 deg (shell faces us). */
export const makeHelmet = (env: THREE.Texture, ra: number, rb: number) => {
  const g = new THREE.Group();
  const shellM = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, color: "#2a2d34", roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.55 });
  const geo = new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.74);
  // cut the face opening (front, between brow and chin) out of the index buffer
  const pos = geo.attributes.position as THREE.BufferAttribute, idx = geo.index!, keep: number[] = [];
  const inOpen = (i: number) => { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); return z > 0.25 && y < 0.42 && Math.abs(x) < 0.82; };
  for (let k = 0; k < idx.count; k += 3) { const a = idx.getX(k), b = idx.getX(k + 1), c = idx.getX(k + 2); if (inOpen(a) && inOpen(b) && inOpen(c)) continue; if ((inOpen(a) ? 1 : 0) + (inOpen(b) ? 1 : 0) + (inOpen(c) ? 1 : 0) >= 2) continue; keep.push(a, b, c); }
  geo.setIndex(keep); geo.computeVertexNormals();
  const shell = new THREE.Mesh(geo, shellM); shell.scale.set(ra * 1.1, rb * 1.12, ra * 0.62); g.add(shell);
  // rubber edge round the opening + the bottom edge
  const edgeM = std({ color: "#121316", roughness: 0.9 });
  const opening: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI * 0.95 + (i / 40) * Math.PI * 1.9; const x = Math.sin(a) * 0.8, y = 0.42 - (1 - Math.cos(a * 0.5)) * 0.0; opening.push(V(x, Math.min(0.42, y - 0.75 * Math.max(0, Math.abs(Math.sin(a)) - 0.55)), Math.sqrt(Math.max(0, 1 - x * x - 0.18)) * 0.98)); }
  void opening;
  // vents + a centre ridge (real shell details)
  const ventM = std({ color: "#0d0e10", roughness: 0.6 });
  for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.18, 4, 10), ventM); v.position.set(s * 0.33 * ra, rb * 1.02, 0.25 * ra); v.rotation.set(0.9, 0, s * 0.3); g.add(v); }
  const ridge = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 40, Math.PI * 0.9), shellM); ridge.rotation.y = Math.PI / 2; ridge.rotation.z = Math.PI * 0.05; ridge.scale.set(ra * 1.11, rb * 1.13, ra * 0.63); g.add(ridge);
  // a grey edge band round the BACK of the shell's bottom edge (reads from behind; hidden in front views)
  { const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48, Math.PI * 0.9), std({ color: "#8a8f98", roughness: 0.4, metalness: 0.6 })); band.rotation.set(Math.PI / 2, 0, Math.PI * 1.05); const rr = Math.sin(Math.PI * 0.74);
    band.position.y = Math.cos(Math.PI * 0.74) * rb * 1.12 + 0.012; band.scale.set(ra * 1.1 * rr, ra * 0.62 * rr, 1); g.add(band); }
  // chin strap (from the ear pieces down under the chin)
  for (const s of [-1, 1]) tube(g, [V(s * 0.78 * ra, -0.35 * rb, 0.35 * ra), V(s * 0.55 * ra, -0.75 * rb, 0.5 * ra), V(s * 0.12 * ra, -0.98 * rb, 0.55 * ra)], 0.02 * ra, edgeM, 12);
  return g;
};


/** folded canopy fabric: n flaked layers of matte ripstop (alternating colours) with the rolled fold on alternate ends,
 *  a seam line on each layer. Origin = centre bottom. */
export const foldStack = (w: number, d: number, n: number, colA: string, colB: string, th = 0.022) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const m = std({ map: tex("ripstop", 4, 2, i % 2 ? colB : colA, (gg, ww, hh) => { gg.fillStyle = "rgba(60,40,30,0.35)"; gg.fillRect(0, hh * 0.5 - 1, ww, 2); }, "fold"), roughness: 0.92 });
    const s = rbox(g, w * (1 - 0.015 * (i % 3)), th, d, th * 0.45, m, (i % 2 ? 1 : -1) * 0.006, th * 0.5 + i * th * 0.92, 0);
    s.rotation.y = (i % 2 ? 1 : -1) * 0.012;
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(th * 0.62, th * 0.62, d * 0.98, 12), m); roll.rotation.x = Math.PI / 2; roll.position.set((i % 2 ? 1 : -1) * (w / 2 - th * 0.2), th * 0.95 + i * th * 0.92, 0); g.add(roll);
  }
  return g;
};

// ------------------------------------------------------------------ THE RIG: real container + X-ray
const corduraTex = (rx: number, ry: number) => tex("cordura", rx, ry, "#3a3b40", (g, w, h) => { g.strokeStyle = "rgba(160,160,170,0.55)"; g.setLineDash([5, 4]); g.lineWidth = 1.5; g.strokeRect(6, 6, w - 12, h - 12); }, "stitch");
export const RES_A = "#f2701c", RES_B = "#fbf8f2", MAIN_A = "#f27a1e", MAIN_B = "#f6f1e6";
export type RigX = { g: THREE.Group; setX: (k: number) => void; glow: (part: "main" | "res" | "aad" | "blade", k: number, t: number) => void; setAAD: (ft: number, flash: number) => void; parts: Record<string, THREE.Object3D> };
/** origin = centre of the pack's back face (against his back), +z away from his back, +y up. ~0.36 x 0.5 x 0.17 m. */
export const makeRig = (env: THREE.Texture): RigX => {
  const g = new THREE.Group(), shell = new THREE.Group(); g.add(shell);
  const cord = std({ map: corduraTex(2, 2), roughness: 0.85 }), bind = std({ map: tex("webbing", 3, 0.5, "#4a4c52"), roughness: 0.8 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#d9dde2", metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.3 });
  const shellMats: THREE.MeshStandardMaterial[] = [cord, bind];
  const W = 0.36, D = 0.17;
  rbox(shell, W, 0.29, D, 0.045, cord, 0, -0.1, D / 2);            // main tray
  rbox(shell, W * 0.97, 0.2, D * 0.94, 0.045, cord, 0, 0.15, D / 2);   // reserve tray
  rbox(shell, W + 0.008, 0.02, D + 0.008, 0.008, bind, 0, 0.045, D / 2);   // binding tape between the trays
  const flap = new THREE.Group(); flap.position.set(0, 0.25, D * 0.5); g.add(flap); rbox(flap, W * 0.92, 0.03, D * 0.55, 0.012, std({ map: corduraTex(2, 1), roughness: 0.85 }), 0, 0.012, D * 0.27);   // reserve top flap (hinge at its back edge)
  for (const s of [-1, 1]) rbox(shell, 0.065, 0.46, 0.035, 0.015, bind, s * 0.135, 0.0, -0.01);   // padded shoulder straps
  const grom = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.004, 8, 18), chrome); grom.position.set(0, 0.2, D + 0.002); shell.add(grom);
  const pinM = chrome; const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 8), pinM); pin.rotation.z = Math.PI / 2; pin.position.set(0.015, 0.2, D + 0.006); shell.add(pin);
  // X-ray glass: cool fresnel edge, nearly clear body
  const glassM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.5); gl_FragColor = vec4(mix(vec3(0.7,0.86,1.0), vec3(0.88,0.96,1.0), f), k * (0.02 + 0.6 * f * f)); }" });
  const glass = new THREE.Group(); g.add(glass);
  for (const [w, h, y, d] of [[W, 0.29, -0.1, D], [W * 0.97, 0.2, 0.15, D * 0.94]]) { const m = new THREE.Mesh(new RoundedBoxGeometry(w + 0.004, h + 0.004, d + 0.004, 3, 0.045), glassM); m.position.set(0, y, D / 2); m.renderOrder = 4; glass.add(m); }
  // ---- contents (real parts)
  const parts: Record<string, THREE.Object3D> = {};
  const mainG = new THREE.Group(); mainG.position.set(0, -0.1, D / 2); g.add(mainG); parts.main = mainG;
  { const st = foldStack(W * 0.8, D * 0.7, 6, MAIN_A, MAIN_B, 0.034); st.position.y = -0.11; mainG.add(st); }
  const resG = new THREE.Group(); resG.position.set(0, 0.13, D / 2); g.add(resG); parts.res = resG;
  const bagM = std({ map: tex("nylon", 2, 1, "#e8e4dc"), roughness: 0.8, transparent: true, opacity: 0.35, depthWrite: false });
  rbox(resG, W * 0.84, 0.12, D * 0.72, 0.035, bagM, 0, -0.01, -0.01);
  { const st = foldStack(W * 0.74, D * 0.58, 4, RES_A, RES_B, 0.022); st.position.set(0, -0.055, 0.012); resG.add(st); }
  { const lg = new THREE.BufferGeometry(), lp: number[] = []; for (let l = 0; l < 10; l++) { const x = -0.12 + l * 0.026; lp.push(x, 0.03, 0.05, x * 0.4, -0.07, 0.06); } lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3)); resG.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#efe8da" }))); }
  // pilot chute: fabric dome + mesh skirt, a compressed steel spring under it
  const pcG = new THREE.Group(); pcG.position.set(0, 0.16, D * 0.55); g.add(pcG); parts.pc = pcG;
  const coil: THREE.Vector3[] = []; for (let i = 0; i <= 200; i++) { const t = i / 200, a = t * Math.PI * 2 * 6; coil.push(V(Math.cos(a) * 0.038 * (1 - 0.3 * t), Math.sin(a) * 0.038 * (1 - 0.3 * t), t * 0.03)); }
  const spring = tube(pcG, coil, 0.0022, chrome, 300); parts.spring = spring;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ map: tex("ripstop", 2, 1, "#f0ece4"), roughness: 0.7, side: THREE.DoubleSide })); dome.rotation.x = Math.PI / 2; dome.position.z = 0.032; dome.scale.z = 0.5; pcG.add(dome);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 0.02, 24, 1, true), std({ color: "#e8e6e0", transparent: true, opacity: 0.5, side: THREE.DoubleSide })); mesh.rotation.x = Math.PI / 2; mesh.position.z = 0.02; pcG.add(mesh);
  // closing loop: thin white cord up through the grommet, held by the pin
  const cordM = std({ color: "#f4f2ec", roughness: 0.6, emissive: new THREE.Color("#ffb347"), emissiveIntensity: 0 });
  const loop = tube(g, [V(0, 0.12, D * 0.5), V(0.004, 0.2, D * 0.7), V(0, 0.24, D * 0.85), V(0.006, 0.25, D + 0.004)], 0.003, cordM, 20); parts.loop = loop;
  const loopTop = new THREE.Group(); loopTop.position.set(0.006, 0.25, D + 0.004); g.add(loopTop); tube(loopTop, [V(0, 0, 0), V(0.008, 0.007, 0.004), V(0.02, 0.006, 0.006), V(0.028, -0.002, 0.002)], 0.003, cordM, 12); parts.loopTop = loopTop;
  // AAD: black unit with an LCD, cable to a tiny steel cutter on the loop
  const aad = new THREE.Group(); aad.position.set(0.11, 0.0, D * 0.82); g.add(aad); parts.aad = aad;
  rbox(aad, 0.07, 0.042, 0.018, 0.006, std({ color: "#16171b", roughness: 0.45 }), 0, 0, 0);
  const lcdM = new THREE.MeshBasicMaterial({ map: lcdTex(3000), toneMapped: false }); const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.026), lcdM); lcd.position.z = 0.0095; aad.add(lcd);
  tube(g, [V(0.11, 0.02, D * 0.82), V(0.1, 0.12, D * 0.9), V(0.06, 0.22, D * 0.95), V(0.035, 0.252, D + 0.004)], 0.0022, std({ color: "#1a1a1a" }), 20);
  const cutter = new THREE.Group(); cutter.position.set(0.012, 0.252, D + 0.008); g.add(cutter); parts.cutter = cutter;
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.04, 14), chrome); c.rotation.z = Math.PI / 2; c.position.x = 0.018; cutter.add(c); }
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.0015, 0.014, 0.008), new THREE.MeshStandardMaterial({ color: "#e8ecf0", metalness: 1, roughness: 0.12, envMap: env, emissive: new THREE.Color("#ffb347"), emissiveIntensity: 0 })); blade.position.set(-0.004, 0.006, 0); cutter.add(blade); parts.blade = blade;
  // glows + sparkles (warm gold)
  const gl = glowSprite(), sp = sparkleSprites(10); g.add(gl); sp.forEach((s) => g.add(s));
  const inner = [mainG, resG, pcG, loop, loopTop, aad, cutter]; parts.flap = flap;
  const setX = (k: number) => {
    for (const m of shellMats) { m.transparent = k > 0.001; m.opacity = 1 - k; m.depthWrite = k < 0.5; } shell.visible = k < 0.999; grom.visible = pin.visible = true;
    glassM.uniforms.k.value = k; glass.visible = k > 0.01; flap.visible = k < 0.5;
    for (const o of inner) o.visible = k > 0.02;
  };
  const glow = (part: "main" | "res" | "aad" | "blade", k: number, t: number) => {
    const at = part === "main" ? V(0, -0.1, D / 2) : part === "res" ? V(0, 0.13, D / 2) : part === "aad" ? V(0.11, 0, D * 0.85) : V(0.012, 0.252, D + 0.012);
    const size = part === "main" ? 0.5 : part === "res" ? 0.42 : part === "aad" ? 0.2 : 0.12;
    gl.position.copy(at); gl.scale.setScalar(size * (1 + 0.04 * Math.sin(t * 6))); (gl.material as THREE.SpriteMaterial).opacity = 0.75 * k; gl.visible = k > 0.01;
    sp.forEach((s, i) => { const a = i * 2.4 + t * 0.7, rr = size * (0.25 + 0.2 * ((i * 37) % 10) / 10), tw = Math.max(0, Math.sin(t * 5 + i * 1.7));
      s.position.copy(at).add(V(Math.cos(a) * rr * 0.8, Math.sin(a * 1.3) * rr * 0.5, 0.06)); s.scale.setScalar(size * 0.09 * (0.4 + tw)); (s.material as THREE.SpriteMaterial).opacity = k * tw; s.visible = k > 0.01; });
    cordM.emissiveIntensity = part === "blade" ? 0.6 * k : 0; (blade.material as THREE.MeshStandardMaterial).emissiveIntensity = part === "blade" ? 1.5 * k : 0;
  };
  const setAAD = (ft: number, flash: number) => { lcdM.map = lcdTex(Math.round(ft / 10) * 10); lcdM.color.setScalar(1 + 0.5 * flash); };
  setX(0);
  return { g, setX, glow, setAAD, parts };
};
const lcdCache = new Map<number, THREE.Texture>();
export const lcdTex = (ft: number) => { let t = lcdCache.get(ft); if (t) return t; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#b8d8a8"); gr.addColorStop(1, "#8fbf84"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#13261a"; g.font = "700 84px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(Math.max(0, ft)), 128, 68);
  g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, 256, 22);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; lcdCache.set(ft, t); return t; };
let glowT: THREE.Texture | null = null, sparkT: THREE.Texture | null = null;
const glowSprite = () => { if (!glowT) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,232,170,0.9)"); gr.addColorStop(0.35, "rgba(255,176,70,0.45)"); gr.addColorStop(1, "rgba(255,140,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); glowT = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.renderOrder = 6; s.visible = false; return s; };
const sparkleSprites = (n: number) => { if (!sparkT) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.2, "rgba(255,220,140,0.7)"); gr.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(255,245,210,0.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke(); sparkT = new THREE.CanvasTexture(c); }
  return Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkT!, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.renderOrder = 7; s.visible = false; return s; }); };

// ------------------------------------------------------------------ HARNESS front (3D, child of the card: card-local units)
/** webbing main lift webs, chest strap, chrome adapters, RED cutaway pillow (his right = screen left), brushed-steel
 *  D-ring (his left). geo = the card rig (design units); toL(x, y) maps design -> card-local. */
export const makeHarness = (env: THREE.Texture, toL: (x: number, y: number) => THREE.Vector3, geo: { chin: number; torsoBot: number; tcx: number; Ta: number; HH: number }) => {
  const g = new THREE.Group(), z = 0.0;
  const web = std({ map: tex("webbing", 1, 6, "#3a3b3f"), roughness: 0.85 }), chrome = new THREE.MeshStandardMaterial({ color: "#dfe3e8", metalness: 1, roughness: 0.2, envMap: env, envMapIntensity: 1.3 });
  const strap = (a: THREE.Vector3, b: THREE.Vector3, w: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, 0.012), web); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = a.distanceTo(b); m.rotation.z = Math.atan2(b.x - a.x, -(b.y - a.y)) * -1; m.position.z = z; g.add(m); return m; };
  const { chin, torsoBot, tcx, Ta, HH } = geo, w = 0.045;
  const L1 = toL(tcx - 0.5 * Ta, chin + 0.02 * HH), L2 = toL(tcx - 0.36 * Ta, torsoBot), R1 = toL(tcx + 0.5 * Ta, chin + 0.02 * HH), R2 = toL(tcx + 0.36 * Ta, torsoBot);
  strap(L1, L2, w); strap(R1, R2, w);
  const yC = chin + 0.42 * HH; strap(toL(tcx - 0.52 * Ta, yC), toL(tcx + 0.52 * Ta, yC), w * 0.8).rotation.z = Math.PI / 2;
  const cs = toL(tcx, yC); { const b = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.04, 0.012, 2, 0.006), chrome); b.position.set(cs.x, cs.y, z + 0.008); g.add(b); }
  for (const s of [-1, 1]) { const p = toL(tcx + s * 0.48 * Ta, chin + 0.12 * HH); const r = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 20), chrome); r.position.set(p.x, p.y, z + 0.01); g.add(r); }
  for (const s of [-1, 1]) strap(toL(tcx + s * 0.36 * Ta, torsoBot - 0.02 * HH), toL(tcx + s * 0.92 * Ta, torsoBot + 0.1 * HH), w * 0.9);
  // RED cutaway pillow: soft padded red fabric with stitching (his right chest = screen left)
  const pillow = new THREE.Group(); g.add(pillow);
  const redM = std({ map: tex("cordura", 1, 1, "#c2241c", (gg, ww, hh) => { gg.strokeStyle = "rgba(255,200,190,0.6)"; gg.setLineDash([6, 5]); gg.lineWidth = 3; gg.strokeRect(24, 24, ww - 48, hh - 48); }, "pillow"), roughness: 0.75 });
  { const m = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.05, 0.03, 4, 0.014), redM); pillow.add(m); }
  const pp = toL(tcx - 0.45 * Ta, chin + 0.27 * HH); pillow.position.set(pp.x, pp.y, z + 0.02); pillow.userData.home = pillow.position.clone();
  // brushed-steel D-ring (his left = screen right)
  const dring = new THREE.Group(); g.add(dring);
  { const m = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0065, 10, 28, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: "#cfd3d8", metalness: 1, roughness: 0.35, map: tex("steel", 1, 1), envMap: env, envMapIntensity: 1.2 })); m.rotation.z = -Math.PI * 0.15 + Math.PI; dring.add(m);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.05, 10), chrome); bar.position.x = 0.0; bar.rotation.z = 0; bar.position.y = 0; bar.position.x = -0.012; dring.add(bar); }
  const dp = toL(tcx + 0.45 * Ta, chin + 0.27 * HH); dring.position.set(dp.x, dp.y, z + 0.02); dring.userData.home = dring.position.clone();
  // pull cables: the red pillow's two yellow cutaway cables and the D-ring's steel reserve cable run back into their housings
  const cabR = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0)]), new THREE.LineBasicMaterial({ color: "#e8c040" }));
  const cabS = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0)]), new THREE.LineBasicMaterial({ color: "#d8dce2" }));
  g.add(cabR, cabS); cabR.visible = cabS.visible = false;
  /** pull the handles out: offsets in card-local units (x screen right, y up, z toward the camera) */
  const setPulls = (red: THREE.Vector3, silver: THREE.Vector3) => {
    const ph = pillow.userData.home as THREE.Vector3, dh = dring.userData.home as THREE.Vector3;
    pillow.position.copy(ph).add(red); dring.position.copy(dh).add(silver); glowR.position.copy(pillow.position); glowS.position.copy(dring.position);
    cabR.geometry.setFromPoints([ph.clone().add(V(0.01, -0.015, -0.005)), pillow.position]); cabR.visible = red.length() > 0.005;
    cabS.geometry.setFromPoints([dh.clone().add(V(-0.01, -0.015, -0.005)), dring.position]); cabS.visible = silver.length() > 0.005;
  };
  const glowR = glowSprite(), glowS = glowSprite(); glowR.position.copy(pillow.position); glowS.position.copy(dring.position); glowR.scale.setScalar(0.22); glowS.scale.setScalar(0.22); g.add(glowR, glowS);
  return { g, pillow, dring, glowR, glowS, setPulls };
};

// ------------------------------------------------------------------ CANOPIES
/** square reserve: ONE continuous ram-air wing (9 cells, ribs, open air-inlet front), lines to 4 risers, slider.
 *  Local origin = his shoulders. open(k): 0 bundle .. 0.35 lines stretched .. 1 fully inflated. */
export const makeReserve = () => {
  const g = new THREE.Group(), N = 9, span = 4.2, chord = 1.7, th = 0.36, R = 3.4;
  const geo = new THREE.BoxGeometry(1, 1, 1, N * 6, 4, 14), base = (geo.attributes.position as THREE.BufferAttribute).array.slice() as Float32Array;
  const wing = new THREE.Mesh(geo, std({ map: tex("ripstop", 9, 3, "#f6f2ea", (gg, w, h) => { const cw = w / 3; for (let i = 0; i < 3; i++) { gg.globalCompositeOperation = "multiply"; gg.fillStyle = i % 2 ? "#ffffff" : RES_A; gg.fillRect(i * cw, 0, cw, h); } gg.globalCompositeOperation = "source-over"; gg.fillStyle = "rgba(60,40,30,0.35)"; for (let i = 0; i <= 3; i++) gg.fillRect(i * cw - 2, 0, 4, h); }, "res3"), roughness: 0.68, side: THREE.DoubleSide }));
  { const m = wing.material as THREE.MeshStandardMaterial; m.emissiveMap = m.map; m.emissive = new THREE.Color("#ffffff"); m.emissiveIntensity = 0.42; }
  // UVs: u along the span so the stripes follow the cells
  const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (base[i * 3] + 0.5) * (N / 9), base[i * 3 + 2] + 0.5); uv.needsUpdate = true;
  (wing.material as THREE.MeshStandardMaterial).map!.repeat.set(3, 1);
  wing.castShadow = true; const top = new THREE.Group(); g.add(top); top.add(wing);
  const lineGeo = new THREE.BufferGeometry(), NL = 14; lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NL * 3 * 2 * 3), 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: "#d8d2c6", transparent: true, opacity: 0.9 })); g.add(lines);
  const slider = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.42), std({ map: tex("ripstop", 1, 1, "#ece6da"), side: THREE.DoubleSide })); slider.rotation.x = -Math.PI / 2; g.add(slider);
  const risers = [-1, 1].flatMap((s) => [-1, 1].map((f) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.006), std({ map: tex("webbing", 1, 3, "#2a2b2f") })); m.userData.s = s; m.userData.f = f; g.add(m); return m; }));
  const P = (sp: number, inf: number, x: number, y: number, z: number, wob: number) => {
    const s = x * 2, c = z + 0.5, arc = sp / R, a = s * arc / 2;
    const foil = Math.pow(Math.sin(Math.PI * Math.min(1, c * 0.85 + 0.08)), 0.7), cellB = 0.78 + 0.22 * Math.abs(Math.sin(N * Math.PI * (s + 1) / 2));
    const inlet = c > 0.93 && y < 0.2 ? 0.55 : 1;                       // the open air inlets at the front, lower half
    const thick = th * inf * foil * (y > 0 ? cellB : 0.55) * inlet, yy = (y > 0 ? 1 : -1) * Math.abs(y) * thick + 0.08 * foil * inf;
    const X = Math.sin(a) * (R - yy), Y = (Math.cos(a) - 1) * R * 0.9 + Math.cos(a) * yy + wob * Math.sin(s * 3);
    return V(X, Y, (c - 0.5) * chord * (0.4 + 0.6 * inf));
  };
  let H = 3.2;
  const open = (k: number, t = 0) => {
    const spread = ss((k - 0.35) / 0.65), lift = ss(k / 0.4); H = 0.5 + 2.8 * lift; top.position.y = H;
    const sp = span * (0.18 + 0.82 * spread), inf = 0.35 + 0.65 * spread, wob = (1 - spread) * 0.12 * Math.sin(t * 9);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = P(sp, inf, base[i * 3], base[i * 3 + 1], base[i * 3 + 2], wob); p.setXYZ(i, v.x, v.y, v.z); }
    p.needsUpdate = true; geo.computeVertexNormals();
    const pos = lineGeo.attributes.position as THREE.BufferAttribute; let j = 0;
    for (let l = 0; l < NL; l++) { const x = l / (NL - 1) - 0.5, s = x < 0 ? -1 : 1; for (const zz of [-0.35, 0.0, 0.35]) { const a = P(sp, inf, x, -0.5, zz, wob).add(top.position); const f = zz < 0 ? -1 : 1; pos.setXYZ(j++, a.x, a.y, a.z); pos.setXYZ(j++, s * 0.16, 0.42, f * 0.04); } }
    pos.needsUpdate = true; lines.visible = k > 0.05;
    slider.position.y = 0.45 + (H - 0.9) * (0.25 + 0.6 * (1 - spread)); slider.scale.setScalar(0.6 + 0.6 * spread); slider.visible = k > 0.2;
    risers.forEach((r) => { r.position.set(r.userData.s * 0.13, 0.22, r.userData.f * 0.03); r.rotation.z = -r.userData.s * 0.2; });
    g.visible = k > 0.001;
  };
  open(1);
  return { g, open };
};

/** TANGLED MAIN: a real line-over / streamer - teal/grey rip-stop twisted into a flapping sock, lines wrapped round it.
 *  Local origin = his shoulders, streams up +y ~6 m. */
export const makeTangled = () => {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: tex("nylon", 3, 4, "#ffffff", (gg, w, h) => { const cw = w / 2; gg.globalCompositeOperation = "multiply"; gg.fillStyle = MAIN_A; gg.fillRect(0, 0, cw, h); gg.fillStyle = MAIN_B; gg.fillRect(cw, 0, cw, h); gg.globalCompositeOperation = "source-over"; gg.fillStyle = "rgba(20,30,30,0.35)"; gg.fillRect(cw - 1, 0, 2, h); gg.fillRect(0, 0, 2, h); gg.fillStyle = "rgba(255,255,255,0.12)"; for (let y = 0; y < h; y += 32) gg.fillRect(0, y, w, 1); }, "main3"), roughness: 0.55, side: THREE.DoubleSide });
  const pts = (t: number) => Array.from({ length: 14 }, (_, i) => { const k = i / 13; return V(Math.sin(k * 5 + t * 7) * 0.32 * k + 0.15 * k, 1.2 + k * 4.4, Math.cos(k * 4 + t * 6) * 0.28 * k); });
  const body = new THREE.Mesh(new THREE.BufferGeometry(), mat); body.castShadow = true; g.add(body);
  const flaps: THREE.Mesh[] = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); g.add(m); return m; });
  const lineM = new THREE.LineBasicMaterial({ color: "#cfc8bc" }); const NLn = 16, SEG = 14; const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NLn * SEG * 2 * 3), 3));
  const lines = new THREE.LineSegments(lgeo, lineM); g.add(lines);
  const risers = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.006), std({ map: tex("webbing", 1, 3, "#2a2b2f") })); g.add(m); return m; });
  const flap = (t: number) => {
    const c = new THREE.CatmullRomCurve3(pts(t));
    const rad = (k: number) => 0.14 + 0.36 * Math.sin(k * Math.PI) * (0.85 + 0.15 * Math.sin(t * 14 + k * 9)) + 0.1 * k;
    const tg = new THREE.TubeGeometry(c, 48, 1, 14, false), p = tg.attributes.position as THREE.BufferAttribute, rings = 49, per = 15;
    for (let i = 0; i < rings; i++) { const k = i / (rings - 1), cen = c.getPoint(k); for (let j = 0; j < per; j++) { const idx = i * per + j, v = V(p.getX(idx), p.getY(idx), p.getZ(idx)).sub(cen);
      const twist = 1 + 0.28 * Math.sin(j * 1.9 + k * 16 + t * 10) + 0.12 * Math.sin(j * 4.1 - k * 30); v.multiplyScalar(rad(k) * twist); p.setXYZ(idx, cen.x + v.x, cen.y + v.y, cen.z + v.z); } }
    tg.computeVertexNormals(); body.geometry.dispose(); body.geometry = tg;
    flaps.forEach((m, i) => { const b = c.getPoint(0.45 + i * 0.14), w = 0.4, L = 1.6 + i * 0.35, seg = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let s = 0; s <= seg; s++) { const k = s / seg, x = b.x + (i - 1.5) * 0.25 + Math.sin(k * 5 + t * 16 + i * 2) * 0.35 * k, y = b.y + k * L, z = b.z + Math.cos(k * 4 + t * 13 + i) * 0.3 * k;
        pos.push(x - w / 2, y, z, x + w / 2, y + 0.05 * Math.sin(t * 20 + k * 6), z + 0.06); uv.push(0, k * 2, 1, k * 2); if (s < seg) { const a = s * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals(); m.geometry.dispose(); m.geometry = bg; });
    const lp = lgeo.attributes.position as THREE.BufferAttribute; let q = 0; const b0 = c.getPoint(0.02);
    for (let l = 0; l < NLn; l++) { const s = l < NLn / 2 ? -1 : 1; let prev = V(s * 0.15, 0.42, (l % 2 ? 1 : -1) * 0.03);
      for (let k = 1; k <= SEG; k++) { const u = k / SEG, a = u * 9 + l * 0.4, rr = 0.03 + 0.1 * u; const cur = V(s * 0.15 * (1 - u) + b0.x * u + Math.cos(a) * rr * u, 0.42 + (b0.y - 0.42) * u, b0.z * u + Math.sin(a) * rr * u + 0.015 * Math.sin(t * 20 + l));
        lp.setXYZ(q++, prev.x, prev.y, prev.z); lp.setXYZ(q++, cur.x, cur.y, cur.z); prev = cur; } }
    lp.needsUpdate = true;
    risers.forEach((rr, i) => { const s = i ? 1 : -1; rr.position.set(s * 0.12, 0.22, 0); rr.rotation.z = -s * 0.18; });
  };
  flap(0);
  return { g, flap };
};

// ------------------------------------------------------------------ RIGGING LOFT (hangar)
const calCache = new Map<number, THREE.Texture>();
const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY"];
export const calTex = (i: number) => { let t = calCache.get(i); if (t) return t; const c = document.createElement("canvas"); c.width = 320; c.height = 420; const g = c.getContext("2d")!;
  g.drawImage(IMG.nylon!, 0, 0, 320, 420); g.fillStyle = "rgba(252,250,244,0.88)"; g.fillRect(0, 0, 320, 420);
  // a printed landscape photo block (plain painted shapes) on the top half
  const gr = g.createLinearGradient(0, 0, 0, 190); gr.addColorStop(0, ["#7fa7d4", "#9ab8d8", "#86a9cf", "#a6c2dc", "#8fb3d6", "#7aa0cc", "#9cbbd8"][i]); gr.addColorStop(1, "#dfe6ea"); g.fillStyle = gr; g.fillRect(14, 14, 292, 176);
  g.fillStyle = ["#6b8a4a", "#7a9050", "#5f8048", "#86955a", "#6f8c4c", "#7c9a54", "#6a8648"][i]; g.beginPath(); g.moveTo(14, 190); g.lineTo(14, 140); g.quadraticCurveTo(110, 110 + i * 4, 200, 135); g.quadraticCurveTo(260, 150, 306, 128); g.lineTo(306, 190); g.fill();
  g.fillStyle = "#2a2a2e"; g.font = "700 30px Georgia, serif"; g.textAlign = "center"; g.fillText(MONTHS[i], 160, 226);
  g.font = "600 17px Arial"; g.fillStyle = "#555"; for (let d = 0; d < 30; d++) { const col = (d + i * 3) % 7, row = Math.floor((d + i * 3) / 7); g.fillText(String(d + 1), 36 + col * 41, 262 + row * 32); }
  g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 1; for (let r = 0; r < 6; r++) { g.beginPath(); g.moveTo(16, 244 + r * 32); g.lineTo(304, 244 + r * 32); g.stroke(); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; calCache.set(i, t); return t; };

export type Loft = { g: THREE.Group; calPages: THREE.Group[]; resPack: RigX; resFold: THREE.Group; seal: THREE.Group; lights: THREE.Light[] };
/** floor y = 0. Packing mat along x at z = 0.2 (x -3..1.6). Packing table at (4.2, 0.9, -0.6). Back wall z = -2.6
 *  (pegboard + calendar at x 5.35). Windows in the back wall at x -1..2 with daylight. Fluorescent tubes overhead. */
export const makeLoft = (env: THREE.Texture): Loft => {
  const g = new THREE.Group(), lights: THREE.Light[] = [];
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), new THREE.MeshStandardMaterial({ map: tex("woodtable", 12, 8, "#f0d0a8", (gg, w, h) => { gg.fillStyle = "rgba(60,35,15,0.55)"; for (let y = 0; y < h; y += h / 4) gg.fillRect(0, y, w, 2); gg.fillRect(w * 0.37, 0, 2, h / 4); gg.fillRect(w * 0.81, h / 4, 2, h / 4); gg.fillRect(w * 0.2, h / 2, 2, h / 4); gg.fillRect(w * 0.62, (3 * h) / 4, 2, h / 4); }, "floorPlanks"), roughness: 0.45, envMap: env, envMapIntensity: 0.35 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wallM = std({ map: tex("corrugated", 10, 2, "#fff8ea"), roughness: 0.7, metalness: 0.05, emissive: new THREE.Color("#2a2418"), envMap: env, envMapIntensity: 0.2 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), wallM); wall.position.set(0, 3.5, -2.6); wall.receiveShadow = true; g.add(wall);
  const wallR = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), wallM); wallR.rotation.y = -Math.PI / 2; wallR.position.set(7.5, 3.5, 4); g.add(wallR);
  const wallL = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), wallM); wallL.rotation.y = Math.PI / 2; wallL.position.set(-6, 3.5, 4); g.add(wallL);
  // lower wall: painted plaster dado
  const dado = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.1), std({ map: tex("woodtable", 12, 1, "#ffe6c4"), roughness: 0.6, emissive: new THREE.Color("#3a2a18") })); dado.position.set(0, 0.55, -2.59); g.add(dado);
  // windows with daylight (frames + bright glass + soft light shafts)
  const frameM = std({ color: "#5a6068", roughness: 0.5, metalness: 0.5 });
  for (const x of [-1.6, 0.6]) { const glassW = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: "#e8f2fa", toneMapped: false })); glassW.position.set(x, 2.3, -2.585); g.add(glassW);
    for (const dx of [-0.8, 0, 0.8]) rbox(g, 0.05, 1.25, 0.05, 0.01, frameM, x + dx, 2.3, -2.56); for (const dy of [-0.6, 0, 0.6]) rbox(g, 1.65, 0.05, 0.05, 0.01, frameM, x, 2.3 + dy, -2.56);
    const sl = new THREE.SpotLight("#fff0d4", 22, 14, 0.6, 0.7, 1.0); sl.position.set(x, 2.4, -2.3); sl.target.position.set(x + 0.4, 0, 0.8); g.add(sl, sl.target); lights.push(sl); }
  // fluorescent tubes
  for (const [x, z] of [[-1.5, 0.3], [2.0, 0.3], [4.6, -0.6]]) { rbox(g, 1.3, 0.06, 0.18, 0.02, std({ color: "#d8dadc", metalness: 0.6, roughness: 0.4 }), x, 3.4, z);
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 10), new THREE.MeshBasicMaterial({ color: "#f6fbff", toneMapped: false })); tb.rotation.z = Math.PI / 2; tb.position.set(x, 3.35, z); g.add(tb);
    const pl = new THREE.PointLight("#fff4e4", 7, 9, 1.2); pl.position.set(x, 3.1, z); g.add(pl); lights.push(pl); }
  // steel roof beams
  const steel = std({ map: tex("steel", 1, 4, "#8a9098"), metalness: 0.6, roughness: 0.45 });
  for (let x = -5; x <= 7; x += 3) rbox(g, 0.16, 0.32, 16, 0.02, steel, x, 3.9, 4);
  // PACKING MAT + the main flaked on it (rip-stop layers) + lines to the container
  const mat = new THREE.Mesh(new RoundedBoxGeometry(5.0, 0.015, 1.3, 2, 0.006), std({ map: tex("cordura", 10, 3, "#3b5f8a"), roughness: 0.9 })); mat.position.set(-0.7, 0.008, 0.2); mat.receiveShadow = true; g.add(mat);
  const fold = new THREE.Group(); g.add(fold);
  { const sheet = new THREE.PlaneGeometry(3.4, 0.95, 90, 14), pp = sheet.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), k = (x + 1.7) / 3.4; pp.setZ(i, 0.015 + 0.03 * Math.abs(Math.sin(x * 7 + y * 2)) * (1 - 0.6 * k) + 0.01 * Math.sin(y * 11)); }
    sheet.computeVertexNormals();
    const cm = new THREE.Mesh(sheet, std({ map: tex("ripstop", 8, 2, "#ffffff", (gg, w, h) => { const cols = [MAIN_A, MAIN_B, MAIN_A, MAIN_B, MAIN_A, MAIN_B, MAIN_A]; const cw = w / cols.length; cols.forEach((c, i) => { gg.globalCompositeOperation = "multiply"; gg.fillStyle = c; gg.fillRect(i * cw, 0, cw + 1, h); }); gg.globalCompositeOperation = "source-over"; gg.fillStyle = "rgba(60,40,20,0.3)"; for (let i = 0; i <= cols.length; i++) gg.fillRect(i * cw - 1, 0, 2, h); }, "mainSheet"), side: THREE.DoubleSide, roughness: 0.85 }));
    cm.rotation.x = -Math.PI / 2; cm.position.set(-1.55, 0.02, 0.2); cm.receiveShadow = true; fold.add(cm);
    const st = foldStack(0.7, 0.5, 6, MAIN_A, MAIN_B, 0.03); st.position.set(0.5, 0.016, 0.2); fold.add(st); }
  { const lg = new THREE.BufferGeometry(), lp: number[] = []; for (let l = 0; l < 12; l++) lp.push(0.85, 0.05 + (l % 4) * 0.008, 0.08 + l * 0.02, 1.15, 0.06, 0.17 + l * 0.005); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#d0c8ba" }))); }
  const packOnMat = makeRig(env); packOnMat.g.rotation.set(-Math.PI / 2, 0, Math.PI / 2); packOnMat.g.position.set(1.4, 0.02, 0.2); g.add(packOnMat.g);
  // packing weights (canvas shot bags) holding the fabric
  for (const x of [-2.7, -1.6]) { const b = rbox(g, 0.24, 0.09, 0.13, 0.04, std({ map: tex("cordura", 1, 1, "#7a6a50"), roughness: 1 }), x, 0.42, 0.22); b.rotation.y = 0.2; }
  // PACKING TABLE: worn wood top on a steel frame + the reserve container + folded reserve + tools
  const top = rbox(g, 2.6, 0.06, 1.0, 0.012, std({ map: tex("woodtable", 2, 1), roughness: 0.55 }), 4.2, 0.74, -0.6);
  for (const [x, z] of [[-2.2, -0.42], [2.2, -0.42], [-2.2, 0.42], [2.2, 0.42]]) rbox(g, 0.05, 0.71, 0.05, 0.008, steel, 4.2 + x, 0.355, -0.6 + z);
  
  void top;
  rbox(g, 4.5, 0.62, 0.025, 0.006, std({ map: tex("woodtable", 4, 1, "#e8c8a0"), roughness: 0.6 }), 4.2, 0.4, -0.11);   // front panel + lower shelf
  rbox(g, 4.4, 0.025, 0.85, 0.006, std({ map: tex("woodtable", 4, 1, "#d8b890") }), 4.2, 0.12, -0.6);
  const resPack = makeRig(env); resPack.g.rotation.x = -Math.PI / 2; resPack.g.position.set(4.75, 0.77, -0.35); g.add(resPack.g);
  const resFold = new THREE.Group(); resFold.position.set(4.1, 0.77, -0.38); g.add(resFold);
  { const st = foldStack(0.5, 0.32, 6, RES_A, RES_B, 0.03); resFold.add(st); }
  tube(resFold, [V(0.02, 0.2, 0), V(0.05, 0.3, 0.02), V(0.1, 0.33, 0.0), V(0.13, 0.28, -0.02)], 0.004, std({ color: "#f2ede0" }), 16);   // pull-up cord
  { const lg = new THREE.BufferGeometry(), lp: number[] = []; for (let l = 0; l < 8; l++) lp.push(0.25, 0.05 + l * 0.01, -0.08 + l * 0.02, 0.6, 0.02, 0.05); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3)); resFold.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#efe8da" }))); }
  { const cg = new THREE.Group(); g.add(cg); const sheet = new THREE.PlaneGeometry(2.1, 0.8, 60, 12), pp = sheet.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, 0.02 + 0.025 * Math.abs(Math.sin(x * 9 + y * 1.5)) + 0.012 * Math.sin(y * 14)); } sheet.computeVertexNormals();
    const cm = new THREE.Mesh(sheet, std({ map: tex("nylon", 1, 1, "#ffffff", (gg, w, h) => { const cols = ["#f27a1e", "#f6f1e6", "#2a8f8c", "#f6f1e6", "#f2c21e", "#f6f1e6", "#d22f2a"]; const cw = w / cols.length; cols.forEach((c, i) => { gg.globalCompositeOperation = "multiply"; gg.fillStyle = c; gg.fillRect(i * cw, 0, cw + 1, h); }); gg.globalCompositeOperation = "source-over"; gg.fillStyle = "rgba(60,40,20,0.3)"; for (let i = 0; i <= cols.length; i++) gg.fillRect(i * cw - 1, 0, 2, h); }, "bigCanopy"), side: THREE.DoubleSide, roughness: 0.65 }));
    cm.rotation.x = -Math.PI / 2; cm.position.set(2.95, 0.775, -0.6); cm.receiveShadow = true; cg.add(cm);
    const lg = new THREE.BufferGeometry(), lp: number[] = []; for (let l = 0; l < 16; l++) lp.push(3.95, 0.79, -0.95 + l * 0.045, 4.55, 0.79, -0.5 + (l % 4) * 0.01); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3)); cg.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#efe8da" }))); }
  // warm pendant lamps over the table
  for (const x of [2.6, 4.2, 5.8]) { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2f4a3c", roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide })); sh.position.set(x, 2.35, -0.6); g.add(sh);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.5, 6), std({ color: "#222" })); cord.position.set(x, 3.1, -0.6); g.add(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe4a8", toneMapped: false })); bulb.position.set(x, 2.3, -0.6); g.add(bulb);
    const pl = new THREE.PointLight("#ffcf8a", 6, 5, 1.3); pl.position.set(x, 2.15, -0.6); g.add(pl); lights.push(pl); }
  // seal: red thread + lead seal disc + white data card
  const seal = new THREE.Group(); seal.position.set(4.75, 0.97, -0.27); g.add(seal);
  { const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 16), new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.8, roughness: 0.35, envMap: env })); disc.rotation.x = Math.PI / 2; seal.add(disc);
    tube(seal, [V(-0.02, 0.02, 0), V(0, 0.035, 0.005), V(0.02, 0.02, 0), V(0, 0.005, 0)], 0.0015, std({ color: "#c42a2a" }), 16);
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), std({ color: "#f4efe2", side: THREE.DoubleSide })); card.position.set(0.05, -0.02, 0.002); card.rotation.z = 0.25; seal.add(card); }
  // tools on the table: pull-up cord, temporary pins, packing paddle, a steel ruler, a lamp
  tube(g, [V(4.9, 0.78, -0.85), V(5.05, 0.78, -0.8), V(5.2, 0.78, -0.88), V(5.3, 0.78, -0.78)], 0.004, std({ color: "#e8e2d2" }), 20);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 8), new THREE.MeshStandardMaterial({ color: "#d0d4d8", metalness: 1, roughness: 0.25, envMap: env })); p.rotation.z = Math.PI / 2; p.position.set(3.2 + i * 0.03, 0.777, -0.95 + i * 0.05); g.add(p); }
  rbox(g, 0.42, 0.012, 0.07, 0.004, std({ map: tex("woodtable", 1, 1, "#c8a070") }), 5.1, 0.777, -0.3);
  rbox(g, 0.5, 0.004, 0.035, 0.002, new THREE.MeshStandardMaterial({ color: "#c8ccd0", metalness: 1, roughness: 0.3, envMap: env }), 3.3, 0.774, -0.25);
  { const lamp = new THREE.Group(); lamp.position.set(3.35, 0.77, -0.85); g.add(lamp); const lm = std({ color: "#2e4a3a", roughness: 0.4, metalness: 0.4 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.025, 20), lm); b.position.y = 0.012; lamp.add(b);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 8), lm); arm.position.set(0.04, 0.23, 0); arm.rotation.z = -0.2; lamp.add(arm);
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#2e4a3a", roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide })); hd.position.set(0.14, 0.44, 0.04); hd.rotation.z = 0.7; lamp.add(hd);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe6b0", toneMapped: false })); bulb.position.set(0.17, 0.41, 0.04); lamp.add(bulb);
    const ll = new THREE.PointLight("#ffc880", 3.5, 3.5, 1.6); ll.position.set(0.2, 0.35, 0.1); lamp.add(ll); lights.push(ll); }
  { const toolM2 = new THREE.MeshStandardMaterial({ color: "#c8ccd2", metalness: 1, roughness: 0.3, envMap: env });
    const press = new THREE.Group(); press.position.set(5.35, 0.79, -0.4); press.rotation.y = 0.5; g.add(press);
    for (const s of [-1, 1]) { const h = rbox(press, 0.02, 0.012, 0.16, 0.005, std({ color: "#b8282a", roughness: 0.6 }), s * 0.016, 0, -0.07); h.rotation.y = s * 0.08; } rbox(press, 0.04, 0.02, 0.06, 0.006, toolM2, 0, 0.004, 0.04);
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 16), std({ color: "#c42a2a", roughness: 0.7 })); spool.position.set(5.6, 0.795, -0.75); g.add(spool);
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), std({ color: "#f4efe2", roughness: 0.9 })); card.rotation.x = -Math.PI / 2; card.rotation.z = 0.2; card.position.set(5.05, 0.772, -0.2); g.add(card); }
  // PEGBOARD with real tools + the paper WALL CALENDAR
  const pegT = tex("chipboard", 2, 1, "#d8c0a0", (gg, w, h) => { gg.fillStyle = "rgba(40,30,20,0.75)"; for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { gg.beginPath(); gg.arc(x, y, 2.6, 0, 7); gg.fill(); } }, "peg");
  const peg = rbox(g, 2.4, 1.3, 0.03, 0.006, std({ map: pegT, roughness: 0.9 }), 3.5, 1.95, -2.57); void peg;
  const toolM = new THREE.MeshStandardMaterial({ color: "#b8bcc2", metalness: 1, roughness: 0.3, envMap: env }), gripR = std({ color: "#b8282a", roughness: 0.6 }), gripB = std({ color: "#1f3f78", roughness: 0.6 });
  // hammer, pliers, scissors, wrench, tape rolls, a coil of cord
  { const h = new THREE.Group(); h.position.set(2.65, 2.1, -2.53); g.add(h); rbox(h, 0.04, 0.3, 0.03, 0.01, std({ map: tex("woodtable", 1, 1) }), 0, 0, 0); rbox(h, 0.14, 0.05, 0.04, 0.01, toolM, 0, 0.16, 0); }
  for (const [x, m] of [[2.95, gripR], [3.15, gripB]] as [number, THREE.Material][]) { const p = new THREE.Group(); p.position.set(x, 2.05, -2.53); g.add(p); for (const s of [-1, 1]) { const a = rbox(p, 0.022, 0.16, 0.015, 0.008, m, s * 0.018, -0.06, 0); a.rotation.z = s * 0.12; } rbox(p, 0.04, 0.07, 0.016, 0.006, toolM, 0, 0.06, 0); }
  { const s = new THREE.Group(); s.position.set(3.4, 2.15, -2.53); g.add(s); for (const k of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16), gripB); r.position.set(k * 0.025, -0.06, 0); s.add(r); const bl = rbox(s, 0.012, 0.13, 0.004, 0.003, toolM, k * 0.006, 0.04, 0); bl.rotation.z = k * 0.08; } }
  { const w = rbox(g, 0.035, 0.26, 0.012, 0.006, toolM, 3.65, 2.08, -2.53); w.rotation.z = 0.15; }
  for (const [x, y, col] of [[3.95, 2.2, "#d8c870"], [4.2, 2.2, "#c8ccd2"], [3.95, 1.75, "#3a5a8a"]] as [number, number, string][]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 10, 24), std({ color: col, roughness: 0.5 })); r.position.set(x, y, -2.52); g.add(r); }
  { const coil = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 40), std({ color: "#e8e0cc", roughness: 0.8 })); coil.position.set(2.85, 1.65, -2.52); g.add(coil); }
  for (let i = 0; i < 4; i++) { const hk = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6), toolM); hk.rotation.x = Math.PI / 2; hk.position.set(2.65 + i * 0.3, 2.28, -2.53); g.add(hk); }
  // paper calendar (pages hinge at the top)
  const calPages: THREE.Group[] = [];
  const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), toolM); nail.rotation.x = Math.PI / 2; nail.position.set(4.85, 2.16, -2.55); g.add(nail);
  for (let i = 6; i >= 0; i--) { const pg = new THREE.Group(); pg.position.set(4.85, 2.12, -2.57 + (6 - i) * 0.0015); pg.scale.setScalar(1.9);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.63), std({ map: calTex(i), roughness: 0.9 })); m.position.y = -0.315; pg.add(m);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.63), std({ color: "#ede8dc", roughness: 0.95 })); bk.rotation.y = Math.PI; bk.position.y = -0.315; pg.add(bk); g.add(pg); calPages[i] = pg; }
  // shelves of packed rigs along the back wall (left)
  const shelfM = std({ map: tex("woodtable", 2, 1, "#c09a70") });
  for (let i = 0; i < 3; i++) { rbox(g, 1.8, 0.035, 0.42, 0.008, shelfM, -4.2, 0.9 + i * 0.6, -2.35); for (let k = 0; k < 3; k++) { const p = makeRig(env); p.g.scale.setScalar(0.9); p.g.position.set(-4.75 + k * 0.52, 0.92 + i * 0.6 + 0.24, -2.5); g.add(p.g); } }
  for (const x of [-5.1, -3.3]) rbox(g, 0.04, 1.9, 0.42, 0.008, steel, x, 0.95, -2.35);
  for (let i = 0; i < 2; i++) { rbox(g, 1.6, 0.035, 0.4, 0.008, shelfM, 6.4, 1.05 + i * 0.6, -2.38); for (let k = 0; k < 3; k++) { const p = makeRig(env); p.g.scale.setScalar(0.85); p.g.position.set(5.9 + k * 0.48, 1.07 + i * 0.6 + 0.22, -2.52); g.add(p.g); } }
  for (let i = 0; i < 4; i++) { const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11 + (i % 2) * 0.03, 0.014, 8, 40), std({ color: ["#e8e0cc", "#f2c21e", "#d22f2a", "#e8e0cc"][i], roughness: 0.8 })); coil.position.set(2.4 + i * 0.32, 1.25, -2.5); g.add(coil); }
  // a hanging canopy drying from the ceiling (real loft detail, background)
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.7, 2.6, 18, 4, true), std({ map: tex("ripstop", 6, 3, "#e0b04a"), side: THREE.DoubleSide, roughness: 0.7 })); c.position.set(-4.8, 2.4, 1.5); g.add(c); }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m !== floor && m !== wall) m.castShadow = true; });
  return { g, calPages, resPack, resFold, seal, lights };
};

// ------------------------------------------------------------------ TORN, TWISTED MAIN (frame 0 target picture)
/** the failed main: a half-inflated orange/white ram-air canopy, twisted along its span, with ragged torn holes (sun
 *  shows through), fabric shreds tearing off and flying away, lines twisted together above the risers.
 *  Local origin = his shoulders; the canopy sits ~3.4 m above. flap(t) animates it. */
export const makeTornMain = () => {
  const g = new THREE.Group(), N = 7, span = 3.4, chord = 1.5, th = 0.32, R = 2.6;
  const geo = new THREE.BoxGeometry(1, 1, 1, N * 6, 3, 12), base = (geo.attributes.position as THREE.BufferAttribute).array.slice() as Float32Array;
  const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, base[i * 3] + 0.5, base[i * 3 + 2] + 0.5); uv.needsUpdate = true;
  // colour: orange / white cells over real nylon; alpha: ragged torn holes
  const col = tex("nylon", 1, 1, "#ffffff", (gg, w, h) => { const cw = w / N; for (let i = 0; i < N; i++) { gg.globalCompositeOperation = "multiply"; gg.fillStyle = i % 2 ? MAIN_B : MAIN_A; gg.fillRect(i * cw, 0, cw + 1, h); } gg.globalCompositeOperation = "source-over"; gg.fillStyle = "rgba(70,40,20,0.35)"; for (let i = 0; i <= N; i++) gg.fillRect(i * cw - 1, 0, 2, h); }, "tornCol");
  const alphaC = document.createElement("canvas"); alphaC.width = alphaC.height = 256; { const ag = alphaC.getContext("2d")!, rr = rng(33); ag.fillStyle = "#fff"; ag.fillRect(0, 0, 256, 256); ag.fillStyle = "#000";
    for (const [cx, cy, R0] of [[70, 110, 26], [170, 80, 34], [200, 170, 22], [110, 190, 18], [40, 40, 14]]) { ag.beginPath(); for (let k = 0; k <= 22; k++) { const a = (k / 22) * Math.PI * 2, rad = R0 * (0.55 + rr() * 0.75); k ? ag.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.8) : ag.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.8); } ag.fill(); } }
  const alpha = new THREE.CanvasTexture(alphaC);
  const mat = new THREE.MeshStandardMaterial({ map: col, alphaMap: alpha, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, emissiveMap: col, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.3 });
  const wing = new THREE.Mesh(geo, mat); wing.castShadow = true; const top = new THREE.Group(); g.add(top); top.add(wing); top.position.y = 3.2;
  const lineGeo = new THREE.BufferGeometry(), NL = 12, SEG = 10; lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NL * 2 * SEG * 2 * 3), 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: "#3a3430" })); g.add(lines);
  const risers = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.006), std({ map: tex("webbing", 1, 3, "#2a2b2f") })); g.add(m); return m; });
  // shreds of torn fabric flying off
  const shredM = [new THREE.MeshStandardMaterial({ map: col, side: THREE.DoubleSide, roughness: 0.6 })];
  const shreds = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Shape(), rr = rng(70 + i); s.moveTo(0, 0); s.lineTo(0.18 + rr() * 0.15, 0.05); s.lineTo(0.22 + rr() * 0.1, 0.16 + rr() * 0.08); s.lineTo(0.06, 0.2 + rr() * 0.1); s.lineTo(-0.04, 0.1); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), shredM[0]); m.userData.seed = i; g.add(m); return m; });
  const P = (x: number, y: number, z: number, t: number) => {
    const s = x * 2, c = z + 0.5, arc = span / R, a = s * arc / 2;
    const foil = Math.pow(Math.sin(Math.PI * Math.min(1, c * 0.85 + 0.08)), 0.7), cellB = 0.75 + 0.25 * Math.abs(Math.sin(N * Math.PI * (s + 1) / 2));
    const collapse = 0.55 + 0.45 * ss((s + 1) / 1.4);                                 // the left end is half deflated
    const thick = th * foil * (y > 0 ? cellB : 0.5) * collapse, yy = (y > 0 ? 1 : -1) * Math.abs(y) * thick + 0.06 * foil;
    let X = Math.sin(a) * (R - yy), Y = (Math.cos(a) - 1) * R * 0.9 + Math.cos(a) * yy, Z = (c - 0.5) * chord * (0.7 + 0.3 * collapse);
    // twist about the span axis (a line-over) + flutter
    const tw = 0.9 * s + 0.25 * Math.sin(t * 4.0 + s * 2), ct = Math.cos(tw), st = Math.sin(tw);
    const Y2 = Y * ct - Z * st, Z2 = Y * st + Z * ct;
    Y = Y2 + 0.08 * Math.sin(t * 13 + s * 6 + c * 5) * (1 - collapse * 0.5); Z = Z2;
    X += 0.05 * Math.sin(t * 11 + c * 7);
    return V(X, Y, Z);
  };
  const flap = (t: number) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = P(base[i * 3], base[i * 3 + 1], base[i * 3 + 2], t); p.setXYZ(i, v.x, v.y, v.z); }
    p.needsUpdate = true; geo.computeVertexNormals();
    top.rotation.set(0.25 + 0.06 * Math.sin(t * 3), 0.3 * Math.sin(t * 0.9), -0.35 + 0.08 * Math.sin(t * 2.3));
    top.updateMatrix();
    // lines: from the underside down to the risers, twisted round each other in the lower third
    const lp = lineGeo.attributes.position as THREE.BufferAttribute; let q = 0;
    for (let l = 0; l < NL; l++) { const x = l / (NL - 1) - 0.5, s = x < 0 ? -1 : 1;
      for (const zz of [-0.3, 0.3]) { const a = P(x, -0.5, zz, t).applyMatrix4(top.matrix), b = V(s * 0.12, 0.42, 0); let prev = b.clone();
        for (let k = 1; k <= SEG; k++) { const u = k / SEG, tw = u < 0.35 ? (0.35 - u) / 0.35 : 0, ang = u * 8 + l * 0.5, rad = 0.06 * tw;
          const cur = b.clone().lerp(a, u).add(V(Math.cos(ang) * rad - b.x * tw * 0.8, 0, Math.sin(ang) * rad)); lp.setXYZ(q++, prev.x, prev.y, prev.z); lp.setXYZ(q++, cur.x, cur.y, cur.z); prev = cur; } } }
    lp.needsUpdate = true;
    risers.forEach((rr, i) => { const s = i ? 1 : -1; rr.position.set(s * 0.1, 0.22, 0); rr.rotation.z = -s * 0.12; });
    shreds.forEach((m) => { const sd = m.userData.seed as number, ph = (t * 0.55 + sd * 0.137) % 1, rr = rng(sd + 3); const o = V(-1.4 + rr() * 2.8, 3.0 + rr() * 0.6, -0.4 + rr() * 0.8).applyMatrix4(top.matrix).sub(top.position).add(top.position);
      m.position.copy(o).add(V((rr() - 0.5) * 3 * ph, 4.5 * ph + 1.2 * ph * ph, (rr() - 0.5) * 2 * ph)); m.rotation.set(t * (2 + sd * 0.3), t * (1.5 + sd * 0.2), t * (3 - sd * 0.2)); m.scale.setScalar(0.8 + rr() * 0.8); m.visible = ph < 0.92; });
  };
  flap(0);
  return { g, flap };
};
