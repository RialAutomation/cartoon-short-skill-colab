// The Lighthouse in the Desert - the world (REALISTIC WORLD: real Sketchfab models + CC0 photo PBR, physical sun).
// Units: metres. The lighthouse stands at the origin on top of a big dune; +y up. Sun low in the -z / -x direction.
import * as THREE from "three";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const fract = (x: number) => x - Math.floor(x);
const hash2 = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export const rnd = (i: number) => hash2(i * 1.618, i * 0.73 + 3.1);
const noise2 = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise2(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };

// ---------------- the desert height field
export const DUNE_TOP = 21;          // the lighthouse dune's plateau height
const ROAD = { a: V(-400, 0, 70), b: V(400, 0, 40) };   // the cracked dirt road passing the dune's foot (z ~ 55)
export const roadZ = (x: number) => ROAD.a.z + (ROAD.b.z - ROAD.a.z) * ((x - ROAD.a.x) / (ROAD.b.x - ROAD.a.x));
const transverse = (x: number, z: number, L: number, A: number, ang: number, seed: number) => {
  const c = Math.cos(ang), s = Math.sin(ang), u = x * c + z * s, w = -x * s + z * c;
  const wp = u / L + 0.35 * fbm(w / (L * 2.2) + seed, u / (L * 3) - seed, 3) + 0.12 * Math.sin(w / (L * 0.9) + seed);
  const f = fract(wp);
  // windward gentle rise to a sharp crest, steep slip face after it
  const h = f < 0.78 ? Math.pow(f / 0.78, 1.6) : Math.pow(1 - (f - 0.78) / 0.22, 1.8);
  const amp = A * (0.55 + 0.6 * fbm(w / (L * 1.7) + seed * 3, u / (L * 2.5), 2));
  return h * amp;
};
export const heightAt = (x: number, z: number) => {
  const r = Math.hypot(x * 0.9, z * 1.15);
  const hill = heightRaw(x, z);
  let d = transverse(x, z, 110, 16, 0.35, 1.7) + 0.6 * transverse(x, z, 52, 7, 0.5, 4.2) + 0.25 * transverse(x, z, 17, 1.6, 0.2, 7.7);
  // keep the dune field low near the hill + the road, rising toward the horizon
  const near = cl((r - 45) / 90);
  const rz = Math.abs(z - roadZ(x)), road = cl((rz - 5) / 20);
  d *= near * (0.35 + 0.65 * road);
  const plateau = r < 9 ? 0 : 0;
  void plateau;
  let h = hill + d;
  // flatten the tower footprint (plateau radius ~8 m) and the cottage pad
  const top = cl(1 - (Math.hypot(x, z) - 6) / 4);
  h = h * (1 - top) + DUNE_TOP * top;
  const cp = Math.hypot(x - COTTAGE.x, z - COTTAGE.z), cpk = cl(1 - (cp - 6) / 7);
  h = h * (1 - cpk) + heightRaw(COTTAGE.x, COTTAGE.z) * cpk;
  h -= 0.25 * cl(1 - rz / 4) * road * 0 + 0.15 * cl(1 - rz / 4);   // the road sits a touch lower than the sand
  return h;
};
// the lighthouse dune: a long ridge with a SHARP crest through the origin (gentle windward side toward -z, steeper lee
// side toward +z), the ends of the ridge falling away along x
const heightRaw = (x: number, z: number) => { const c = Math.cos(0.3), s = Math.sin(0.3), a = x * c + z * s, w = -x * s + z * c;
  const along = Math.exp(-Math.pow(Math.abs(a) / 95, 1.8));
  const across = w < 0 ? Math.exp(-Math.pow(-w / 52, 1.6)) : Math.exp(-Math.pow(w / 30, 1.35));
  return DUNE_TOP * along * across; };
export const COTTAGE = V(16, 0, 26);

