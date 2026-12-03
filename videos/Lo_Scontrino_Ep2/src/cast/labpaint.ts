// Painted canvas textures for the style-lab break room. Every texture gets mipmaps + trilinear + anisotropy 16
// (paint.ts ctex) and fine repeating detail is drawn >= 3 px wide at its viewing size, so nothing crawls.
import * as THREE from "three";
import { ctex, rng } from "../common/paint";

const hsl = (h: number, s: number, l: number) => `hsl(${h},${s}%,${l}%)`;
const jitter = (r: () => number, h: number, s: number, l: number, dh = 4, ds = 6, dl = 5) =>
  hsl(h + (r() - 0.5) * 2 * dh, s + (r() - 0.5) * 2 * ds, l + (r() - 0.5) * 2 * dl);

/** worn checkerboard linoleum, 4x4 tiles per texture repeat, painted wear and scuffs, soft grout */
export const checkerFloor = () => ctex("lab_checker", 1024, 1024, (g, r) => {
  const n = 4, s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const dark = (i + j) % 2 === 0;
    g.fillStyle = dark ? jitter(r, 205, 30, 26, 3, 5, 3) : jitter(r, 38, 45, 72, 3, 6, 3);
    g.fillRect(i * s, j * s, s, s);
    // painted mottling: big soft blotches (no fine noise)
    for (let k = 0; k < 6; k++) {
      const x = i * s + r() * s, y = j * s + r() * s, rad = 30 + r() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, dark ? "rgba(255,240,220,0.06)" : "rgba(120,80,40,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(i * s, j * s, s, s);
    }
    // a soft bevel: lighter top-left edge, darker bottom-right
    g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(i * s + 6, j * s + 6, s - 12, 8); g.fillRect(i * s + 6, j * s + 6, 8, s - 12);
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(i * s + 6, j * s + s - 14, s - 12, 8); g.fillRect(i * s + s - 14, j * s + 6, 8, s - 12);
  }
  g.strokeStyle = "rgba(25,18,20,0.75)"; g.lineWidth = 6;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  // scuff arcs
  g.lineCap = "round";
  for (let k = 0; k < 14; k++) {
    g.strokeStyle = `rgba(20,15,15,${0.08 + r() * 0.08})`; g.lineWidth = 4 + r() * 5;
    const x = r() * 1024, y = r() * 1024; g.beginPath(); g.arc(x, y, 40 + r() * 90, r() * 6, r() * 6 + 0.8); g.stroke();
  }
});

/** wood planks, warm, with grain lines and plank ends */
export const woodPlanks = (key = "lab_planks", base = 26, l = 34) => ctex(key, 1024, 1024, (g, r) => {
  const rows = 6, h = 1024 / rows;
  for (let j = 0; j < rows; j++) {
    let x = -r() * 300;
    while (x < 1024) {
      const w = 260 + r() * 300, L = l + (r() - 0.5) * 10;
      g.fillStyle = hsl(base + (r() - 0.5) * 6, 55, L); g.fillRect(x, j * h, w, h);
      // grain: long wavy darker strokes
      for (let k = 0; k < 9; k++) {
        g.strokeStyle = `hsla(${base - 4},60%,${L - 12}%,${0.35 + r() * 0.3})`; g.lineWidth = 3 + r() * 3;
        const y0 = j * h + 10 + r() * (h - 20); g.beginPath(); g.moveTo(x, y0);
        for (let t = 0; t <= 1; t += 0.1) g.lineTo(x + t * w, y0 + Math.sin(t * 6 + k) * 4 * r());
        g.stroke();
      }
      // a knot
      if (r() < 0.4) { const kx = x + r() * w, ky = j * h + h / 2; g.strokeStyle = `hsla(${base - 6},60%,${L - 16}%,0.7)`; g.lineWidth = 4;
        for (let q = 1; q < 4; q++) { g.beginPath(); g.ellipse(kx, ky, 10 * q, 5 * q, 0, 0, 7); g.stroke(); } }
      // highlight band on top
      g.fillStyle = "rgba(255,220,170,0.10)"; g.fillRect(x, j * h + 4, w, 10);
      g.fillStyle = "rgba(20,10,5,0.85)"; g.fillRect(x + w - 3, j * h, 6, h);
      x += w;
    }
    g.fillStyle = "rgba(20,10,5,0.9)"; g.fillRect(0, j * h - 3, 1024, 6);
  }
});

