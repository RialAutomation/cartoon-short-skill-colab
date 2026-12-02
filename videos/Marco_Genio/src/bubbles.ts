// MARCO GENIO - THOUGHT / SPEECH BUBBLES with picture icons (no words on screen): a white cloud bubble with a bold
// outline, little trailing puffs toward the speaker, an icon inside. Billboards facing the camera; pop in with a small
// overshoot, bob gently, pop out. Icons with motion (atom, update bar, tumbleweed, orbit) redraw per quantized state.
import * as THREE from "three";

export type Icon = "chart" | "column" | "dome" | "atom" | "tumble" | "bulb" | "bulbOff" | "galaxy" | "update" | "quest";
const INK = "#1a1418";
const BW = 512, BH = 448;

const cloud = (g: CanvasRenderingContext2D, tail: -1 | 0 | 1) => {
  const blobs: [number, number, number][] = [[256, 200, 150], [140, 210, 96], [372, 210, 96], [190, 120, 92], [322, 120, 92], [256, 96, 86], [180, 290, 80], [332, 290, 80]];
  g.lineJoin = "round";
  for (const pass of [0, 1]) for (const [x, y, r] of blobs) {
    g.beginPath(); g.arc(x, y, pass ? r : r + 9, 0, Math.PI * 2); g.fillStyle = pass ? "#fffdf6" : INK; g.fill();
  }
  if (tail) for (const [i, r] of [[0, 26], [1, 16]] as const) {
    const x = 256 + tail * (150 + i * 56), y = 360 + i * 44;
    g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#fffdf6"; g.fill();
  }
  const sh = g.createRadialGradient(256, 150, 40, 256, 220, 220); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(220,200,170,0.25)");
  g.fillStyle = sh; g.globalCompositeOperation = "source-atop"; g.fillRect(0, 0, BW, BH); g.globalCompositeOperation = "source-over";
};
const ol = (g: CanvasRenderingContext2D, w = 9) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; };