// ---------------- textures
export type Tex = Record<string, THREE.Texture>;
// LOOK = ELEVATOR FALL (user 16:29/16:40): soft PAINTED textures drawn on canvases (no photo PBR, no glare). The keys
// keep the old names so every material below stays wired; normal / roughness slots get gentle painted maps.
const paintTex = (w: number, h: number, seed: number, draw: (x: CanvasRenderingContext2D, r: () => number, w: number, h: number) => void, srgb = true) => {
  let st = seed * 9301 + 49297; const r = () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; };
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, r, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
const blotch = (x: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, col: (r: () => number) => string, rmin: number, rmax: number) => {
  for (let i = 0; i < n; i++) { const px = r() * w, py = r() * h, rr = rmin + r() * (rmax - rmin);
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); const c = col(r); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); x.fillStyle = gr; x.fillRect(px + ox - rr, py + oy - rr, 2 * rr, 2 * rr); } }
};
export const loadTex = async (_url: (f: string) => string) => {
  void _url; const T: Tex = {};
  const flatN = paintTex(4, 4, 1, (x) => { x.fillStyle = "rgb(128,128,255)"; x.fillRect(0, 0, 4, 4); }, false);
  const rough = paintTex(4, 4, 1, (x) => { x.fillStyle = "rgb(230,230,230)"; x.fillRect(0, 0, 4, 4); }, false);
  // warm painted SAND: soft mottling + brushed ripple strokes (lighter crests, warm shadow troughs); 1 tile = 3.2 m
  T.Ground093C_col = paintTex(1024, 1024, 3, (x, r, w, h) => { x.fillStyle = "#d9b98c"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 90, (r) => r() > 0.5 ? `rgba(240,212,170,${0.18 + r() * 0.2})` : `rgba(176,132,92,${0.12 + r() * 0.16})`, 60, 220);
    for (let i = 0; i < 46; i++) { const y0 = (i / 46) * h + r() * 8; x.lineWidth = 3 + r() * 3; x.strokeStyle = `rgba(252,228,190,${0.22 + r() * 0.12})`; x.beginPath();
      for (let k = 0; k <= 32; k++) { const xx = (k / 32) * w, yy = y0 + 7 * Math.sin((k / 32) * Math.PI * 4 + i) + 4 * Math.sin((k / 32) * Math.PI * 10 + i * 2); k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();
      x.strokeStyle = `rgba(150,108,72,${0.12 + r() * 0.08})`; x.lineWidth = 2; x.beginPath(); for (let k = 0; k <= 32; k++) { const xx = (k / 32) * w, yy = y0 + 6 + 7 * Math.sin((k / 32) * Math.PI * 4 + i) + 4 * Math.sin((k / 32) * Math.PI * 10 + i * 2); k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
    for (let i = 0; i < 2500; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,240,215,0.35)" : "rgba(120,86,56,0.25)"; x.fillRect(r() * w, r() * h, 1.5, 1.5); } });
  T.Ground093C_nrm = flatN; T.Ground093C_rgh = rough;
  // lime PLASTER (tower, cottage): off-white with soft stains and faint trowel strokes
  T.Plaster001_col = paintTex(512, 512, 5, (x, r, w, h) => { x.fillStyle = "#e9e2d4"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 40, (r) => r() > 0.4 ? `rgba(205,192,170,${0.2 + r() * 0.2})` : `rgba(255,252,244,${0.3})`, 30, 120);
    for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(190,176,152,${0.12 + r() * 0.1})`; x.lineWidth = 6 + r() * 10; x.beginPath(); const px = r() * w, py = r() * h; x.moveTo(px, py); x.quadraticCurveTo(px + 30, py + (r() - 0.5) * 20, px + 50 + r() * 60, py + (r() - 0.5) * 20); x.stroke(); } });
  T.Plaster001_nrm = flatN;
  // painted dark IRON: matte charcoal with soft lighter wear on edges and a little warm rust
  T.Metal041B_col = paintTex(512, 512, 7, (x, r, w, h) => { x.fillStyle = "#77736c"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 40, (r) => r() > 0.7 ? `rgba(150,92,52,${0.25 + r() * 0.15})` : `rgba(${r() > 0.5 ? "150,146,138" : "70,68,64"},0.3)`, 20, 90); });
  T.Metal041B_nrm = flatN; T.Metal041B_rgh = rough;
  // WOOD (planks, desk, sign): warm painted grain
  T.WoodFloor051_col = paintTex(512, 512, 9, (x, r, w, h) => { x.fillStyle = "#a8774a"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? `rgba(110,66,36,${0.2 + r() * 0.2})` : `rgba(214,170,120,${0.18 + r() * 0.15})`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(0, y);
      for (let k = 1; k <= 16; k++) x.lineTo((k / 16) * w, y + 4 * Math.sin(k * 0.8 + i)); x.stroke(); } });
  T.WoodFloor051_nrm = flatN;
  // ROCK: chunky warm browns with darker crevices
  T.Rock061_col = paintTex(512, 512, 11, (x, r, w, h) => { x.fillStyle = "#8f7860"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 50, (r) => r() > 0.5 ? `rgba(184,160,128,0.35)` : `rgba(70,54,42,0.35)`, 20, 80);
    for (let i = 0; i < 30; i++) { x.strokeStyle = "rgba(50,38,30,0.45)"; x.lineWidth = 2 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 60; py += 10 + r() * 20; x.lineTo(px, py); } x.stroke(); } });
  T.Rock061_nrm = flatN;
  // cracked DIRT road: dusty tan with a network of dark painted cracks
  T.Ground054_col = paintTex(512, 512, 13, (x, r, w, h) => { x.fillStyle = "#b99a76"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 30, (r) => r() > 0.5 ? "rgba(214,190,156,0.3)" : "rgba(140,108,80,0.3)", 30, 100);
    for (let i = 0; i < 70; i++) { x.strokeStyle = "rgba(92,66,46,0.6)"; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 70; x.lineTo(px, py); } x.stroke(); } });
  T.Ground054_nrm = flatN;
  // painted STARFIELD + soft Milky Way band (equirect, added onto the sky): warm white-gold stars, a few with tiny glints
  T.milkyway = paintTex(4096, 2048, 17, (x, r, w, h) => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
    const band = (u: number) => h * (0.42 + 0.16 * Math.sin(u * Math.PI * 2 + 0.6));
    for (let i = 0; i < 260; i++) { const u = r(), cy = band(u) + (r() - 0.5) * 160, rr = 60 + r() * 160; const gr = x.createRadialGradient(u * w, cy, 0, u * w, cy, rr);
      gr.addColorStop(0, `rgba(${210 + r() * 40},${185 + r() * 30},${150 + r() * 40},${0.09 + r() * 0.08})`); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(u * w - rr, cy - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 120; i++) { const u = r(), cy = band(u) + (r() - 0.5) * 40, rr = 20 + r() * 50; const gr = x.createRadialGradient(u * w, cy, 0, u * w, cy, rr); gr.addColorStop(0, "rgba(40,24,20,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(u * w - rr, cy - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 16000; i++) { const u = r(); const nearBand = r() < 0.45; const y = nearBand ? band(u) + (r() - 0.5) * 220 : r() * h; const b = Math.pow(r(), 3);
      const rad = 0.7 + b * 2.2; x.fillStyle = `rgba(255,${235 + r() * 20},${200 + r() * 40},${0.35 + b * 0.65})`; x.beginPath(); x.arc(u * w, y, rad, 0, 7); x.fill();
      if (b > 0.75) { x.strokeStyle = "rgba(255,240,210,0.5)"; x.lineWidth = 1; x.beginPath(); x.moveTo(u * w - 7, y); x.lineTo(u * w + 7, y); x.moveTo(u * w, y - 7); x.lineTo(u * w, y + 7); x.stroke(); } } });
  return T;
};
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
/** wind ripples: an asymmetric ripple height field -> tangent-space normal map (tiles) */
export const rippleNormal = () => canvasTex(512, 512, (x, w, h) => {
  const H = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w, v = j / h;
    const warp = 0.06 * Math.sin(2 * Math.PI * (v * 2 + 0.3 * Math.sin(2 * Math.PI * u))) + 0.04 * Math.sin(2 * Math.PI * (v * 5 + u * 1));
    const f = fract(u * 9 + warp + 0.05 * Math.sin(2 * Math.PI * v * 3));
    H[j * w + i] = f < 0.7 ? f / 0.7 : (1 - f) / 0.3;
  }
  const img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const hx = H[j * w + ((i + 1) % w)] - H[j * w + ((i - 1 + w) % w)], hy = H[((j + 1) % h) * w + i] - H[((j - 1 + h) % h) * w + i];
    const nx = -hx * 1.4, ny = -hy * 1.4, nz = 1, L = Math.hypot(nx, ny, nz), k = (j * w + i) * 4;
    img.data[k] = (nx / L * 0.5 + 0.5) * 255; img.data[k + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[k + 2] = (nz / L * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
}, false);

// ---------------- sky: photo-like gradient + sun + thin glowing clouds + the real Milky Way (ESO, CC BY 4.0)
export const SUN = V(-0.42, 0.075, -1).normalize();
export const makeSky = (T: Tex) => {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN.clone() }, uNight: { value: 0 }, uStars: { value: T.milkyway }, uStarK: { value: 0 }, uRot: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 1 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uSun; uniform float uNight, uStarK, uRot, uTime, uCloud; uniform sampler2D uStars;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }
      void main(){
        vec3 d = normalize(vD); float h = d.y; float sd = max(dot(d, uSun), 0.0);
        // ---- golden hour
        vec3 zen = vec3(0.16, 0.30, 0.56), mid = vec3(0.86, 0.62, 0.46), hor = vec3(1.15, 0.58, 0.26);
        float e = clamp(h, 0.0, 1.0);
        vec3 g = mix(hor, mid, smoothstep(0.0, 0.14, e)); g = mix(g, zen, smoothstep(0.1, 0.7, e));
        g = mix(g, vec3(1.25, 0.55, 0.2), pow(sd, 3.0) * (1.0 - smoothstep(0.0, 0.5, e)) * 0.9);
        g += vec3(1.0, 0.62, 0.3) * pow(sd, 18.0) * 0.9 + vec3(1.0, 0.8, 0.55) * pow(sd, 300.0) * 2.5;
        float disc = smoothstep(0.99955, 0.99975, sd); g = mix(g, vec3(5.0, 3.6, 2.1), disc);
        // ---- night (stays WARM: indigo high, amber glow at the horizon where the town is, no purple wash)
        vec3 nz = vec3(0.035, 0.05, 0.13), nh = vec3(0.36, 0.22, 0.12);
        vec3 n = mix(nh, vec3(0.10, 0.08, 0.08), smoothstep(-0.01, 0.035, e)); n = mix(n, mix(vec3(0.05, 0.075, 0.19), nz, smoothstep(0.12, 0.5, e)), smoothstep(0.03, 0.1, e)) + vec3(0.25, 0.13, 0.05) * pow(max(dot(d, normalize(vec3(uSun.x,0.0,uSun.z))),0.0), 4.0) * (1.0 - smoothstep(0.0, 0.2, e));
        vec3 col = mix(g, n, uNight);
        // ---- thin glowing clouds (altostratus streaks), lit gold from the sun at dusk, silver-warm at night
        if (h > 0.0) {
          vec2 cp = d.xz / (h + 0.06) * 1.3;
          float c = fbm(cp * vec2(1.0, 3.2) + vec2(uTime * 0.01, 0.0));
          c = smoothstep(0.58, 0.85, c) * smoothstep(0.0, 0.12, h) * (1.0 - smoothstep(0.35, 0.8, h)) * uCloud * 0.6;
          vec3 lit = mix(vec3(1.0, 0.62, 0.36) * (0.7 + 1.6 * pow(sd, 4.0)), vec3(0.32, 0.27, 0.24), uNight);
          vec3 belly = mix(vec3(0.72, 0.48, 0.42), vec3(0.10, 0.10, 0.14), uNight);
          vec3 cc = mix(belly, lit, smoothstep(0.4, 1.0, fbm(cp * 2.0 + 3.0)));
          col = mix(col, cc, c * 0.85);
        }
        // ---- stars + Milky Way (equirect photo), only at night, faded near the horizon haze
        if (uStarK > 0.001) {
          float a = atan(d.z, d.x) + uRot; vec2 uv = vec2(a / 6.28318 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159 + 0.5);
          vec3 s = texture2D(uStars, uv).rgb; s = pow(s, vec3(1.25)) * 1.6;
          col += s * vec3(1.05, 0.98, 0.88) * uStarK * smoothstep(0.02, 0.2, h);
        }
        gl_FragColor = vec4(col * 0.78, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false;
  return { mesh: m, mat };
};

// ---------------- terrain: graded grid (dense near the lighthouse, coarse at the horizon)
export const makeTerrain = (T: Tex) => {
  const N = 560, R = 3200; const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const warp = (s: number) => Math.sign(s) * Math.pow(Math.abs(s), 2.6) * R;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = warp(i / N * 2 - 1), z = warp(j / N * 2 - 1), y = heightAt(x, z);
    pos.push(x, y, z); uv.push(x / 3.2, z / 3.2);
    // colour: crests lighter / warmer, troughs a touch deeper ochre, far dunes a hair redder
    const sl = (heightAt(x + 1.5, z) - heightAt(x - 1.5, z)) / 3, crest = cl(y / 14), v = 0.9 + 0.12 * crest - 0.05 * cl(Math.abs(sl)) + 0.06 * (fbm(x / 40, z / 40, 3) - 0.5);
    col.push(v * 1.0, v * 0.97, v * 0.93);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const rip = rippleNormal();
  const mat = new THREE.MeshStandardMaterial({ map: T.Ground093C_col, normalMap: T.Ground093C_nrm, roughnessMap: T.Ground093C_rgh, vertexColors: true, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(0.9, 0.9), color: "#e9d2ad" });
  // second normal layer: wind ripples (1.4 m tiles, rotated with the wind) + a road band (cracked dirt) + far macro tint
  mat.onBeforeCompile = (s) => {
    s.uniforms.uRip = { value: rip }; s.uniforms.uDirt = { value: T.Ground054_col };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vWP; varying vec3 vWN; uniform sampler2D uRip; uniform sampler2D uDirt;
      float roadK(vec3 p){ float rz = ${ROAD.a.z.toFixed(1)} + (${(ROAD.b.z - ROAD.a.z).toFixed(1)}) * ((p.x - (${ROAD.a.x.toFixed(1)})) / ${(ROAD.b.x - ROAD.a.x).toFixed(1)}); return 1.0 - smoothstep(2.6, 4.2, abs(p.z - rz)); }`)
      .replace("#include <map_fragment>", `
        vec4 sandA = texture2D(map, vMapUv); vec4 sandB = texture2D(map, vMapUv * 0.137 + 0.31);
        vec4 sandC = mix(sandA, sandB, 0.45);
        float rk = roadK(vWP);
        vec3 dirt = texture2D(uDirt, vWP.xz / 4.0).rgb * vec3(0.92, 0.78, 0.62);
        diffuseColor *= vec4(mix(sandC.rgb * 1.08, dirt, rk * 0.85), 1.0);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { // wind ripples (0.5 m) + megaripples (3.5 m) as an analytic height field -> world normal, faded by pixel footprint (no shimmer)
          vec2 p = vWP.xz; vec2 wd = vec2(0.94, 0.34), cd = vec2(-0.34, 0.94);
          float w1 = dot(p, wd) / 0.5 + 0.9 * sin(dot(p, cd) * 0.55) + 0.4 * sin(dot(p, cd) * 1.7 + 1.0);
          float w2 = dot(p, wd) / 3.6 + 0.7 * sin(dot(p, cd) * 0.12);
          float k1 = 1.0 - smoothstep(0.25, 0.6, fwidth(w1)), k2 = 1.0 - smoothstep(0.25, 0.6, fwidth(w2));
          float f1 = fract(w1), f2 = fract(w2);
          float d1 = (f1 < 0.72 ? 1.0 / 0.72 : -1.0 / 0.28) / 0.5, d2 = (f2 < 0.75 ? 1.0 / 0.75 : -1.0 / 0.25) / 3.6;
          float rk = 1.0 - roadK(vWP);
          vec2 gr = wd * (d1 * 0.012 * k1 + d2 * 0.02 * k2) * rk * (0.6 + 0.8 * fract(sin(dot(floor(p / 9.0), vec2(12.9898,78.233))) * 43758.5453) * 0.0 + 0.4);
          vec3 nW = normalize(vWN + vec3(-gr.x, 0.0, -gr.y) * 3.0);
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
          diffuseColor.rgb *= 1.0 + 0.03 * (f2 - 0.5) * k2 * rk; }`);
  };
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.castShadow = false;
  return mesh;
};

// ---------------- materials
export const ironMat = (T: Tex, env: THREE.Texture | null) => new THREE.MeshStandardMaterial({ color: "#45423e", map: T.Metal041B_col, roughness: 0.6, metalness: 0.25, envMap: env, envMapIntensity: 0.4 });
export const brassMat = (env: THREE.Texture | null, T?: Tex) => { void T; return new THREE.MeshStandardMaterial({ color: "#d4a24e", roughness: 0.45, metalness: 0.45, envMap: env, envMapIntensity: 0.5 }); };
export const copperMat = (T: Tex, env: THREE.Texture | null) => {
  // weathered copper-green dome: patina colour with darker copper showing through, from the rust map's pattern
  const pat = paintTex(512, 256, 21, (x, r, w, h) => { x.fillStyle = "#5f9c86"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 40, (r) => r() > 0.6 ? "rgba(140,96,60,0.35)" : r() > 0.3 ? "rgba(130,190,165,0.35)" : "rgba(50,90,76,0.3)", 15, 60);
    for (let i = 0; i < 16; i++) { x.strokeStyle = "rgba(40,70,60,0.35)"; x.lineWidth = 2; x.beginPath(); x.moveTo((i / 16) * w, 0); x.lineTo((i / 16) * w, h); x.stroke(); } });
  void T; return new THREE.MeshStandardMaterial({ color: "#ffffff", map: pat, roughness: 0.7, metalness: 0.1, envMap: env, envMapIntensity: 0.3 });
};

// ---------------- the lighthouse tower (Sketchfab "Lighthouse" by KarlDufresne, CC BY) restyled:
// white plaster with ONE wide faded-red band, sand-scoured base; our own iron lantern room with diamond-pane glass,
// a copper-green dome + ball vent, gallery railing (the model's, repainted black iron).
export const TOWER_S = 0.62;
export const towerTopY = () => DUNE_TOP + 45.89 * TOWER_S;     // lantern floor (world y)
export const LANTERN_R = 2.75;
export const makeTower = (src: THREE.Object3D, T: Tex, env: THREE.Texture | null) => {
  const g = new THREE.Group();
  const m = src.clone(true); m.scale.setScalar(TOWER_S); m.position.y = DUNE_TOP - 0.15; g.add(m);
  const plaster = (orig: THREE.Texture | null) => {
    const mat = new THREE.MeshStandardMaterial({ map: orig, normalMap: T.Plaster001_nrm, roughness: 0.92, metalness: 0, normalScale: new THREE.Vector2(0.8, 0.8), envMap: env, envMapIntensity: 0.4 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uPl = { value: T.Plaster001_col };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; uniform sampler2D uPl;\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}")
        .replace("#include <map_fragment>", `
          vec4 o = texture2D(map, vMapUv); float lum = dot(o.rgb, vec3(0.33));
          float ang = atan(vWP.z, vWP.x); vec2 cu = vec2(ang * 1.6, vWP.y / 3.0);
          vec3 pl = texture2D(uPl, cu).rgb;
          float y = vWP.y - ${DUNE_TOP.toFixed(1)};
          // ONE wide faded-red band, uneven worn edges
          float edge = 0.35 * (hh(floor(cu * vec2(9.0, 3.0))) - 0.5);
          float band = smoothstep(14.6 + edge, 14.9 + edge, y) * (1.0 - smoothstep(19.6 + edge, 19.9 + edge, y));
          vec3 white = vec3(0.93, 0.90, 0.84) * (0.86 + 0.18 * pl.r);
          vec3 red = vec3(0.62, 0.19, 0.14) * (0.78 + 0.34 * pl.r);
          vec3 c = mix(white, red, band * (0.85 + 0.15 * smoothstep(0.3, 0.7, pl.g)));
          c *= 0.78 + 0.3 * smoothstep(0.25, 0.8, lum);                    // the model's own weathering / stains
          // sand-scoured base: warm sand dust climbing the first ~2.5 m, streaked
          float sc = (1.0 - smoothstep(0.0, 2.6 + 0.8 * hh(floor(cu * vec2(30.0, 1.0))), y));
          c = mix(c, vec3(0.80, 0.66, 0.48) * (0.85 + 0.2 * pl.r), sc * 0.75);
          // rain-less desert: faint vertical grime streaks under the gallery
          c *= 1.0 - 0.10 * smoothstep(0.6, 1.0, hh(vec2(floor(ang * 40.0), 1.0))) * smoothstep(22.0, 27.0, y);
          diffuseColor.rgb = c;`);
    };
    return mat;
  };
  const iron = ironMat(T, env);
  m.traverse((o) => {
    const me = o as THREE.Mesh; if (!me.isMesh) return; me.castShadow = true; me.receiveShadow = true;
    const n = (me.material as THREE.Material).name;
    if (/326|328|329/.test(n)) me.visible = false;                       // the model's lantern + dome: replaced by ours
    else if (/327/.test(n)) me.material = iron;                          // gallery rail + ring
    else if (/330/.test(n)) me.material = plaster((me.material as THREE.MeshStandardMaterial).map);
    else if (/325/.test(n)) { me.material = new THREE.MeshStandardMaterial({ color: "#3a2a1c", emissive: "#ffb060", emissiveIntensity: 0.6, roughness: 0.3 }); }
    else if (/324/.test(n)) { const d = me.material as THREE.MeshStandardMaterial; d.color.set("#8a6a4a"); d.roughness = 0.8; }   // door
  });
  // ---- our lantern room
  const y0 = towerTopY(), R = LANTERN_R;
  const lan = new THREE.Group(); lan.position.y = y0; g.add(lan);
  const parH = 1.05, glassH = 3.3, gy = parH, top = parH + glassH;
  // parapet (iron plate wall) + floor
  const par = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.06, R + 0.1, parH, 64, 1, true), iron); par.position.y = parH / 2; par.castShadow = true; lan.add(par);
  const parIn = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R, parH, 64, 1, true), new THREE.MeshStandardMaterial({ color: "#6a5d4e", roughness: 0.8, metalness: 0.3, map: T.Metal041B_col, side: THREE.BackSide })); parIn.position.y = parH / 2; lan.add(parIn);
  // diamond-pane glass: helical astragals both ways + rings + 16 mullions
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(R, R, glassH, 96, 1, true), new THREE.MeshStandardMaterial({ color: "#c8d0e0", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.08, envMap: env, envMapIntensity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = gy + glassH / 2; glass.renderOrder = 5; lan.add(glass);
  const bars: THREE.BufferGeometry[] = []; const NB = 18;
  for (const dir of [1, -1]) for (let i = 0; i < NB; i++) {
    const pts: THREE.Vector3[] = []; for (let k = 0; k <= 24; k++) { const u = k / 24, a = (i / NB) * Math.PI * 2 + dir * u * (Math.PI * 2 / NB) * 2.2; pts.push(V(Math.cos(a) * (R + 0.01), gy + u * glassH, Math.sin(a) * (R + 0.01))); }
    bars.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.028, 5, false));
  }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const c = new THREE.BoxGeometry(0.09, glassH, 0.09); c.translate(Math.cos(a) * (R + 0.02), gy + glassH / 2, Math.sin(a) * (R + 0.02)); c.rotateY(0); bars.push(c); }
  for (const yy of [gy, gy + glassH]) { const t = new THREE.TorusGeometry(R + 0.02, 0.07, 8, 96); t.rotateX(Math.PI / 2); t.translate(0, yy, 0); bars.push(t); }
  const frame = new THREE.Mesh(mergeGeos(bars), iron); frame.castShadow = true; lan.add(frame);
  // dome: lathe profile (copper-green), ventilator ball + lightning rod
  const prof: THREE.Vector2[] = []; for (let k = 0; k <= 24; k++) { const u = k / 24; prof.push(new THREE.Vector2((R + 0.35) * Math.cos(u * Math.PI / 2) * (1 - 0.1 * u) + 0.12 * (1 - u), 0.15 + 1.9 * Math.sin(u * Math.PI / 2) * (0.6 + 0.4 * u))); }
  prof.unshift(new THREE.Vector2(R + 0.42, 0.0)); prof.push(new THREE.Vector2(0.001, prof[prof.length - 1].y));
  const domeG = new THREE.LatheGeometry(prof, 64); domeG.translate(0, top, 0);
  const domeUV = domeG.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < domeUV.count; i++) domeUV.setXY(i, domeUV.getX(i) * 4, domeUV.getY(i) * 1.5);
  const dome = new THREE.Mesh(domeG, copperMat(T, env)); dome.castShadow = true; lan.add(dome);
  const domeIn = new THREE.Mesh(domeG.clone(), new THREE.MeshStandardMaterial({ color: "#3a332c", roughness: 0.9, side: THREE.BackSide })); lan.add(domeIn);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 16), copperMat(T, env)); ball.position.y = top + 2.3; ball.castShadow = true; lan.add(ball);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 1.6, 8), iron); rod.position.y = top + 3.4; lan.add(rod);
  // floor: cast-iron chequer plate with the stair hole
  const floorG = new THREE.RingGeometry(0.75, R + 0.05, 64, 1); floorG.rotateX(-Math.PI / 2);
  const fuv = floorG.attributes.uv as THREE.BufferAttribute, fp = floorG.attributes.position as THREE.BufferAttribute; for (let i = 0; i < fuv.count; i++) fuv.setXY(i, fp.getX(i) / 1.5, fp.getZ(i) / 1.5);
  const floor = new THREE.Mesh(floorG, new THREE.MeshStandardMaterial({ color: "#7a6a5a", map: T.Metal041B_col, normalMap: T.Metal041B_nrm, roughness: 0.7, metalness: 0.5, envMap: env, envMapIntensity: 0.5 }));
  floor.position.set(1.4, 0.005, 0.9); floor.receiveShadow = true;
  const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(R, 64), floor.material); floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = 0.0; floorDisc.receiveShadow = true;
  // (hole for the spiral stair at (1.4, 0.9): use a ring offset; simple approach: a disc with a punched hole via shape)
  const sh = new THREE.Shape(); sh.absarc(0, 0, R + 0.05, 0, Math.PI * 2, false); const hole = new THREE.Path(); hole.absarc(-0.75, 1.5, 0.72, 0, Math.PI * 2, true); sh.holes.push(hole);
  const fg = new THREE.ShapeGeometry(sh, 64); fg.rotateX(-Math.PI / 2); const fuv2 = fg.attributes.uv as THREE.BufferAttribute, fp2 = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < fuv2.count; i++) fuv2.setXY(i, fp2.getX(i) / 1.2, fp2.getZ(i) / 1.2);
  const fl = new THREE.Mesh(fg, floor.material); fl.receiveShadow = true; lan.add(fl);
  void floorDisc;
  return { g, lan, top, glassY: gy, glassH, iron, dome };
};
export const STAIR_AT = V(-0.75, 0, -1.5);