/** upper wall: muted teal wallpaper with a damask-ish diamond pattern and vertical stripes */
export const wallpaper = () => ctex("lab_wallpaper", 512, 512, (g, r) => {
  g.fillStyle = "#2f6a6a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(10,40,45,0.35)"; g.fillRect(i * 128 + 54, 0, 20, 512); g.fillStyle = "rgba(200,230,210,0.07)"; g.fillRect(i * 128 + 74, 0, 6, 512); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * 128 + (j % 2) * 64, y = j * 128 + 64;
    g.fillStyle = "rgba(230,200,140,0.22)"; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x + 18, y); g.lineTo(x, y + 34); g.lineTo(x - 18, y); g.closePath(); g.fill();
    g.fillStyle = "rgba(10,40,45,0.3)"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
  }
  // big soft water stains / age
  for (let k = 0; k < 5; k++) { const x = r() * 512, y = r() * 512, rad = 60 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(40,30,10,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
});

/** lower wall: wainscot panels in warm wood */
export const wainscot = () => ctex("lab_wainscot", 1024, 512, (g, r) => {
  g.fillStyle = "#6b3a22"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(40,18,8,${0.25 + r() * 0.3})`; g.lineWidth = 3 + r() * 3; const x = r() * 1024; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 6, 512); g.stroke(); }
  for (let i = 0; i < 4; i++) {
    const x = i * 256 + 28, w = 200, y = 70, h = 380;
    g.fillStyle = "rgba(30,12,5,0.35)"; g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(20,8,3,0.95)"; g.lineWidth = 7; g.strokeRect(x, y, w, h);
    g.strokeStyle = "rgba(255,200,140,0.25)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 6, y + h - 6); g.lineTo(x + 6, y + 6); g.lineTo(x + w - 6, y + 6); g.stroke();
  }
  g.fillStyle = "#4a2414"; g.fillRect(0, 0, 1024, 36); g.fillStyle = "rgba(255,200,140,0.3)"; g.fillRect(0, 30, 1024, 6);
  g.fillStyle = "#2a1208"; g.fillRect(0, 480, 1024, 32);
});

/** red brick wall (for the side wall), individual bricks with tone variation and chipped ones */
export const bricks = () => ctex("lab_bricks", 1024, 1024, (g, r) => {
  g.fillStyle = "#3a2420"; g.fillRect(0, 0, 1024, 1024);
  const bh = 64, bw = 160;
  for (let j = 0; j < 1024 / bh; j++) for (let i = -1; i < 1024 / bw + 1; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh;
    g.fillStyle = jitter(r, 10, 55, 36, 6, 10, 7); g.fillRect(x + 5, y + 5, bw - 10, bh - 10);
    g.fillStyle = "rgba(255,190,150,0.12)"; g.fillRect(x + 5, y + 5, bw - 10, 8);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 5, y + bh - 13, bw - 10, 8);
    if (r() < 0.12) { g.fillStyle = "rgba(20,10,8,0.5)"; g.beginPath(); g.moveTo(x + bw - 30, y + 5); g.lineTo(x + bw - 5, y + 5); g.lineTo(x + bw - 5, y + 26); g.closePath(); g.fill(); }
  }
});

/** acoustic ceiling tiles */
export const ceiling = () => ctex("lab_ceiling", 512, 512, (g, r) => {
  g.fillStyle = "#6a6050"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(80,70,50,${0.1 + r() * 0.1})`; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "#5a5040"; g.lineWidth = 10; g.strokeRect(0, 0, 512, 512);
});

