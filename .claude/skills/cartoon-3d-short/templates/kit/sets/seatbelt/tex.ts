// Seatbelt - photo-style surface textures, generated (multi-octave noise, aggregate, cracks, weave, brushed metal).
// Every map gets mipmaps + anisotropy so fine detail never crawls (flicker rule).
import * as THREE from "three";

export const rnd = (s: number) => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mk = (w: number, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };

/** tileable value noise (period p cells) */
const vnoise = (p: number, seed: number) => {
  const g = new Float32Array(p * p); for (let i = 0; i < p * p; i++) g[i] = rnd(i * 1.37 + seed * 91.1);
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = g[((yi % p + p) % p) * p + ((xi % p + p) % p)], b = g[((yi % p + p) % p) * p + (((xi + 1) % p + p) % p)];
    const c = g[(((yi + 1) % p + p) % p) * p + ((xi % p + p) % p)], d = g[(((yi + 1) % p + p) % p) * p + (((xi + 1) % p + p) % p)];
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
};
/** fBm field size n x n, tileable, values ~0..1 */
export const fbm = (n: number, base: number, oct: number, seed: number, gain = 0.5) => {
  const out = new Float32Array(n * n); const ns = Array.from({ length: oct }, (_, o) => vnoise(base << o, seed + o * 17));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0, a = 1, s = 0;
    for (let o = 0; o < oct; o++) { const f = (base << o) / n; v += ns[o](x * f, y * f) * a; s += a; a *= gain; }
    out[y * n + x] = v / s;
  }
  return out;
};
const finish = (c: HTMLCanvasElement, srgb = true, rep: [number, number] = [1, 1]) => {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
};
/** normal map from a height field (tileable) */
export const normalFrom = (h: Float32Array, n: number, k: number) => {
  const [c, g] = mk(n); const im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const hx = h[y * n + ((x + 1) % n)] - h[y * n + ((x - 1 + n) % n)], hy = h[((y + 1) % n) * n + x] - h[((y - 1 + n) % n) * n + x];
    let nx = -hx * k, ny = -hy * k, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * n + x) * 4; im.data[i] = (nx * 0.5 + 0.5) * 255; im.data[i + 1] = (-ny * 0.5 + 0.5) * 255; im.data[i + 2] = nz * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return finish(c, false);
};
const toCanvas = (n: number, f: (i: number, x: number, y: number) => [number, number, number]) => {
  const [c, g] = mk(n); const im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, [r, gg, b] = f(i, x, y); im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return [c, g] as const;
};

export type PBR = { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap?: THREE.Texture };