export const mergeGeos = (gs: THREE.BufferGeometry[]) => {
  const ng = gs.map((g) => (g.index ? g.toNonIndexed() : g));
  const total = ng.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2); let o = 0;
  for (const g of ng) { if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.position.count; pos.set(g.attributes.position.array as Float32Array, o * 3); nor.set(g.attributes.normal.array as Float32Array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array as Float32Array, o * 2); o += n; }
  const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return m;
};

// ---------------- the keeper's cottage (hand-built: lime-plastered adobe walls, corrugated tin roof, lit windows)
export const makeCottage = (T: Tex, env: THREE.Texture | null) => {
  const g = new THREE.Group();
  const W = 7, D = 5, H = 3.0;
  const wallM = new THREE.MeshStandardMaterial({ color: "#efe6d6", map: T.Plaster001_col, normalMap: T.Plaster001_nrm, roughness: 0.95, envMap: env, envMapIntensity: 0.3 });
  wallM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `vec4 tc = texture2D(map, vMapUv); diffuseColor.rgb *= mix(vec3(0.82,0.66,0.48), vec3(1.0), smoothstep(0.0, 0.18, vMapUv.y)) * (0.9 + 0.15 * tc.r);`); };
  const body = new THREE.Mesh(roundedBox(W, H, D, 0.12), wallM); body.position.y = H / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  // roof: two slopes of corrugated tin (sine-rippled plane), rusty
  const tin = new THREE.MeshStandardMaterial({ color: "#b4a698", map: T.Metal041B_col, normalMap: T.Metal041B_nrm, roughness: 0.6, metalness: 0.7, envMap: env, envMapIntensity: 0.8, side: THREE.DoubleSide });
  for (const s of [1, -1]) {
    const pg = new THREE.PlaneGeometry(W + 0.8, D / 2 + 0.7, 160, 1); const p = pg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.sin(p.getX(i) * 2 * Math.PI / 0.14));
    pg.computeVertexNormals(); const r = new THREE.Mesh(pg, tin); r.rotation.x = -Math.PI / 2 + s * 0.38; r.position.set(0, H + 0.62, s * (D / 4 + 0.08)); r.rotation.order = "XYZ";
    r.castShadow = true; g.add(r);
  }
  const gab = new THREE.Shape(); gab.moveTo(-D / 2, 0); gab.lineTo(D / 2, 0); gab.lineTo(0, 1.15); gab.closePath();
  for (const s of [1, -1]) { const ge = new THREE.Mesh(new THREE.ShapeGeometry(gab), wallM); ge.rotation.y = Math.PI / 2; ge.position.set(s * W / 2 * 0.995, H, 0); g.add(ge); }
  // windows: deep reveals, wooden frames, warm lit interior glow + a door
  const frameM = new THREE.MeshStandardMaterial({ color: "#6b5038", map: T.WoodFloor051_col, roughness: 0.8 });
  const winGlow = new THREE.MeshStandardMaterial({ color: "#2a1a10", emissive: "#ffb35a", emissiveIntensity: 0, roughness: 0.2 });
  const wins: THREE.Mesh[] = [];
  for (const x of [-2.2, 2.2]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), winGlow); w.position.set(x, 1.7, D / 2 + 0.005); g.add(w); wins.push(w);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 0.12), frameM); fr.position.set(x, 1.7, D / 2 - 0.02); g.add(fr);
    for (const yy of [1.7]) { const mul = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), frameM); mul.position.set(x, yy, D / 2 + 0.03); g.add(mul); const mv = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.1, 0.05), frameM); mv.position.set(x, 1.7, D / 2 + 0.03); g.add(mv); } }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.08), frameM); door.position.set(0, 1.05, D / 2 + 0.02); g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), brassMat(env)); knob.position.set(0.38, 1.0, D / 2 + 0.08); g.add(knob);
  // chimney
  const ch = new THREE.Mesh(roundedBox(0.6, 1.4, 0.6, 0.05), wallM); ch.position.set(-2.4, H + 1.1, -0.6); ch.castShadow = true; g.add(ch);
  return { g, wins, winGlow };
};
export const roundedBox = (w: number, h: number, d: number, r: number) => {
  const g = new THREE.BoxGeometry(w, h, d, 8, 8, 8); const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = V(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); const n = v.clone().sub(c); if (n.length() > 1e-6) n.setLength(r); p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); }
  g.computeVertexNormals();
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, (v.x + v.z) / 2, v.y / 2); }
  return g;
};