/** vending machine front: glass with rows of snacks (bright wrappers), coil rings, a lit header band, a keypad */
export const vendFront = () => ctex("lab_vend", 1024, 2048, (g, r) => {
  g.fillStyle = "#1a0f2a"; g.fillRect(0, 0, 1024, 2048);
  // glass window area
  const gx = 60, gy = 220, gw = 680, gh = 1460;
  const bg = g.createLinearGradient(0, gy, 0, gy + gh); bg.addColorStop(0, "#2a2048"); bg.addColorStop(1, "#160f2c");
  g.fillStyle = bg; g.fillRect(gx, gy, gw, gh);
  const rows = 6, rh = gh / rows, cols = 5, cw = gw / cols;
  const wraps = ["#d4141e", "#ffa400", "#0a62e0", "#10a040", "#8a14c8", "#f0307a", "#e84a00", "#00a0b8"];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const c = wraps[Math.floor(r() * wraps.length)], x = gx + i * cw + 14, y = gy + j * rh + 30, w = cw - 28, h = rh - 80;
      // three snack packs in depth (front one biggest)
      for (let d = 2; d >= 0; d--) {
        const k = 1 - d * 0.08, ww = w * k, hh = h * k, xx = x + (w - ww) / 2, yy = y + (h - hh) * 0.2 - d * 6;
        g.fillStyle = c; g.beginPath(); g.roundRect(xx, yy, ww, hh, 12); g.fill();
        g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(xx + ww * 0.65, yy + 6, ww * 0.3, hh - 12);
        g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(xx + 8, yy + 8, ww * 0.18, hh - 16);
        g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(xx + ww / 2, yy + hh * 0.45, ww * 0.28, hh * 0.14, 0, 0, 7); g.fill();
        g.lineWidth = 5; g.strokeStyle = "#1a1018"; g.beginPath(); g.roundRect(xx, yy, ww, hh, 12); g.stroke();
      }
      // price tag
      g.fillStyle = "#fff"; g.fillRect(x + w / 2 - 26, gy + (j + 1) * rh - 40, 52, 22);
    }
    // shelf rail
    g.fillStyle = "#5a5a6a"; g.fillRect(gx, gy + (j + 1) * rh - 16, gw, 16); g.fillStyle = "#c8c8d8"; g.fillRect(gx, gy + (j + 1) * rh - 16, gw, 4);
  }
  // glass reflection streaks
  g.fillStyle = "rgba(255,255,255,0.06)";
  g.beginPath(); g.moveTo(gx + 80, gy); g.lineTo(gx + 200, gy); g.lineTo(gx + 40, gy + gh); g.lineTo(gx - 80, gy + gh); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(gx + 260, gy); g.lineTo(gx + 300, gy); g.lineTo(gx + 140, gy + gh); g.lineTo(gx + 100, gy + gh); g.closePath(); g.fill();
  g.strokeStyle = "#0c0814"; g.lineWidth = 16; g.strokeRect(gx, gy, gw, gh);
  // header band
  const hb = g.createLinearGradient(0, 40, 0, 180); hb.addColorStop(0, "#ff4060"); hb.addColorStop(1, "#c01848");
  g.fillStyle = hb; g.beginPath(); g.roundRect(40, 50, 944, 130, 24); g.fill();
  g.fillStyle = "#ffe36a"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(150 + i * 120, 115, 26, 0, 7); g.fill(); }
  // side panel keypad
  g.fillStyle = "#2a2440"; g.fillRect(780, 220, 200, 1460);
  g.fillStyle = "#7cf0ff"; g.fillRect(800, 260, 160, 80);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { g.fillStyle = "#d8d8e8"; g.beginPath(); g.roundRect(805 + i * 52, 400 + j * 60, 42, 44, 8); g.fill(); }
  g.fillStyle = "#101018"; g.fillRect(820, 700, 120, 30); g.fillRect(830, 820, 100, 160);
  // pickup flap
  g.fillStyle = "#0a0610"; g.fillRect(60, 1760, 680, 200); g.fillStyle = "#3a3450"; g.fillRect(80, 1780, 640, 160);
  g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(80, 1780, 640, 20);
});
/** emissive mask for the vending front: glass + header + small screen glow, the rest dark */
export const vendGlow = () => ctex("lab_vendGlow", 256, 512, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#ffffff"; g.fillRect(15, 55, 170, 365);
  g.fillStyle = "#ffffff"; g.fillRect(10, 12, 236, 33);
  g.fillStyle = "#9feaff"; g.fillRect(200, 65, 40, 20);
});