/** real asphalt: aggregate stones, binder, worn patches, cracks (tar-sealed + open), oil stains */
export const asphalt = (): PBR => {
  const n = 1024, big = fbm(n, 4, 4, 3), mid = fbm(n, 32, 3, 7), fine = fbm(n, 256, 2, 11);
  const h = new Float32Array(n * n);
  const [c, g] = toCanvas(n, (i) => {
    const st = fine[i], m = mid[i], b = big[i];
    let v = 0.36 + (b - 0.5) * 0.16 + (m - 0.5) * 0.12;
    const stone = st > 0.62 ? (st - 0.62) * 2.6 : 0, pit = st < 0.34 ? (0.34 - st) * 1.6 : 0;
    v += stone * 0.5 - pit * 0.45; h[i] = stone - pit * 0.8 + (m - 0.5) * 0.3;
    const warm = (b - 0.5) * 10;
    return [v * 255 + warm + 4, v * 255 + warm + 2, v * 255 - warm * 0.6];
  });
  // cracks: thin random walks, some sealed with wider glossy tar
  for (let k = 0; k < 9; k++) {
    let x = rnd(k * 3.1) * n, y = rnd(k * 5.7) * n, a = rnd(k * 9.2) * 6.28; const sealed = k % 3 === 0, L = 60 + rnd(k * 2.2) * 160;
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = sealed ? "rgba(22,20,20,0.85)" : "rgba(28,26,25,0.9)"; g.lineWidth = sealed ? 7 : 1.6;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < L; s++) { a += (rnd(k * 100 + s) - 0.5) * 0.7; x += Math.cos(a) * 2.2; y += Math.sin(a) * 2.2; g.lineTo(x, y);
      const xi = ((Math.round(x) % n) + n) % n, yi = ((Math.round(y) % n) + n) % n; h[yi * n + xi] -= sealed ? 0.2 : 0.8; }
    g.stroke();
  }
  // oil / tyre darkening
  for (let k = 0; k < 5; k++) { const x = rnd(k * 7.7 + 1) * n, y = rnd(k * 4.4 + 2) * n, r = 40 + rnd(k) * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(20,18,16,0.22)"); gr.addColorStop(1, "rgba(20,18,16,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const [rc] = toCanvas(n, (i) => { const r = 0.82 + (fine[i] - 0.5) * 0.25 - (h[i] < -0.3 ? 0.25 : 0); return [r * 255, r * 255, r * 255]; });
  return { map: finish(c), normalMap: normalFrom(h, n, 3.2), roughnessMap: finish(rc, false) };
};

/** concrete (curb, sidewalk): fine sand, pores, faint trowel streaks, slab joints optional */
export const concrete = (joints = 0, tone = 0.72): PBR => {
  const n = 512, b = fbm(n, 4, 4, 21), m = fbm(n, 64, 2, 23), f = fbm(n, 256, 1, 27); const h = new Float32Array(n * n);
  const [c, g] = toCanvas(n, (i) => { let v = tone + (b[i] - 0.5) * 0.12 + (m[i] - 0.5) * 0.08 + (f[i] - 0.5) * 0.08; const pore = f[i] < 0.22; if (pore) v -= 0.14; h[i] = (m[i] - 0.5) * 0.4 + (pore ? -0.6 : 0);
    return [v * 255 + 3, v * 255 + 1, v * 255 - 4]; });
  if (joints) { g.fillStyle = "rgba(60,58,54,0.85)"; for (let k = 0; k < joints; k++) { const p = (k * n) / joints; g.fillRect(p, 0, 3, n); g.fillRect(0, p, n, 3); for (let y = 0; y < n; y++) { h[y * n + Math.round(p)] -= 1; h[Math.round(p) * n + y] -= 1; } } }
  return { map: finish(c), normalMap: normalFrom(h, n, 2) };
};

/** lawn grass seen from a car's height: dense blades, sun-lit tips, darker roots, some dry patches */
export const grass = (): PBR => {
  const n = 512, b = fbm(n, 4, 3, 31), [c, g] = toCanvas(n, (i) => { const v = b[i]; return [62 + v * 40, 96 + v * 46, 34 + v * 16]; });
  const h = new Float32Array(n * n);
  for (let k = 0; k < 9000; k++) { const x = rnd(k * 1.3) * n, y = rnd(k * 2.9) * n, l = 5 + rnd(k * 4.1) * 9, a = -1.57 + (rnd(k * 6.3) - 0.5) * 0.9, lit = rnd(k * 8.7);
    g.strokeStyle = lit > 0.6 ? `rgba(${150 + lit * 50},${170 + lit * 40},${70},0.85)` : lit > 0.25 ? `rgba(70,${110 + lit * 60},40,0.8)` : "rgba(36,62,24,0.8)"; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); h[(Math.floor(y) % n) * n + (Math.floor(x) % n)] += 0.5; }
  return { map: finish(c), normalMap: normalFrom(h, n, 1) };
};