// ---------------- weathered road sign "NEXT WATER 300 MI"
export const makeSign = (T: Tex) => {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#a08868", map: T.WoodFloor051_col, normalMap: T.WoodFloor051_nrm, roughness: 0.9 });
  for (const x of [-1.05, 1.05]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), wood); p.position.set(x, 1.0, 0); p.rotation.z = x * 0.01; p.castShadow = true; g.add(p); }
  const board = canvasTex(1024, 384, (x, w, h) => {
    x.fillStyle = "#cdb48a"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${90 + rnd(i) * 60},${70 + rnd(i + 3) * 40},${40 + rnd(i + 7) * 30},${0.05 + rnd(i + 9) * 0.1})`; x.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 20 + rnd(i + 4) * 200, 1 + rnd(i + 5) * 3); }
    for (let k = 1; k < 3; k++) { x.fillStyle = "rgba(60,40,20,0.5)"; x.fillRect(0, (k * h) / 3, w, 3); }
    x.font = "bold 150px 'DejaVu Sans Condensed', Arial Narrow, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "rgba(40,30,22,0.92)"; x.fillText("NEXT WATER", w / 2, h * 0.32);
    x.fillStyle = "rgba(150,40,26,0.95)"; x.fillText("300 MI", w / 2, h * 0.72);
    // sun-bleach + peeling
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(214,194,156,${0.2 + rnd(i + 30) * 0.5})`; x.beginPath(); x.ellipse(rnd(i + 31) * w, rnd(i + 32) * h, 3 + rnd(i + 33) * 14, 2 + rnd(i + 34) * 6, rnd(i), 0, 7); x.fill(); }
  });
  const bm = new THREE.MeshStandardMaterial({ map: board, normalMap: T.WoodFloor051_nrm, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.98, 0.07), [wood, wood, wood, wood, bm, wood]); b.position.set(0, 1.85, 0.08); b.rotation.z = -0.035; b.castShadow = true; g.add(b);
  return g;
};