const drawIcon = (g: CanvasRenderingContext2D, icon: Icon, k: number) => {
  const cx = 256, cy = 205;
  ol(g);
  if (icon === "chart") {          // economy: three bars + a rising zig-zag arrow, gold coin
    const bars: [number, number, string][] = [[160, 60, "#5a8acb"], [225, 100, "#5a8acb"], [290, 140, "#5a8acb"]];
    for (const [x, h, c] of bars) { g.fillStyle = c; g.beginPath(); g.roundRect(x, 285 - h, 46, h, 6); g.fill(); g.stroke(); }
    g.lineWidth = 13; g.strokeStyle = "#3aa05a"; g.beginPath(); g.moveTo(150, 230); g.lineTo(215, 190); g.lineTo(255, 215); g.lineTo(345, 130); g.stroke();
    g.fillStyle = "#3aa05a"; g.beginPath(); g.moveTo(370, 105); g.lineTo(322, 118); g.lineTo(358, 152); g.closePath(); g.fill();
    ol(g, 7); g.fillStyle = "#f2c24a"; g.beginPath(); g.arc(372, 260, 28, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#c8902a"; g.lineWidth = 5; g.beginPath(); g.arc(372, 260, 16, 0, 7); g.stroke();
  } else if (icon === "column") {   // philosophy: a Greek column + a rolled scroll
    g.fillStyle = "#efe6d2";
    g.beginPath(); g.rect(190, 100, 110, 24); g.fill(); g.stroke(); g.beginPath(); g.ellipse(190, 112, 18, 16, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(300, 112, 18, 16, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.rect(205, 124, 80, 150); g.fill(); g.stroke();
    ol(g, 5); for (const x of [225, 245, 265]) { g.beginPath(); g.moveTo(x, 132); g.lineTo(x, 266); g.stroke(); }
    ol(g); g.beginPath(); g.rect(185, 274, 120, 22); g.fill(); g.stroke();
    g.fillStyle = "#e8d3a2"; g.beginPath(); g.roundRect(320, 180, 70, 96, 8); g.fill(); g.stroke(); g.beginPath(); g.ellipse(355, 180, 35, 12, 0, 0, 7); g.fill(); g.stroke();
    ol(g, 4); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(332, 205 + i * 16); g.lineTo(378, 205 + i * 16); g.stroke(); }
  } else if (icon === "dome") {     // politics: a parliament with a dome + a flag
    g.fillStyle = "#efe6d2"; g.beginPath(); g.ellipse(256, 170, 62, 58, 0, Math.PI, 0); g.fill(); g.stroke();
    g.beginPath(); g.rect(176, 170, 160, 26); g.fill(); g.stroke(); g.beginPath(); g.rect(140, 196, 232, 90); g.fill(); g.stroke();
    ol(g, 6); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(162 + i * 38, 206); g.lineTo(162 + i * 38, 276); g.stroke(); }
    ol(g); g.beginPath(); g.rect(126, 286, 260, 18); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(256, 112); g.lineTo(256, 60); g.stroke();
    const wv = Math.sin(k * Math.PI * 2) * 6; g.fillStyle = "#c8463c"; g.beginPath(); g.moveTo(258, 62); g.quadraticCurveTo(285, 56 + wv, 310, 66); g.lineTo(310, 92); g.quadraticCurveTo(285, 82 - wv, 258, 88); g.closePath(); g.fill(); ol(g, 5); g.stroke();
  } else if (icon === "atom") {     // quantum physics: a glowing nucleus + three orbits with electrons going round
    const glow = g.createRadialGradient(cx, cy, 6, cx, cy, 120); glow.addColorStop(0, "rgba(255,214,120,0.75)"); glow.addColorStop(1, "rgba(255,214,120,0)"); g.fillStyle = glow; g.fillRect(cx - 130, cy - 130, 260, 260);
    ol(g, 8);
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; g.strokeStyle = "#3a6aa8"; g.beginPath(); g.ellipse(cx, cy, 118, 42, a, 0, 7); g.stroke(); }
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3, ph = k * Math.PI * 2 + i * 2.1, ex = Math.cos(ph) * 118, ey = Math.sin(ph) * 42;
      const x = cx + ex * Math.cos(a) - ey * Math.sin(a), y = cy + ex * Math.sin(a) + ey * Math.cos(a); ol(g, 6); g.fillStyle = "#5ab0e8"; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.stroke(); }
    ol(g, 7); g.fillStyle = "#e8603a"; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(cx - 9, cy - 10, 9, 0, 7); g.fill();
  } else if (icon === "tumble") {   // an empty head: a tumbleweed rolling across an empty bubble + a little dust
    const x = 130 + k * 250, rot = k * Math.PI * 4;
    g.strokeStyle = "rgba(150,120,80,0.35)"; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - 60 - i * 26, 282 - i * 4); g.lineTo(x - 40 - i * 26, 282 - i * 4); g.stroke(); }
    g.save(); g.translate(x, 245); g.rotate(rot); g.strokeStyle = "#8a6a3a"; g.lineWidth = 6;
    for (let i = 0; i < 14; i++) { const a = i * 0.9; g.beginPath(); g.ellipse(0, 0, 44 - (i % 3) * 8, 26 + (i % 4) * 5, a, 0, Math.PI * 1.6); g.stroke(); }
    g.restore();
    g.strokeStyle = "rgba(120,100,80,0.5)"; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 292); g.lineTo(392, 292); g.stroke();
  } else if (icon === "bulb" || icon === "bulbOff") {   // genius (lit, glowing) / idiot (off, grey)
    const on = icon === "bulb";
    if (on) { const glow = g.createRadialGradient(cx, cy - 20, 10, cx, cy - 20, 150); glow.addColorStop(0, `rgba(255,220,120,${0.7 + 0.2 * Math.sin(k * 6.28)})`); glow.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = glow; g.fillRect(cx - 160, cy - 170, 320, 320);
      ol(g, 7); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; if (Math.sin(a) > 0.6) continue; g.strokeStyle = "#f0b030"; g.beginPath(); g.moveTo(cx + Math.cos(a) * 96, cy - 30 + Math.sin(a) * 96); g.lineTo(cx + Math.cos(a) * 124, cy - 30 + Math.sin(a) * 124); g.stroke(); } }
    ol(g); g.fillStyle = on ? "#ffe680" : "#b8b8b4"; g.beginPath(); g.arc(cx, cy - 30, 70, Math.PI * 0.78, Math.PI * 2.22); g.lineTo(cx + 30, cy + 70); g.lineTo(cx - 30, cy + 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#9a9aa0"; g.beginPath(); g.roundRect(cx - 34, cy + 70, 68, 44, 8); g.fill(); g.stroke(); ol(g, 5); g.beginPath(); g.moveTo(cx - 34, cy + 85); g.lineTo(cx + 34, cy + 85); g.moveTo(cx - 34, cy + 100); g.lineTo(cx + 34, cy + 100); g.stroke();
    g.strokeStyle = on ? "#e08a20" : "#6a6a6a"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 18, cy + 64); g.lineTo(cx - 10, cy - 20); g.lineTo(cx, cy); g.lineTo(cx + 10, cy - 20); g.lineTo(cx + 18, cy + 64); g.stroke();
    if (!on) { g.strokeStyle = "#5a5a5a"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 28, cy - 70); g.lineTo(cx + 12, cy - 46); g.lineTo(cx + 30, cy - 34); g.lineTo(cx + 14, cy - 10); g.stroke(); }
    if (on) { g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(cx - 26, cy - 58, 14, 22, -0.5, 0, 7); g.fill(); }
  } else if (icon === "galaxy") {   // the universe: a ringed planet, a small moon going round, stars
    g.fillStyle = "#1f2c58"; g.beginPath(); g.arc(cx, cy + 10, 128, 0, 7); g.fill(); ol(g, 8); g.stroke();
    for (let i = 0; i < 16; i++) { const a = i * 2.39, r = 40 + ((i * 37) % 80); g.fillStyle = `rgba(255,248,220,${0.6 + 0.4 * Math.sin(k * 6.28 * 2 + i)})`; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + 10 + Math.sin(a) * r, 3 + (i % 3), 0, 7); g.fill(); }
    ol(g, 7); g.fillStyle = "#e8a050"; g.beginPath(); g.arc(cx - 10, cy + 10, 46, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "#f2d090"; g.lineWidth = 9; g.beginPath(); g.ellipse(cx - 10, cy + 10, 88, 22, -0.35, 0.15, Math.PI - 0.15); g.stroke();
    const a = k * Math.PI * 2; ol(g, 6); g.fillStyle = "#d8dce2"; g.beginPath(); g.arc(cx - 10 + Math.cos(a) * 100, cy + 10 + Math.sin(a) * 60, 14, 0, 7); g.fill(); g.stroke();
  } else if (icon === "update") {   // "the update": circling arrows + a progress bar filling up
    const rot = k * Math.PI * 4; g.save(); g.translate(cx, cy - 30); g.rotate(rot);
    g.strokeStyle = "#3a8ad8"; g.lineWidth = 18; g.lineCap = "round";
    for (const s of [0, Math.PI]) { g.beginPath(); g.arc(0, 0, 62, s + 0.3, s + 2.6); g.stroke(); const ex = Math.cos(s + 2.6) * 62, ey = Math.sin(s + 2.6) * 62;
      g.fillStyle = "#3a8ad8"; g.beginPath(); g.moveTo(ex + Math.cos(s + 2.6 - 1.57) * 0 - 18 * Math.sin(s + 2.6), ey + 18 * Math.cos(s + 2.6)); g.lineTo(ex + 22 * Math.cos(s + 2.6 + 1.57) + 20 * Math.cos(s + 2.6), ey + 22 * Math.sin(s + 2.6 + 1.57) + 20 * Math.sin(s + 2.6)); g.lineTo(ex + 18 * Math.sin(s + 2.6), ey - 18 * Math.cos(s + 2.6)); g.closePath(); g.fill(); }
    g.restore();
    ol(g, 7); g.fillStyle = "#f4f0e6"; g.beginPath(); g.roundRect(146, 262, 220, 34, 17); g.fill(); g.stroke();
    g.fillStyle = "#3aa05a"; g.beginPath(); g.roundRect(152, 268, Math.max(20, 208 * Math.min(1, k)), 22, 11); g.fill();
  } else if (icon === "quest") {    // confusion: three wobbling question marks
    g.font = "bold 130px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const marks: [number, number, number, string][] = [[160, 230, -0.3, "#e8603a"], [256, 190, 0.05, "#3a6aa8"], [352, 230, 0.3, "#3aa05a"]];
    marks.forEach(([x, y, a, c], i) => { g.save(); g.translate(x, y + Math.sin(k * 6.28 + i * 2) * 10); g.rotate(a + Math.sin(k * 6.28 + i) * 0.15); g.lineWidth = 12; g.strokeStyle = INK; g.strokeText("?", 0, 0); g.fillStyle = c; g.fillText("?", 0, 0); g.restore(); });
  }
};