/** woven seatbelt webbing: grey twill weave, ribs along the length (u = across, v = along) */
export const webbing = (col = [128, 129, 131], amt = 1): PBR => {
  const n = 256, h = new Float32Array(n * n);
  const [c] = toCanvas(n, (i, x, y) => { const tw = Math.sin(((x + y * 2) / 8) * Math.PI * 2) * 0.5 + 0.5, rib = Math.sin((x / n) * Math.PI * 2 * 32) * 0.5 + 0.5;
    const v = 0.9 + amt * (tw * 0.05 + rib * 0.05 + (rnd(i) - 0.5) * 0.03); h[i] = tw * 0.5 + rib * 0.5; const e = x < 6 || x > n - 7 ? 0.82 : 1;
    return [col[0] * v * e, col[1] * v * e, col[2] * v * e]; });
  return { map: finish(c), normalMap: normalFrom(h, n, 2.5) };
};

/** seat / door fabric: dark grey woven cloth with flecks */
export const fabric = (col = [70, 70, 74]): PBR => {
  const n = 256, f = fbm(n, 32, 2, 41), h = new Float32Array(n * n);
  const [c] = toCanvas(n, (i, x, y) => { const w = ((x % 4) < 2) !== ((y % 4) < 2) ? 1 : 0, fl = rnd(i * 3.3) > 0.97 ? 0.25 : 0; const v = 0.85 + w * 0.1 + (f[i] - 0.5) * 0.2 + fl; h[i] = w;
    return [col[0] * v, col[1] * v, col[2] * v]; });
  return { map: finish(c), normalMap: normalFrom(h, n, 1.5) };
};

/** soft-touch dashboard plastic: fine leather grain */
export const grain = (col = [52, 50, 50]): PBR => {
  const n = 256, f = fbm(n, 64, 2, 51), m = fbm(n, 16, 2, 53), h = new Float32Array(n * n);
  const [c] = toCanvas(n, (i) => { const v = 0.9 + (m[i] - 0.5) * 0.15 + (f[i] - 0.5) * 0.1; h[i] = Math.abs(f[i] - 0.5) * 2; return [col[0] * v, col[1] * v, col[2] * v]; });
  return { map: finish(c), normalMap: normalFrom(h, n, 1.6) };
};

/** brushed / machined steel: fine streaks along u */
export const brushed = (tone = 0.74, warm = 0): PBR => {
  const n = 512, h = new Float32Array(n * n), rows = Array.from({ length: n }, (_, y) => rnd(y * 7.7)), f = fbm(n, 8, 3, 61);
  const [c] = toCanvas(n, (i, x, y) => { const s = 0.5 + (rows[y] - 0.5) * 0.7 + (rnd(i * 0.37) - 0.5) * 0.15; const v = tone + (s - 0.5) * 0.05 + (f[i] - 0.5) * 0.05; h[i] = s;
    return [v * 255 + warm, v * 255 + warm * 0.5, v * 255]; });
  const [rc] = toCanvas(n, (i) => { const r = 0.32 + (h[i] - 0.5) * 0.12; return [r * 255, r * 255, r * 255]; });
  return { map: finish(c), normalMap: normalFrom(h, n, 0.6), roughnessMap: finish(rc, false) };
};