/** night city seen through the window: deep navy sky, skyline with lit windows, a few stars */
export const nightView = () => ctex("lab_night", 1024, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 1024); sk.addColorStop(0, "#071030"); sk.addColorStop(0.55, "#16285e"); sk.addColorStop(0.8, "#3a3f80"); sk.addColorStop(1, "#5a4a8a");
  g.fillStyle = sk; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(220,230,255,${0.4 + r() * 0.6})`; g.beginPath(); g.arc(r() * 1024, r() * 500, 1.5 + r() * 2, 0, 7); g.fill(); }
  // moon
  const mg = g.createRadialGradient(780, 220, 0, 780, 220, 160); mg.addColorStop(0, "rgba(200,220,255,0.5)"); mg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = mg; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#e8f0ff"; g.beginPath(); g.arc(780, 220, 46, 0, 7); g.fill();
  // two skyline layers (far lighter / hazier, near darker)
  for (const [y0, colr, lit, hmax] of [[620, "#2a3270", 0.25, 260], [720, "#121838", 0.45, 360]] as [number, string, number, number][]) {
    let x = 0;
    while (x < 1024) {
      const w = 60 + r() * 120, h = 80 + r() * hmax; g.fillStyle = colr; g.fillRect(x, y0 - h + 200, w, 1024);
      for (let wy = y0 - h + 220; wy < 1000; wy += 28) for (let wx = x + 10; wx < x + w - 12; wx += 22)
        if (r() < lit) { g.fillStyle = r() < 0.7 ? "#ffc860" : "#9fd8ff"; g.fillRect(wx, wy, 10, 14); }
      x += w + 4;
    }
  }
});

/** cork bulletin board with pinned notes (no readable text) */
export const corkBoard = () => ctex("lab_cork", 512, 384, (g, r) => {
  g.fillStyle = "#b07a3e"; g.fillRect(0, 0, 512, 384);
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "70,40,15" : "230,180,110"},0.35)`; g.fillRect(r() * 512, r() * 384, 4, 4); }
  const notes = ["#fff27a", "#ff9ec0", "#9ee6ff", "#ffffff", "#b6ff9a", "#ffd08a"];
  for (let k = 0; k < 9; k++) {
    const x = 30 + r() * 400, y = 30 + r() * 270, w = 70 + r() * 40, h = 60 + r() * 40, a = (r() - 0.5) * 0.3;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a);
    g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
    g.fillStyle = notes[k % notes.length]; g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = "rgba(60,60,90,0.6)"; g.lineWidth = 3; for (let l = 0; l < 4; l++) { g.beginPath(); g.moveTo(-w / 2 + 10, -h / 2 + 18 + l * 12); g.lineTo(w / 2 - 10 - r() * 20, -h / 2 + 18 + l * 12); g.stroke(); }
    g.fillStyle = ["#e23", "#23e", "#2a2"][k % 3]; g.beginPath(); g.arc(0, -h / 2 + 8, 6, 0, 7); g.fill();
    g.restore();
  }
  g.strokeStyle = "#5a3418"; g.lineWidth = 22; g.strokeRect(0, 0, 512, 384);
});