const CACHE = new Map<string, THREE.CanvasTexture>();
const tex = (icon: Icon, tail: -1 | 0 | 1, k: number) => {
  const kq = Math.round(k * 24) / 24, key = `${icon}_${tail}_${kq}`;
  let t = CACHE.get(key); if (t) return t;
  if (CACHE.size > 160) { const [k0, old] = CACHE.entries().next().value as [string, THREE.CanvasTexture]; CACHE.delete(k0); old.dispose(); }
  const c = document.createElement("canvas"); c.width = BW; c.height = BH; const g = c.getContext("2d")!;
  cloud(g, tail); drawIcon(g, icon, kq);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; CACHE.set(key, t); return t;
};

export class Bubble {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, color: "#f4ecdc" });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42 * BH / BW), this.mat); this.mesh.renderOrder = 5; this.mesh.visible = false; parent.add(this.mesh);
  }
  /** show at world `pos` (centre), size s, pop state 0..1 (0 hidden), icon animation k */
  set(cam: THREE.Camera, pos: THREE.Vector3, pop: number, icon: Icon, tail: -1 | 0 | 1, k: number, s = 1) {
    if (pop <= 0.001) { this.mesh.visible = false; return; }
    this.mesh.visible = true; this.mat.map = tex(icon, tail, k); this.mat.needsUpdate = true;
    const over = pop < 1 ? Math.sin(pop * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1;   // small overshoot on the way in
    this.mesh.position.copy(pos); this.mesh.quaternion.copy(cam.quaternion); this.mesh.scale.setScalar(Math.max(0.01, s * Math.min(1.12, over * 1.0)));
  }
}