/** a puffy real-looking cumulus cloud sprite: fBm density inside a lumpy blob, lit top, grey belly */
export const cloudTex = (seed: number) => {
  const w = 512, hgt = 256, [c, g] = mk(w, hgt), im = g.createImageData(w, hgt), N = fbm(256, 4, 5, seed);
  const lumps = Array.from({ length: 7 }, (_, k) => ({ x: 0.18 + 0.64 * (k / 6) + (rnd(seed + k) - 0.5) * 0.08, y: 0.6 - Math.sin((k / 6) * Math.PI) * 0.22 + (rnd(seed * 3 + k) - 0.5) * 0.06, r: 0.13 + rnd(seed * 7 + k) * 0.1 }));
  for (let y = 0; y < hgt; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / hgt; let d = 0;
    for (const L of lumps) { const dx = (u - L.x) / L.r, dy = (v - L.y) / (L.r * 1.7); d = Math.max(d, 1 - Math.hypot(dx, dy)); }
    if (v > 0.72) d *= Math.max(0, 1 - (v - 0.72) * 6);
    const nz = N[(y % 256) * 256 + (x % 256)]; let a = Math.max(0, Math.min(1, (d + (nz - 0.5) * 0.7) * 2.4));
    const lit = Math.max(0, Math.min(1, 1.15 - v * 1.3 + (nz - 0.5) * 0.5));
    const i = (y * w + x) * 4; im.data[i] = 168 + lit * 85; im.data[i + 1] = 172 + lit * 80; im.data[i + 2] = 184 + lit * 68; im.data[i + 3] = a * 235;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/** soft puff (dust / steam / smoke), see-through moving wisps */
export const puffTex = (rgb: string, seed = 1) => {
  const n = 128, [c, g] = mk(n), im = g.createImageData(n, n), N = fbm(128, 4, 4, seed + 70); const [r, gg, b] = rgb.split(",").map(Number);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - 64, y - 64) / 64, a = Math.max(0, 1 - d) ** 1.6 * (0.5 + N[y * n + x]); const i = (y * n + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = Math.min(255, a * 200); }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** glow / sparkle star */
export const glowTex = (core: string, edge: string) => { const n = 128, [c, g] = mk(n); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, core); gr.addColorStop(0.25, edge); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, n, n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const starTex = () => { const n = 128, [c, g] = mk(n); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 20); gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(1, "rgba(255,210,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, n, n);
  g.globalCompositeOperation = "lighter"; for (const a of [0, Math.PI / 2]) { g.save(); g.translate(64, 64); g.rotate(a); const l = g.createLinearGradient(-64, 0, 64, 0); l.addColorStop(0, "rgba(255,220,140,0)"); l.addColorStop(0.5, "rgba(255,245,210,0.95)"); l.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = l; g.fillRect(-64, -2.5, 128, 5); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** sky dome canvas: deep blue zenith -> pale hazy horizon, soft sun glow; also feeds the env map */
export const skyCanvas = (withGround: boolean) => {
  const [c, g] = mk(1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#3d76c0"); gr.addColorStop(0.28, "#6b9bd6"); gr.addColorStop(0.44, "#b4cde6"); gr.addColorStop(0.5, "#e2e8ea");
  if (withGround) { gr.addColorStop(0.505, "#8c8a80"); gr.addColorStop(0.62, "#6d6a62"); gr.addColorStop(1, "#4a4844"); } else gr.addColorStop(1, "#e2e8ea");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const sx = 300, sy = 120; const s = g.createRadialGradient(sx, sy, 0, sx, sy, 160); s.addColorStop(0, "rgba(255,250,235,1)"); s.addColorStop(0.08, "rgba(255,244,215,0.9)"); s.addColorStop(1, "rgba(255,240,210,0)"); g.fillStyle = s; g.fillRect(0, 0, 1024, 512);
  if (withGround) { g.fillStyle = "rgba(90,120,70,0.5)"; g.fillRect(0, 262, 1024, 30); g.fillStyle = "rgba(240,236,226,0.35)"; for (let i = 0; i < 12; i++) g.fillRect(i * 88 + 10, 238, 50, 22); }
  return c;
};

/** real CC0 photo textures (Poly Haven / ambientCG via the RazorEdge-wyh CC0 mirror), loaded once in Scene.loadAssets */
export const PHOTO: Record<string, THREE.Texture> = {};
export const photo = (name: string, rx: number, ry = rx, srgb = true) => {
  const b = PHOTO[name]; if (!b) return null; const t = b.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t;
};

/** soft low-contrast cloth grain (no fine stripes: safe on spinning / scrolling parts) */
export const fbmTex = () => { const n = 256, f = fbm(n, 8, 3, 91); const [c] = toCanvas(n, (i) => { const v = 225 + (f[i] - 0.5) * 40; return [v, v, v]; }); return finish(c); };