/** a framed poster: abstract shapes (no text) */
export const poster = (seed: number, a: string, b: string, c: string) => ctex("lab_poster" + seed, 256, 360, (g) => {
  const r = rng(seed);
  g.fillStyle = a; g.fillRect(0, 0, 256, 360);
  g.fillStyle = b; g.beginPath(); g.arc(128, 150, 80, 0, 7); g.fill();
  g.fillStyle = c; g.beginPath(); g.moveTo(20, 340); g.lineTo(128, 200 + r() * 30); g.lineTo(236, 340); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.8)"; g.fillRect(40, 30, 176, 14); g.fillRect(70, 52, 116, 8);
  g.strokeStyle = "#1a1210"; g.lineWidth = 16; g.strokeRect(0, 0, 256, 360);
});

/** fridge door with magnets + a child's drawing */
export const fridgeTex = () => ctex("lab_fridge", 512, 1024, (g, r) => {
  const bg = g.createLinearGradient(0, 0, 512, 0); bg.addColorStop(0, "#d8e2e8"); bg.addColorStop(0.7, "#c4d0d8"); bg.addColorStop(1, "#9aa8b4");
  g.fillStyle = bg; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = "#30343c"; g.fillRect(0, 330, 512, 14);
  g.fillStyle = "#606870"; g.fillRect(440, 120, 26, 170); g.fillRect(440, 400, 26, 260);
  const ns = ["#ffef7a", "#ffffff", "#ffb0d0"];
  for (let k = 0; k < 4; k++) { const x = 60 + r() * 300, y = 420 + r() * 400; g.fillStyle = ns[k % 3]; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.3); g.fillRect(-50, -60, 100, 120);
    g.strokeStyle = ["#e23", "#2a6", "#36c"][k % 3]; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.stroke(); g.fillStyle = ["#e23", "#2a6", "#36c", "#fa0"][k]; g.beginPath(); g.arc(0, -55, 9, 0, 7); g.fill(); g.restore(); }
});

/** counter cabinets: doors with panels and knobs */
export const cabinetTex = () => ctex("lab_cabinet", 1024, 512, (g, r) => {
  g.fillStyle = "#8a4a2a"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 50; k++) { g.strokeStyle = `rgba(50,20,8,${0.2 + r() * 0.3})`; g.lineWidth = 3; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(340, y + 8, 680, y - 8, 1024, y + 4); g.stroke(); }
  for (let i = 0; i < 4; i++) {
    const x = i * 256 + 14, w = 228;
    g.strokeStyle = "#2a1006"; g.lineWidth = 8; g.strokeRect(x, 14, w, 484);
    g.strokeStyle = "rgba(255,190,130,0.3)"; g.lineWidth = 5; g.strokeRect(x + 30, 50, w - 60, 410);
    g.fillStyle = "#e8d080"; g.beginPath(); g.arc(i % 2 ? x + 30 : x + w - 30, 90, 12, 0, 7); g.fill(); g.strokeStyle = "#2a1006"; g.lineWidth = 4; g.stroke();
  }
});

/** clock face */
export const clockTex = () => ctex("lab_clock", 256, 256, (g) => {
  g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.fillStyle = "#fbf3dc"; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
  g.fillStyle = "#1a1a1a"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(128 + Math.cos(a) * 92 - 4, 128 + Math.sin(a) * 92 - 4, 8, 8); }
  g.strokeStyle = "#1a1a1a"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 40, 128 - 40); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 10, 128 - 80); g.stroke();
  g.strokeStyle = "#d02020"; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 70, 128 + 30); g.stroke();
});