// ---------------- rocks + dry scrub
export const makeRock = (T: Tex, seed: number, size: number) => {
  const g = new THREE.IcosahedronGeometry(1, 4); const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 0.75 + 0.45 * fbm(v.x * 1.3 + seed, v.y * 1.3 + v.z, 4); v.multiplyScalar(n); v.y *= 0.62; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, v.x + v.z * 0.5, v.y + v.z * 0.3); }
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#b49a80", map: T.Rock061_col, normalMap: T.Rock061_nrm, roughness: 0.92 })); m.scale.setScalar(size); m.castShadow = m.receiveShadow = true; return m;
};
export const makeScrub = (seed: number, size: number) => {
  const g = new THREE.Group(); const twig = new THREE.MeshStandardMaterial({ color: "#5a4a38", roughness: 1 }); const leaf = new THREE.MeshStandardMaterial({ color: "#7d7a52", roughness: 1 });
  const tg: THREE.BufferGeometry[] = [], lg: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd(seed * 31 + i) * Math.PI * 2, e = 0.35 + rnd(seed * 17 + i) * 0.9, L = (0.4 + rnd(i + seed) * 0.5);
    const d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
    const c = new THREE.CylinderGeometry(0.006, 0.014, L, 4); c.translate(0, L / 2, 0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); tg.push(c);
    for (let k = 0; k < 3; k++) { const s = new THREE.IcosahedronGeometry(0.07 + 0.05 * rnd(i * 7 + k + seed), 1); const pp = d.clone().multiplyScalar(L * (0.5 + 0.25 * k)); s.scale(1.3, 0.8, 1.1); s.translate(pp.x + (rnd(k + i) - 0.5) * 0.1, pp.y, pp.z + (rnd(k * 3 + i) - 0.5) * 0.1); lg.push(s); }
  }
  const t = new THREE.Mesh(mergeGeos(tg), twig), l = new THREE.Mesh(mergeGeos(lg), leaf); t.castShadow = l.castShadow = true; g.add(t); g.add(l); g.scale.setScalar(size); return g;
};