/** soft round sprite for dust motes / glows */
export const softDot = () => ctex("lab_dot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
export const asLinear = (t: THREE.Texture) => { t.colorSpace = THREE.NoColorSpace; return t; };

/** HD painted wood: boards with per-board tone, long wavy grain, cathedral arches, knots, dark seams and a lit
 *  top edge. `rows` boards across the texture; grain strokes are >= 3 px so they survive mipmapping without crawl. */
export const woodHD = (key: string, h: number, s: number, l: number, rows = 6) => ctex("wood_" + key, 1024, 1024, (g, r) => {
  const bh = 1024 / rows;
  for (let j = 0; j < rows; j++) {
    let x = -r() * 400;
    while (x < 1024) {
      const w = 700 + r() * 700, L = l + (r() - 0.5) * 9, H = h + (r() - 0.5) * 5, y0 = j * bh;
      const bg = g.createLinearGradient(0, y0, 0, y0 + bh); bg.addColorStop(0, hsl(H, s, L + 3)); bg.addColorStop(1, hsl(H, s, L - 4));
      g.fillStyle = bg; g.fillRect(x, y0, w, bh);
      g.save(); g.beginPath(); g.rect(x, y0, w, bh); g.clip();
      // cathedral arches (the classic flat-sawn figure)
      const cx = x + w * (0.3 + r() * 0.4);
      for (let q = 0; q < 7; q++) {
        g.strokeStyle = `hsla(${H - 3},${s + 8}%,${L - 14}%,${0.45 - q * 0.04})`; g.lineWidth = 4;
        const ry = bh * (0.12 + q * 0.06), rx = w * (0.1 + q * 0.07), yc = y0 + bh * 0.5;
        g.beginPath(); g.moveTo(cx - rx * 2.2, yc - ry); g.quadraticCurveTo(cx - rx, yc - ry, cx, yc - ry * 0.2 - q * 2); g.quadraticCurveTo(cx + rx, yc + ry, cx + rx * 2.4, yc + ry); g.stroke();
      }
      // long grain lines
      for (let k = 0; k < 11; k++) {
        const dark = r() < 0.7;
        g.strokeStyle = dark ? `hsla(${H - 4},${s + 6}%,${L - 15}%,${0.3 + r() * 0.35})` : `hsla(${H + 4},${s}%,${L + 12}%,${0.25 + r() * 0.2})`;
        g.lineWidth = 3 + r() * 3;
        const yy = y0 + 8 + r() * (bh - 16), a = 2 + r() * 5, ph = r() * 6;
        g.beginPath(); g.moveTo(x, yy);
        for (let t = 0; t <= 1.001; t += 0.05) g.lineTo(x + t * w, yy + Math.sin(t * 5 + ph) * a);
        g.stroke();
      }
      if (r() < 0.45) { const kx = x + 40 + r() * (w - 80), ky = y0 + bh * (0.3 + r() * 0.4);
        g.fillStyle = hsl(H - 6, s + 10, L - 22); g.beginPath(); g.ellipse(kx, ky, 12, 8, 0, 0, 7); g.fill();
        g.strokeStyle = `hsla(${H - 4},${s}%,${L - 16}%,0.6)`; g.lineWidth = 3; for (let q = 1; q < 4; q++) { g.beginPath(); g.ellipse(kx, ky, 12 + q * 9, 8 + q * 5, 0, 0, 7); g.stroke(); } }
      g.restore();
      g.fillStyle = "rgba(255,230,190,0.16)"; g.fillRect(x, y0 + 5, w, 7);       // lit top edge
      g.fillStyle = "rgba(15,6,2,0.95)"; g.fillRect(x + w - 3, y0, 6, bh);       // board end
      x += w;
    }
    g.fillStyle = "rgba(15,6,2,0.95)"; g.fillRect(0, j * bh - 4, 1024, 8);       // seam
  }
});

// ---------------- round 2: sunlit desert rail yard ----------------
/** warm sand with big soft painted patches and a few pebble dots (>= 4 px) */
export const sandHD = () => ctex("lab_sand", 1024, 1024, (g, r) => {
  g.fillStyle = "#d98a52"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 40; k++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 160; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(240,170,110,0.35)" : "rgba(170,90,60,0.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); }
  // wind ripples: long soft arcs
  for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(150,75,45,${0.12 + r() * 0.1})`; g.lineWidth = 5 + r() * 4; const y = r() * 1024, x = r() * 1024;
    g.beginPath(); g.moveTo(x - 160, y); g.quadraticCurveTo(x, y - 18, x + 160, y); g.stroke(); }
  const pc = ["#8a5a48", "#c8a080", "#f0d0a8", "#7a6a70", "#b0503a"];
  for (let k = 0; k < 260; k++) { g.fillStyle = pc[Math.floor(r() * pc.length)]; const x = r() * 1024, y = r() * 1024, s = 4 + r() * 6;
    g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(60,30,60,0.35)"; g.beginPath(); g.ellipse(x + 2, y + s * 0.6, s, s * 0.35, 0, 0, 7); g.fill(); }
});
/** canyon wall: horizontal strata (red, orange, salmon, rose, cream) with big diagonal brush strokes and erosion grooves */
export const strataHD = () => ctex("lab_strata", 1024, 1024, (g, r) => {
  const bands = ["#c2412e", "#e07a3a", "#d65a32", "#e8907c", "#f0b07a", "#b8382c", "#d97a8c", "#e6a065", "#a8304a"];
  let y = 0;
  while (y < 1024) { const h = 40 + r() * 110; g.fillStyle = bands[Math.floor(r() * bands.length)]; g.fillRect(0, y, 1024, h + 2);
    g.fillStyle = "rgba(255,230,190,0.18)"; g.fillRect(0, y, 1024, 6); g.fillStyle = "rgba(70,20,40,0.28)"; g.fillRect(0, y + h - 8, 1024, 8); y += h; }
  // brush strokes: long diagonal dabs of lighter/darker paint
  for (let k = 0; k < 160; k++) { const x = r() * 1024, yy = r() * 1024, w = 60 + r() * 160, a = -0.35 + r() * 0.2;
    g.save(); g.translate(x, yy); g.rotate(a); g.fillStyle = r() < 0.5 ? "rgba(255,200,150,0.16)" : "rgba(90,25,40,0.2)";
    g.beginPath(); g.ellipse(0, 0, w, 6 + r() * 10, 0, 0, 7); g.fill(); g.restore(); }
  // vertical erosion grooves
  for (let k = 0; k < 26; k++) { const x = r() * 1024; g.strokeStyle = `rgba(80,20,50,${0.18 + r() * 0.15})`; g.lineWidth = 6 + r() * 10;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 30 * (r() - 0.5), 340, x + 40 * (r() - 0.5), 680, x + 20 * (r() - 0.5), 1024); g.stroke(); }
});
/** painted cloud streak (white with lavender underside), alpha */
export const cloudStreak = (seed: number) => ctex("lab_cloud" + seed, 1024, 256, (g) => {
  const r = rng(seed);
  for (let k = 0; k < 14; k++) { const x = 120 + r() * 780, y = 110 + (r() - 0.5) * 60, w = 120 + r() * 220, h = 26 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, "rgba(255,250,246,0.95)"); gr.addColorStop(0.55, "rgba(236,226,250,0.6)"); gr.addColorStop(1, "rgba(200,190,240,0)");
    g.save(); g.translate(x, y); g.scale(1, h / w); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, w, 0, 7); g.fill(); g.restore(); }
  const sh = g.createLinearGradient(0, 100, 0, 200); sh.addColorStop(0, "rgba(160,140,220,0)"); sh.addColorStop(1, "rgba(160,140,220,0.45)");
  g.globalCompositeOperation = "source-atop"; g.fillStyle = sh; g.fillRect(0, 0, 1024, 256);
});