// ---------------- the logbook (hand-built: thick leather book, cream pages with the entries)
export const LOG_DATES = ["1987", "1962", "1946", "1979", "2003", "1951"];
export const makeLogbook = (T: Tex) => {
  const g = new THREE.Group();
  const leather = new THREE.MeshStandardMaterial({ color: "#5a3420", roughness: 0.6, normalMap: T.Plaster001_nrm, normalScale: new THREE.Vector2(0.4, 0.4) });
  const W = 0.24, Dd = 0.32;
  const cover = new THREE.Mesh(roundedBox(W * 2 + 0.03, 0.012, Dd + 0.02, 0.004), leather); cover.position.y = 0.006; cover.castShadow = true; cover.receiveShadow = true; g.add(cover);
  const pageEdge = new THREE.MeshStandardMaterial({ color: "#e8dcc2", roughness: 0.9 });
  // page blocks: curved (bowed toward the spine)
  const mkPage = (tex: THREE.Texture) => {
    const pg = new THREE.PlaneGeometry(W, Dd, 24, 1); const p = pg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + W / 2) / W; p.setZ(i, 0.022 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5)); }
    pg.computeVertexNormals(); pg.rotateX(-Math.PI / 2);
    return new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }));
  };
  // a page of the keeper's log: ruled cream paper (yellowed with age), the date, rows of small "Occupied" entries and the
  // night's big fresh OCCUPIED in that keeper's own handwriting (hand 0 = Grandpa / Caveat, 1 = Homemade Apple, 2 = Reenie Beanie)
  const HANDS = ["'LhCaveat'", "'LhApple'", "'LhReenie'"], INKS = ["rgba(20,26,70,", "rgba(40,24,18,", "rgba(30,40,30,"];
  const pageTex = (word: string, date: string, hand: number, age: number, written = 1) => canvasTex(1024, 1360, (x, w, h) => {
    const yb = Math.round(240 - age * 30), gb = Math.round(230 - age * 44), bb = Math.round(200 - age * 80);
    x.fillStyle = `rgb(${yb},${gb},${bb})`; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(150,100,50,${0.02 + 0.07 * age * rnd(i + hand * 7)})`; x.beginPath(); x.ellipse(rnd(i * 3 + hand) * w, rnd(i * 5 + hand) * h, 40 + 160 * rnd(i + 2), 30 + 120 * rnd(i + 4), 0, 0, 7); x.fill(); }
    const eg = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75); eg.addColorStop(0, "rgba(0,0,0,0)"); eg.addColorStop(1, `rgba(120,80,30,${0.12 + 0.3 * age})`); x.fillStyle = eg; x.fillRect(0, 0, w, h);
    x.strokeStyle = "rgba(110,135,170,0.35)"; x.lineWidth = 3; for (let y = 180; y < h - 40; y += 92) { x.beginPath(); x.moveTo(40, y); x.lineTo(w - 40, y); x.stroke(); }
    x.strokeStyle = "rgba(190,90,80,0.45)"; x.beginPath(); x.moveTo(140, 0); x.lineTo(140, h); x.stroke();
    const F = HANDS[hand % 3], ink = INKS[hand % 3];
    x.fillStyle = ink + (0.85 - age * 0.15) + ")"; x.font = `64px ${F}, serif`; x.fillText(date, 160, 140);
    for (let r = 0; r < 5; r++) { const y = 260 + r * 92; x.font = `52px ${F}, serif`; x.fillStyle = ink + (0.75 - age * 0.15) + ")";
      x.fillText("Occupied", 170 + ((r * 37 + hand * 23) % 60), y); }
    if (written > 0) {
      x.save(); x.translate(w / 2 + 10, h - 330); x.rotate(-0.05 + 0.03 * hand);
      x.font = `${hand % 3 === 1 ? 118 : 168}px ${F}, serif`; x.textAlign = "center"; x.fillStyle = ink + (age < 0.1 ? 0.95 : 0.85 - age * 0.2) + ")";
      const n = Math.max(0, Math.round(word.length * written)); x.fillText(word.slice(0, n), 0, 0);
      if (age < 0.1 && n >= word.length) { x.strokeStyle = ink + "0.9)"; x.lineWidth = 7; x.beginPath(); x.moveTo(-300, 40); x.quadraticCurveTo(0, 62, 320, 30); x.stroke(); }
      x.restore();
    }
  });
  const today = pageTex("OCCUPIED", "Nov 16", 0, 0);
  // the older pages the wind riffles back through (other keepers' handwriting, yellowing with age)
  const OLD = [["1987", 1, 0.35], ["1979", 2, 0.45], ["1962", 1, 0.65], ["1951", 2, 0.8], ["1946", 0, 0.95]] as const;
  const olds = OLD.map(([y, hd, ag]) => pageTex("OCCUPIED", `Mar 3, ${y}`, hd, ag));
  const lt = pageTex("", "Nov 15", 0, 0.05, 0); lt.repeat.x = -1; lt.offset.x = 1;   // the left page is mirrored geometry: un-mirror its writing
  const left = mkPage(lt), right = mkPage(today);
  left.scale.x = -1; left.position.set(-W / 2 - 0.004, 0.018, 0); right.position.set(W / 2 + 0.004, 0.018, 0); left.receiveShadow = right.receiveShadow = true;
  g.add(left); g.add(right);
  for (const s of [-1, 1]) { const blk = new THREE.Mesh(new THREE.BoxGeometry(W - 0.01, 0.016, Dd - 0.01), pageEdge); blk.position.set(s * (W / 2 + 0.004), 0.009, 0); blk.castShadow = true; g.add(blk); }
  // a turning page (hinged at the spine) for the riffle: shows an old page on its face
  const flapG = new THREE.PlaneGeometry(W, Dd, 16, 1); flapG.translate(W / 2, 0, 0); flapG.rotateX(-Math.PI / 2);
  const flap = new THREE.Mesh(flapG, new THREE.MeshStandardMaterial({ map: olds[0], roughness: 0.85, side: THREE.DoubleSide })); flap.position.y = 0.03; flap.visible = false; g.add(flap);
  return { g, right, left, pageTex, W, Dd, olds, today, flap };
};
