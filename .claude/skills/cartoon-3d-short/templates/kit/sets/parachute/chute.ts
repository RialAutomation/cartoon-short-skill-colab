// Parachute Fail sets + hero props (all hand-modelled, rounded): warm high SKY over a patchwork of farm fields, the
// skydiving RIG (two-compartment container with an X-ray view: main, reserve, spring pilot chute, closing loop, AAD
// computer + cutter), the TANGLED MAIN, the square RESERVE canopy (ram-air cells), the HANGAR packing set (packing mat,
// rigger table, wall calendar). World units = metres; the cast card stands ~1.7 m tall.
import * as THREE from "three";
import { ctex, rng, cloudHD, CLOUD_DAY, grassHD } from "../../common/paint";
import { std, rbox, cyl, glowTex } from "../elevator/elev";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };

// ============================================================== SKY
export const SKY = { top: "#2c68c0", mid: "#7fb3e6", hor: "#f7d9a2", low: "#e9cf9c" };
/** warm high-altitude sky dome: deep blue overhead -> golden haze at the horizon, soft sun glow */
export const makeSkyDome = (r = 9000) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(SKY.top) }, mid: { value: new THREE.Color(SKY.mid) }, hor: { value: new THREE.Color(SKY.hor) }, low: { value: new THREE.Color(SKY.low) }, sun: { value: V(-0.45, 0.35, -0.82).normalize() } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `uniform vec3 top, mid, hor, low, sun; varying vec3 vD;
      void main(){ float y = vD.y; vec3 c = y > 0.0 ? mix(mix(hor, mid, smoothstep(0.0, 0.22, y)), top, smoothstep(0.2, 0.75, y)) : mix(hor, low, smoothstep(0.0, -0.15, y));
        float s = max(dot(normalize(vD), sun), 0.0); c += vec3(1.0, 0.78, 0.45) * (pow(s, 24.0) * 0.35 + pow(s, 4.0) * 0.12);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
};

/** patchwork farmland seen from the air: green + golden fields in tilted blocks, hedgerows, a winding river, roads,
 *  farm clusters with trees. One big painted texture (no repeats). Fine lines are >= 4 px so they don't shimmer. */
export const farmTex = () => ctex("pf_farm", 2048, 2048, (g, r) => {
  const cols = ["#7aa34a", "#93b552", "#c9a94e", "#d8b85c", "#6f9442", "#b59a48", "#a9b85a", "#88a04c", "#cdb26a", "#7d8f3e", "#e0c070", "#9c8a52"];
  g.fillStyle = "#8aa04c"; g.fillRect(0, 0, 2048, 2048);
  // field blocks in a few rotated grids (farm parcels)
  for (let b = 0; b < 9; b++) {
    const cx = (b % 3) * 700 + 330 + (r() - 0.5) * 120, cy = Math.floor(b / 3) * 700 + 330 + (r() - 0.5) * 120, rot = (r() - 0.5) * 0.5;
    g.save(); g.translate(cx, cy); g.rotate(rot);
    for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) {
      const w = 70 + r() * 70, h = 60 + r() * 80, x = i * 72 + (r() - 0.5) * 6, y = j * 78 + (r() - 0.5) * 6;
      const c = cols[Math.floor(r() * cols.length)]; g.fillStyle = c; g.fillRect(x, y, Math.min(w, 70), Math.min(h, 76));
      if (r() < 0.55) { g.globalAlpha = 0.16; g.strokeStyle = r() < 0.5 ? "#4f6a2a" : "#f0dc98"; g.lineWidth = 3; for (let k = 6; k < 70; k += 9) { g.beginPath(); g.moveTo(x + k, y + 2); g.lineTo(x + k, y + 74); g.stroke(); } g.globalAlpha = 1; }
    }
    // hedgerows between the parcels
    g.strokeStyle = "#4a6a2e"; g.lineWidth = 5; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 72 - 2, -470); g.lineTo(i * 72 - 2, 470); g.stroke(); } for (let j = -6; j <= 6; j += 2) { g.beginPath(); g.moveTo(-440, j * 78 - 2); g.lineTo(440, j * 78 - 2); g.stroke(); }
    g.restore();
  }
  // roads (pale, straight-ish) + the river (winding, blue with a lighter centre)
  g.strokeStyle = "#d9d0bc"; g.lineWidth = 4; for (const [a, b2, c, d] of [[0, 610, 2048, 700], [980, 0, 1080, 2048], [0, 1460, 2048, 1330], [300, 2048, 1700, 0]]) { g.beginPath(); g.moveTo(a, b2); g.lineTo(c, d); g.stroke(); }
  g.lineCap = "round"; g.lineJoin = "round";
  const riv: [number, number][] = []; for (let i = 0; i <= 60; i++) { const y = i / 60 * 2200 - 80; riv.push([1450 + Math.sin(i * 0.33) * 210 + Math.sin(i * 0.11) * 160, y]); }
  for (const [w, c] of [[48, "#5f8a4a"], [34, "#4a86b8"], [16, "#7ab2d8"]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); riv.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  // farm clusters: a few roofs + round tree clumps
  for (let i = 0; i < 70; i++) { const x = r() * 2048, y = r() * 2048; for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#3f6a2c" : "#4f7a34"; g.beginPath(); g.arc(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, 7 + r() * 6, 0, 7); g.fill(); }
    if (i % 2) { g.fillStyle = r() < 0.5 ? "#b8574a" : "#e8e2d4"; g.fillRect(x + 10, y - 6, 12, 9); g.fillStyle = "#8a8a84"; g.fillRect(x - 14, y + 8, 9, 7); } }
  // soft painted light variation over everything
  for (let i = 0; i < 40; i++) { const x = r() * 2048, y = r() * 2048, rad = 150 + r() * 250, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() < 0.5 ? "rgba(255,230,160,0.14)" : "rgba(40,70,30,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
});

export type Sky = { g: THREE.Group; dome: THREE.Mesh; ground: THREE.Mesh; clouds: THREE.Sprite[]; streaks: THREE.Mesh[]; deck: THREE.Sprite[] };
/** the sky set: dome, farmland far below (y = 0), puffy clouds the faller passes (column y 200..1500), a cloud deck */
export const makeSky = (): Sky => {
  const g = new THREE.Group(), dome = makeSkyDome(); g.add(dome);
  const ft = farmTex(); ft.wrapS = ft.wrapT = THREE.ClampToEdgeWrapping; ft.anisotropy = 16;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(7000, 96), new THREE.MeshStandardMaterial({ map: ft, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0); g.add(ground);
  // a darker rim past the painted texture (the far haze hides the edge)
  const rim = new THREE.Mesh(new THREE.RingGeometry(7000, 40000, 96, 1), new THREE.MeshStandardMaterial({ color: "#93a660", roughness: 1 })); rim.rotation.x = -Math.PI / 2; rim.position.y = 0; g.add(rim);
  const R = rng(91), clouds: THREE.Sprite[] = [];
  const cmat = (i: number, op = 1) => new THREE.SpriteMaterial({ map: cloudHD(i % 7 + 1, CLOUD_DAY), transparent: true, depthWrite: false, opacity: op, fog: true });
  // the column of clouds he falls past: kept >= 22 m from the fall line so none ever fills the camera
  for (let i = 0; i < 170; i++) {
    const a = R() * Math.PI * 2, d = 30 + R() * 90, y = 200 + R() * 1260, s = 14 + R() * 26;
    const c = new THREE.Sprite(cmat(i)); c.position.set(Math.cos(a) * d, y, Math.sin(a) * d); c.scale.set(s, s * 0.5, 1); c.userData.base = c.position.clone(); g.add(c); clouds.push(c);
  }
  // far cloud deck, scattered so the fields show between
  const deck: THREE.Sprite[] = [];
  for (let i = 0; i < 46; i++) { const a = R() * Math.PI * 2, d = 400 + R() * 2600, s = 200 + R() * 260; const c = new THREE.Sprite(cmat(i + 3, 0.92)); c.position.set(Math.cos(a) * d, 260 + R() * 160, Math.sin(a) * d); c.scale.set(s, s * 0.45, 1); g.add(c); deck.push(c); }
  // wind streaks (thin, soft, see-through) that race UP past the faller
  const stTex = ctex("pf_streak", 32, 256, (gg) => { const gr = gg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); gg.fillStyle = gr; gg.fillRect(10, 0, 12, 256); });
  const streaks: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.4), new THREE.MeshBasicMaterial({ map: stTex, transparent: true, depthWrite: false, opacity: 0.45, fog: false })); g.add(m); streaks.push(m); }
  return { g, dome, ground, clouds, streaks, deck };
};

// ============================================================== RIG (container on his back) + X-ray
const fabricTex = (key: string, a: string, b: string, n = 6) => ctex("pf_fab" + key, 256, 256, (g) => {
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 256) / n, 0, 256 / n + 1, 256); }
  g.globalAlpha = 0.18; g.strokeStyle = "#000"; g.lineWidth = 3; for (let y = 16; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 170, y - 6, 256, y); g.stroke(); } g.globalAlpha = 1;
});
export const MAIN_A = "#2bb0a8", MAIN_B = "#f4d23c";        // the main canopy: teal + yellow
export const RES_A = "#f2782a", RES_B = "#fbf6ec";          // the reserve: orange + white
const GOLD = new THREE.Color("#ffb347");

/** AAD screen: falling altitude numbers on a small glowing display (digits only, no words) */
export const aadTex = (ft: number) => ctex("pf_aad" + ft, 256, 128, (g) => {
  g.fillStyle = "#1b2a1e"; g.fillRect(0, 0, 256, 128);
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#c8f0b0"); gr.addColorStop(1, "#9cd890"); g.fillStyle = gr; g.fillRect(10, 10, 236, 108);
  g.fillStyle = "#16301a"; g.font = "900 78px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(Math.max(0, Math.round(ft))), 128, 70);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(14, 14, 228, 18);
});

export type RigX = {
  g: THREE.Group; shell: THREE.Group; shellMats: THREE.MeshStandardMaterial[]; edges: THREE.LineSegments; edgeMat: THREE.LineBasicMaterial;
  mainB: THREE.Mesh; resB: THREE.Mesh; mainGlow: THREE.Sprite; resGlow: THREE.Sprite; aadGlow: THREE.Sprite; bladeGlow: THREE.Sprite;
  spring: THREE.Mesh; pc: THREE.Group; loop: THREE.Mesh; loopCut: THREE.Group; aad: THREE.Group; aadScreen: THREE.MeshBasicMaterial; cutter: THREE.Group; blade: THREE.Mesh; flap: THREE.Group;
  setX: (k: number) => void; glow: (part: "main" | "res" | "aad" | "blade", k: number) => void; setAAD: (ft: number, flash: number) => void;
  setLaunch: (spring: number, cut: number, flap: number) => void;
};
/** the container: origin = centre of the pack's back face (against his back), +z = away from his back, +y = up.
 *  Size ~0.42 wide x 0.6 tall x 0.2 deep. setX(0..1) fades the black shell to a see-through X-ray with a soft blue
 *  outline so the contents show. */
export const makeRig = (): RigX => {
  const g = new THREE.Group(), shell = new THREE.Group(); g.add(shell);
  const black = std("#202126", { roughness: 0.75 }), bind = std("#55585f", { roughness: 0.6 }), metal = std("#c8ccd2", { metalness: 0.8, roughness: 0.3 });
  const shellMats = [black, bind];
  const W = 0.42, H = 0.6, D = 0.2;
  rbox(shell, W, 0.34, D, 0.05, black, 0, -0.13, D / 2);                 // main tray (bottom)
  rbox(shell, W * 0.96, 0.25, D * 0.92, 0.05, black, 0, 0.17, D / 2 - 0.005);   // reserve tray (top)
  rbox(shell, W + 0.012, 0.025, D + 0.01, 0.01, bind, 0, 0.035, D / 2);   // binding between the trays
  const flap = new THREE.Group(); flap.position.set(0, 0.295, D); shell.add(flap);   // reserve top flap (hinged at the top back edge)
  rbox(flap, W * 0.9, 0.05, 0.16, 0.02, black, 0, -0.01, -0.08);
  for (const s of [-1, 1]) rbox(shell, 0.07, 0.5, 0.03, 0.015, bind, s * 0.16, 0.0, -0.005);   // padded shoulder straps against his back
             // closing grommet
  shell.traverse((m) => { if ((m as THREE.Mesh).isMesh) { (m as THREE.Mesh).castShadow = true; } });
  // X-ray outline: soft blue edges of the two trays
  const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)); const edgeMat = new THREE.LineBasicMaterial({ color: "#9fd8ff", transparent: true, opacity: 0, fog: false });
  const edges = new THREE.LineSegments(eg, edgeMat); edges.position.set(0, 0.0, D / 2); g.add(edges);
  const ghostM = new THREE.MeshStandardMaterial({ color: "#a8dcff", emissive: new THREE.Color("#5aa8e8"), emissiveIntensity: 0.35, transparent: true, opacity: 0, depthWrite: false, roughness: 0.3, side: THREE.DoubleSide });
  const ghost = rbox(g, W + 0.01, H + 0.01, D + 0.01, 0.05, ghostM, 0, 0, D / 2, false); ghost.renderOrder = 3;
  // contents
  const mainM = new THREE.MeshStandardMaterial({ map: fabricTex("main", MAIN_A, MAIN_B, 8), roughness: 0.8 });
  const resM = new THREE.MeshStandardMaterial({ map: fabricTex("res", RES_A, RES_B, 8), roughness: 0.8 });
  const mainB = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.19, 6, 14), mainM); mainB.rotation.z = Math.PI / 2; mainB.scale.set(1, 1, 0.75); mainB.position.set(0, -0.14, D / 2); g.add(mainB);
  const resB = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.2, 6, 14), resM); resB.rotation.z = Math.PI / 2; resB.scale.set(1, 1, 0.8); resB.position.set(0, 0.12, D / 2); g.add(resB);
  // spring pilot chute: a steel coil + a small round chute on top of it, pressed down on the reserve
  const helix = new THREE.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => { const t = i / 119, a = t * Math.PI * 2 * 7; return V(Math.cos(a) * 0.045, t * 0.1, Math.sin(a) * 0.045); }));
  const spring = new THREE.Mesh(new THREE.TubeGeometry(helix, 220, 0.004, 6, false), std("#d8dce2", { metalness: 0.9, roughness: 0.25, emissive: GOLD, emissiveIntensity: 0 }));
  spring.rotation.x = Math.PI / 2; spring.scale.set(0.8, 0.9, 0.8); spring.position.set(0, 0.2, 0.03); g.add(spring);
  const pc = new THREE.Group(); g.add(pc);
  { const dome = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: fabricTex("pc", "#f6f2ea", RES_A, 6), roughness: 0.8, side: THREE.DoubleSide }));
    dome.rotation.x = Math.PI / 2; pc.add(dome); const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.058, 0.035, 20, 1, true), std("#e8e4dc", { roughness: 0.9, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); mesh.rotation.x = -Math.PI / 2; mesh.position.z = -0.03; pc.add(mesh); }
  pc.userData.home = V(0, 0.2, 0.13);
  // closing loop: a thin cord from the bottom of the reserve tray up through the grommet (holds the flap shut)
  const loopM = std("#e8d070", { roughness: 0.6, emissive: GOLD, emissiveIntensity: 0 });
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0035, 6, 24), loopM); loop.position.set(0, 0.2, 0.195); g.add(loop);
  const loopCut = new THREE.Group(); g.add(loopCut); loopCut.visible = false;   // the two cut ends
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0035, 6, 12, Math.PI * 0.7), loopM); m.rotation.set(0, 0, s > 0 ? 0.2 : Math.PI + 0.2); m.position.copy(loop.position); m.userData.s = s; loopCut.add(m); }
  // the AAD: small black box with a glowing screen, wired up to the cutter sitting on the loop
  const aad = new THREE.Group(); aad.position.set(0.12, 0.02, 0.17); g.add(aad);
  rbox(aad, 0.085, 0.05, 0.022, 0.008, std("#17181c", { roughness: 0.5 }), 0, 0, 0);
  const aadScreen = new THREE.MeshBasicMaterial({ map: aadTex(13000), toneMapped: false, fog: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.033), aadScreen); scr.position.z = 0.0115; aad.add(scr);
  const cutter = new THREE.Group(); cutter.position.copy(loop.position).add(V(0.0, 0.0, 0.0)); g.add(cutter);
  cyl(cutter, 0.009, 0.009, 0.05, std("#2a2b30", { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, 14); cutter.rotation.z = Math.PI / 2;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.024, 0.012), std("#e4e8ee", { metalness: 0.95, roughness: 0.15, emissive: GOLD, emissiveIntensity: 0 })); blade.position.set(0, 0.0, 0.0); cutter.add(blade);
  { const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.12, 0.045, 0.18), V(0.11, 0.12, 0.19), V(0.05, 0.19, 0.2), V(0.02, 0.2, 0.198)]), 20, 0.0028, 5, false), std("#1a1a1a")); g.add(wire); }
  // glows (warm gold, soft)
  const gt = glowTex("pfgold", "rgba(255,226,150,0.95)", "rgba(255,150,40,0.45)");
  const mkGlow = (p: THREE.Vector3, s: number) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, depthTest: false, opacity: 0, fog: false, blending: THREE.AdditiveBlending })); sp.position.copy(p); sp.scale.setScalar(s); sp.renderOrder = 5; g.add(sp); return sp; };
  const mainGlow = mkGlow(V(0, -0.14, D / 2), 0.55), resGlow = mkGlow(V(0, 0.13, D / 2), 0.5), aadGlow = mkGlow(V(0.12, 0.02, 0.17), 0.22), bladeGlow = mkGlow(loop.position.clone(), 0.14);
  const inner = [mainB, resB, spring, pc, loop, aad, cutter];
  const setX = (k: number) => {
    for (const m of shellMats) { m.transparent = k > 0.001; m.opacity = 1 - 0.86 * k; m.depthWrite = k < 0.5; }
    edgeMat.opacity = 0.9 * k; edges.visible = k > 0.01; ghostM.opacity = 0.2 * k; ghost.visible = k > 0.01;
    for (const o of inner) o.visible = k > 0.02 || o === pc && pc.userData.out;
  };
  const glow = (part: "main" | "res" | "aad" | "blade", k: number) => {
    const sp = part === "main" ? mainGlow : part === "res" ? resGlow : part === "aad" ? aadGlow : bladeGlow; (sp.material as THREE.SpriteMaterial).opacity = 0.85 * k; sp.visible = k > 0.01;
    const mm = part === "main" ? mainM : part === "res" ? resM : null; if (mm) { mm.emissive = GOLD; mm.emissiveIntensity = 0.55 * k; }
    if (part === "blade") { (blade.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 * k; loopM.emissiveIntensity = 0.5 * k; }
  };
  const setAAD = (ft: number, flash: number) => { aadScreen.map = aadTex(Math.round(ft / 10) * 10); aadScreen.color.setScalar(1 + 0.6 * flash); };
  const setLaunch = (sp: number, cut: number, fl: number) => {
    // spring: extends as it launches; pc: shoots out along +z
    spring.scale.set(1, 1, 1); spring.scale.y = 1; (spring as THREE.Mesh).scale.set(1, 1 + 4 * sp, 1);
    loop.visible = loop.visible && cut < 0.5; loopCut.visible = cut >= 0.5 && inner[0].visible;
    loopCut.children.forEach((m) => { const s = m.userData.s as number; m.position.copy(loop.position).add(V(s * 0.012 * (cut - 0.5) * 2, -0.01 * (cut - 0.5) * 2, 0.01 * (cut - 0.5))); });
    flap.rotation.x = -1.9 * fl;
  };
  [mainGlow, resGlow, aadGlow, bladeGlow].forEach((s) => (s.visible = false));
  return { g, shell, shellMats, edges, edgeMat, mainB, resB, mainGlow, resGlow, aadGlow, bladeGlow, spring, pc, loop, loopCut, aad, aadScreen, cutter, blade, flap, setX, glow, setAAD, setLaunch };
};

// ============================================================== CANOPIES
/** the square RESERVE canopy (ram-air): 9 inflated cells along an arched span, orange/white, line groups down to two
 *  risers. Local origin = the risers' meeting point (his shoulders); canopy above (+y). open(k): 0 = a bag-sized bundle,
 *  0.35 = lines stretched + a crumpled sock, 1 = fully spread and inflated. */
export const makeReserve = () => {
  const g = new THREE.Group(), N = 9, span = 4.4, chord = 1.75, th = 0.42, R = 3.4;
  const geo = new THREE.BoxGeometry(1, 1, 1, N * 6, 4, 12), base = (geo.attributes.position as THREE.BufferAttribute).array.slice() as Float32Array;
  const col = new Float32Array(base.length), cA = new THREE.Color(RES_A), cB = new THREE.Color(RES_B);
  for (let i = 0; i < base.length / 3; i++) { const s = base[i * 3] + 0.5, cell = Math.min(N - 1, Math.floor(s * N)); const cc = cell % 2 ? cB : cA; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const wing = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 })); wing.castShadow = true;
  const top = new THREE.Group(); g.add(top); top.add(wing);
  const lineM = new THREE.LineBasicMaterial({ color: "#5a5048", transparent: true, opacity: 0.85 });
  const NL = 10, lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NL * 2 * 2 * 3), 3));
  const lines = new THREE.LineSegments(lineGeo, lineM); g.add(lines);
  const slider = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), std("#f4efe4", { side: THREE.DoubleSide, roughness: 0.8 })); slider.rotation.x = -Math.PI / 2; g.add(slider);
  const risers: THREE.Mesh[] = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1, 0.008), std("#1c1c20")); g.add(m); return m; });
  const P = (sp: number, inf: number, x: number, y: number, z: number, wob: number) => {   // box (-0.5..0.5) -> wing surface
    const s = x * 2, c = z + 0.5, arc = sp / R, a = s * arc / 2;
    const foil = Math.pow(Math.sin(Math.PI * Math.min(1, c * 0.85 + 0.08)), 0.7), cellB = 0.75 + 0.25 * Math.abs(Math.sin(N * Math.PI * (s + 1) / 2));
    const thick = th * inf * foil * (y > 0 ? cellB : 0.6), yy = (y > 0 ? 1 : -1) * Math.abs(y) * 2 * thick * 0.5 + 0.1 * foil * inf;
    const rr = R * (sp / span) ** 0, X = Math.sin(a) * (rr - yy), Y = (Math.cos(a) - 1) * rr * 0.9 + Math.cos(a) * yy + wob * Math.sin(s * 3);
    return V(X, Y, (c - 0.5) * chord * (0.4 + 0.6 * inf));
  };
  let H = 3.2;
  const open = (k: number, t = 0) => {
    const spread = ss((k - 0.35) / 0.65), lift = ss(k / 0.4);
    H = 0.5 + 2.7 * lift; top.position.y = H;
    const sp = span * (0.18 + 0.82 * spread), inf = 0.35 + 0.65 * spread, wob = (1 - spread) * 0.12 * Math.sin(t * 9);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = P(sp, inf, base[i * 3], base[i * 3 + 1], base[i * 3 + 2], wob); p.setXYZ(i, v.x, v.y, v.z); }
    p.needsUpdate = true; geo.computeVertexNormals();
    const pos = lineGeo.attributes.position as THREE.BufferAttribute; let j = 0;
    for (let l = 0; l < NL; l++) { const x = l / (NL - 1) - 0.5, s = x < 0 ? -1 : 1; for (const zz of [-0.3, 0.3]) { const a = P(sp, inf, x, -0.5, zz, wob).add(top.position); pos.setXYZ(j++, a.x, a.y, a.z); pos.setXYZ(j++, s * 0.22, 0.45, 0); } }
    pos.needsUpdate = true; lines.visible = k > 0.05;
    slider.position.y = 0.45 + (H - 0.9) * (0.25 + 0.6 * (1 - spread)); slider.scale.setScalar(0.6 + 0.6 * spread); slider.visible = k > 0.2;
    risers.forEach((r, i) => { const s = i ? 1 : -1; r.position.set(s * 0.11, 0.22, 0); r.scale.y = 0.45; r.rotation.z = -s * 0.25; });
    g.visible = k > 0.001;
  };
  open(1);
  return { g, open, top };
};

/** the TANGLED MAIN: a twisted, half-inflated mess of teal/yellow fabric streaming up above him with twisted lines.
 *  Local origin = his shoulders; it streams up +y about 6 m. flap(t) animates the flutter. */
export const makeTangled = () => {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ map: fabricTex("main", MAIN_A, MAIN_B, 8), roughness: 0.75, side: THREE.DoubleSide });
  const pts = (t: number, ph: number) => Array.from({ length: 14 }, (_, i) => { const k = i / 13; return V(Math.sin(k * 5 + t * 7 + ph) * 0.35 * k + Math.sin(ph) * 0.2 * k, 1.6 + k * 4.6, Math.cos(k * 4 + t * 6 + ph) * 0.3 * k); });
  const body = new THREE.Mesh(new THREE.BufferGeometry(), mat); body.castShadow = true; g.add(body);
  const ribbons: THREE.Mesh[] = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); g.add(m); return m; });
  const lob = new THREE.Mesh(new THREE.SphereGeometry(0.6, 18, 12), mat); g.add(lob);
  const lineM = new THREE.LineBasicMaterial({ color: "#4a4440" }); const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(10 * 12 * 2 * 3), 3));
  const lines = new THREE.LineSegments(lgeo, lineM); g.add(lines);
  const risers = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1, 0.008), std("#1c1c20")); g.add(m); return m; });
  const flap = (t: number) => {
    const c = new THREE.CatmullRomCurve3(pts(t, 0));
    const r = (k: number) => 0.18 + 0.32 * Math.sin(k * Math.PI) * (0.8 + 0.2 * Math.sin(t * 14 + k * 9)) + 0.12 * k;
    const tg = new THREE.TubeGeometry(c, 40, 1, 10, false); const p = tg.attributes.position as THREE.BufferAttribute;
    // scale each ring's radius (TubeGeometry radius 1 -> per-ring r) + a twist lump
    const rings = 41, per = 11;
    for (let i = 0; i < rings; i++) { const k = i / (rings - 1), cen = c.getPoint(k); for (let j = 0; j < per; j++) { const idx = i * per + j; const v = V(p.getX(idx), p.getY(idx), p.getZ(idx)).sub(cen); const lump = 1 + 0.22 * Math.sin(j * 2.1 + k * 12 + t * 10); v.multiplyScalar(r(k) * lump); p.setXYZ(idx, cen.x + v.x, cen.y + v.y, cen.z + v.z); } }
    tg.computeVertexNormals(); body.geometry.dispose(); body.geometry = tg;
    const end = c.getPoint(1); lob.position.copy(end).add(V(0.15, 0.25, 0)); lob.scale.set(1 + 0.12 * Math.sin(t * 11), 0.7 + 0.15 * Math.sin(t * 13), 0.8);
    ribbons.forEach((m, i) => { const base = c.getPoint(0.55 + i * 0.15), w = 0.32, L = 1.8 + i * 0.4, seg = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let s = 0; s <= seg; s++) { const k = s / seg, x = base.x + (i - 1) * 0.3 + Math.sin(k * 5 + t * 16 + i * 2) * 0.35 * k, y = base.y + k * L, z = base.z + Math.cos(k * 4 + t * 13 + i) * 0.3 * k;
        pos.push(x - w / 2, y, z, x + w / 2, y, z + 0.05); uv.push(0, k, 1, k); if (s < seg) { const a = s * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals(); m.geometry.dispose(); m.geometry = bg; });
    // lines: 10 lines twisted round each other from the risers up to the bottom of the fabric
    const lp = lgeo.attributes.position as THREE.BufferAttribute; let q = 0; const b0 = c.getPoint(0);
    for (let l = 0; l < 10; l++) { const s = l < 5 ? -1 : 1; let prev = V(s * 0.12, 0.42, 0);
      for (let k = 1; k <= 12; k++) { const u = k / 12, a = u * 7 + l * 0.63, rad = 0.05 + 0.12 * u; const cur = V(s * 0.12 * (1 - u) + b0.x * u + Math.cos(a) * rad * u, 0.42 + (b0.y - 0.42) * u, b0.z * u + Math.sin(a) * rad * u + 0.02 * Math.sin(t * 20 + l));
        lp.setXYZ(q++, prev.x, prev.y, prev.z); lp.setXYZ(q++, cur.x, cur.y, cur.z); prev = cur; } }
    lp.needsUpdate = true;
    risers.forEach((rr, i) => { const s = i ? 1 : -1; rr.position.set(s * 0.1, 0.22, 0); rr.scale.y = 0.45; rr.rotation.z = -s * 0.2; });
  };
  flap(0);
  return { g, flap };
};

// ============================================================== HANGAR (packing floor + rigger table + calendar)
const concreteTex = () => ctex("pf_conc", 1024, 1024, (g, r) => {
  g.fillStyle = "#b9b2a6"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,80,70,0.07)" : "rgba(255,250,240,0.08)"; const s = 2 + r() * 14; g.fillRect(r() * 1024, r() * 1024, s, s); }
  for (let i = 0; i < 18; i++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 140, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(120,105,90,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  g.strokeStyle = "rgba(80,72,64,0.45)"; g.lineWidth = 5; for (const k of [0, 512]) { g.beginPath(); g.moveTo(k + 2, 0); g.lineTo(k + 2, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k + 2); g.lineTo(1024, k + 2); g.stroke(); }
});
const metalWallTex = () => ctex("pf_wall", 512, 512, (g) => {
  g.fillStyle = "#d9d3c4"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, "#c4bead"); gr.addColorStop(0.5, "#ece6d8"); gr.addColorStop(1, "#c4bead"); g.fillStyle = gr; g.fillRect(x, 0, 32, 512); }
  g.fillStyle = "rgba(120,110,95,0.25)"; for (let y = 60; y < 512; y += 128) for (let x = 6; x < 512; x += 32) g.fillRect(x, y, 4, 4);
});
const matTex = () => ctex("pf_mat", 512, 128, (g) => { g.fillStyle = "#3d6fb0"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 4; g.strokeRect(6, 6, 500, 116); g.fillStyle = "rgba(0,0,0,0.06)"; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 2, 128); });
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL"];
const calTex = (i: number) => ctex("pf_cal" + i, 256, 320, (g) => {
  g.fillStyle = "#fbf8f1"; g.fillRect(0, 0, 256, 320); g.fillStyle = i % 2 ? "#3a78c0" : "#d0503a"; g.fillRect(0, 0, 256, 78);
  g.fillStyle = "#ffffff"; g.font = "900 58px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(MONTHS[i], 128, 42);
  g.fillStyle = "#4a4a50"; g.font = "700 22px Arial, sans-serif";
  for (let d = 0; d < 30; d++) { const c = (d + i * 3) % 7, rr = Math.floor((d + i * 3) / 7); g.fillText(String(d + 1), 22 + c * 35, 106 + rr * 42); }
});

export type Hangar = { g: THREE.Group; calPages: THREE.Group[]; resPack: THREE.Group; resFold: THREE.Mesh; seal: THREE.Group; mainFold: THREE.Group; lamps: THREE.Mesh[] };
/** hangar interior. Floor y = 0. Packing mat along x at z = 0 (x -3..2). Rigger table at x = 4.2, z = -0.6 (top y 0.9).
 *  Back wall z = -2.6 with the wall calendar at (4.9, 1.75). Open hangar door on the left (x = -5) with daylight. */
export const makeHangar = (env: THREE.Texture): Hangar => {
  const g = new THREE.Group();
  const ct = concreteTex(); ct.repeat.set(3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.55, envMap: env, envMapIntensity: 0.25 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wt = metalWallTex(); wt.repeat.set(6, 2);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 7), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 })); wall.position.set(0, 3.5, -2.6); wall.receiveShadow = true; g.add(wall);
  const wt2 = metalWallTex().clone(); wt2.repeat.set(3, 2); wt2.needsUpdate = true;
  const wallR = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ map: wt2, roughness: 0.8 })); wallR.rotation.y = -Math.PI / 2; wallR.position.set(7.5, 3.5, 4); g.add(wallR);
  // steel roof trusses + warm pendant lamps
  const steel = std("#8a8e94", { metalness: 0.4, roughness: 0.5 });
  for (let x = -6; x <= 7; x += 3.2) { rbox(g, 0.14, 0.3, 14, 0.03, steel, x, 6.2, 4, false); }
  const lamps: THREE.Mesh[] = [];
  for (const [x, z] of [[-1.5, 0.6], [2.6, 0.2], [5.4, -0.4]]) { cyl(g, 0.008, 0.008, 3.2, std("#2a2a2a"), x, 4.6, z, 6); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), std("#3a5a4a", { roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide })); sh.position.set(x, 3.0, z); g.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshBasicMaterial({ color: "#fff1cf", toneMapped: false })); bulb.position.set(x, 2.93, z); g.add(bulb); lamps.push(bulb);
    const pl = new THREE.PointLight("#ffd9a0", 6, 9, 1.4); pl.position.set(x, 2.7, z); g.add(pl); }
  // big open hangar door on the left: frame + daylight field + sky outside
  const outside = new THREE.Group(); g.add(outside);
  const gt = grassHD(); const gt2 = gt.clone(); gt2.repeat.set(10, 10); gt2.needsUpdate = true;
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: gt2, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(-46, -0.02, 4); outside.add(grass);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(8, 14), new THREE.MeshStandardMaterial({ color: "#a8a49a", roughness: 0.9 })); apron.rotation.x = -Math.PI / 2; apron.position.set(-9, -0.01, 4); outside.add(apron);
  const sky = makeSkyDome(300); outside.add(sky);
  for (let i = 0; i < 6; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudHD(i + 1), transparent: true, depthWrite: false, fog: false })); c.position.set(-120 - i * 12, 26 + (i % 3) * 9, -40 + i * 22); c.scale.set(50, 25, 1); outside.add(c); }
  for (const z of [-2.6, 10.6]) rbox(g, 0.4, 6.4, 0.4, 0.05, std("#c9c2b2"), -5.2, 3.2, z);
  rbox(g, 0.4, 0.8, 13.6, 0.05, std("#c9c2b2"), -5.2, 6.0, 4);
  // PACKING MAT with the MAIN flaked out on it (folds of teal/yellow fabric) + lines to the container
  const mat = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.02, 1.3), new THREE.MeshStandardMaterial({ map: matTex(), roughness: 0.9 })); mat.position.set(-0.6, 0.01, 0.2); mat.receiveShadow = true; g.add(mat);
  const mainFold = new THREE.Group(); g.add(mainFold);
  const fm = new THREE.MeshStandardMaterial({ map: fabricTex("main", MAIN_A, MAIN_B, 8), roughness: 0.75 });
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.3, 4, 12), fm); m.rotation.z = Math.PI / 2; m.scale.set(0.42 - i * 0.03, 1, 1.1 - i * 0.04); m.position.set(-2.2 + i * 0.03, 0.05 + i * 0.045, 0.2); m.castShadow = true; mainFold.add(m); }
  { const lg = new THREE.BufferGeometry(), lp: number[] = []; for (let l = 0; l < 8; l++) lp.push(-1.5, 0.08 + l * 0.01, 0.05 + l * 0.04, 1.2, 0.12, 0.15 + l * 0.01); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3)); mainFold.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#5a5048" }))); }
  const packOnMat = makeRig(); packOnMat.g.rotation.x = -Math.PI / 2; packOnMat.g.position.set(1.45, 0.02, 0.2); packOnMat.g.rotation.z = Math.PI / 2; g.add(packOnMat.g);
  // shot bags (small sand weights) holding the fabric
  for (const x of [-2.6, -1.4]) { rbox(g, 0.22, 0.08, 0.12, 0.03, std("#7a6a50", { roughness: 1 }), x, 0.38, 0.22); }
  // RIGGER TABLE: long wooden top on steel legs, the reserve container open on it + the folded orange/white reserve
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.0), std("#b98a58", { roughness: 0.6 })); top.position.set(4.2, 0.9, -0.6); top.castShadow = top.receiveShadow = true; g.add(top);
  for (const [x, z] of [[-1.2, -0.42], [1.2, -0.42], [-1.2, 0.42], [1.2, 0.42]]) cyl(g, 0.03, 0.03, 0.88, steel, 4.2 + x, 0.44, -0.6 + z, 10);
  const resPack = new THREE.Group(); resPack.position.set(4.2, 0.93, -0.45); g.add(resPack);
  { const rp = makeRig(); rp.g.rotation.x = -Math.PI / 2; rp.g.position.set(0, 0, 0.0); resPack.add(rp.g); resPack.userData.rig = rp; }
  const resFold = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.32, 6, 14), new THREE.MeshStandardMaterial({ map: fabricTex("res", RES_A, RES_B, 8), roughness: 0.8 })); resFold.rotation.z = Math.PI / 2; resFold.scale.set(1, 1, 0.7); resFold.position.set(4.2 - 0.62, 1.02, -0.55); resFold.castShadow = true; g.add(resFold);
  // the seal: a small red thread + a round lead seal, on the reserve flap
  const seal = new THREE.Group(); seal.position.set(4.2, 1.16, -0.4); g.add(seal);
  { const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.01, 16), std("#9aa0a8", { metalness: 0.7, roughness: 0.35 })); disc.rotation.x = Math.PI / 2; seal.add(disc);
    const th = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 5, 16, Math.PI * 1.4), std("#c42a2a")); th.position.y = 0.03; seal.add(th);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), std("#f2e6c8", { side: THREE.DoubleSide })); tag.position.set(0.06, -0.03, 0); tag.rotation.z = 0.3; seal.add(tag); }
  // tools on the table: a pull-up cord, a packing paddle, a lamp, a small sewing kit tin
  rbox(g, 0.35, 0.02, 0.06, 0.01, std("#d8d2c4"), 5.1, 0.94, -0.85); cyl(g, 0.05, 0.05, 0.04, std("#c0392b", { roughness: 0.4 }), 3.3, 0.95, -0.9, 16);
  { const lampG = new THREE.Group(); lampG.position.set(5.2, 0.93, -0.95); g.add(lampG); cyl(lampG, 0.09, 0.1, 0.03, std("#2e4a6a"), 0, 0.015, 0); cyl(lampG, 0.012, 0.012, 0.5, std("#2e4a6a"), 0, 0.27, 0, 8);
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 18, 1, true), std("#2e4a6a", { side: THREE.DoubleSide })); hd.position.set(-0.08, 0.52, 0.04); hd.rotation.z = 0.9; lampG.add(hd); }
  // pegboard + WALL CALENDAR (pages flip up from the top, JAN -> JUL)
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 0.04), std("#c8a878", { roughness: 0.9 })); board.position.set(3.6, 1.9, -2.57); g.add(board);
  for (let i = 0; i < 9; i++) { const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08 + (i % 3) * 0.05, 0.3 + (i % 2) * 0.12, 0.03), std(["#c0392b", "#2e4a6a", "#d4a020", "#555"][i % 4])); tl.position.set(2.7 + i * 0.22, 1.95 + (i % 2) * 0.1, -2.52); g.add(tl); }
  const calPages: THREE.Group[] = [];
  const calBack = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.92, 0.02), std("#5a4632")); calBack.position.set(5.35, 1.8, -2.58); g.add(calBack);
  for (let i = 6; i >= 0; i--) { const pg = new THREE.Group(); pg.position.set(5.35, 2.24, -2.565 + (6 - i) * 0.002); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.84), new THREE.MeshStandardMaterial({ map: calTex(i), roughness: 0.85 })); m.position.y = -0.42; pg.add(m);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.84), std("#ece6d8", { roughness: 0.9 })); bk.rotation.y = Math.PI; bk.position.y = -0.42; pg.add(bk); g.add(pg); calPages[i] = pg; }
  cyl(g, 0.012, 0.012, 0.7, std("#888", { metalness: 0.8 }), 5.35, 2.25, -2.555, 8).rotation.z = Math.PI / 2;
  // shelves of packed rigs along the back wall
  for (let i = 0; i < 4; i++) { rbox(g, 1.6, 0.04, 0.45, 0.01, std("#9a7a52"), -1.6 + i * 0.0, 1.0 + i * 0.55, -2.35); for (let k = 0; k < 3; k++) { const p = makeRig(); p.g.scale.setScalar(0.85); p.g.position.set(-2.1 + k * 0.5, 1.02 + i * 0.55 + 0.26, -2.5); p.g.rotation.y = 0; g.add(p.g); } }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m !== floor) m.castShadow = true; });
  return { g, calPages, resPack, resFold, seal, mainFold, lamps };
};

/** the "fall" altitude in metres used by the sky shots (ground at y = 0) */
export const altAt = (t: number) => 1350 - 34 * t;
export { V, cl, ss };

// ============================================================== WRIST ALTIMETER (skydiving dial 0-12 thousand ft)
export const altDial = () => ctex("pf_altdial", 512, 512, (g) => {
  g.fillStyle = "#1a1b1f"; g.beginPath(); g.arc(256, 256, 252, 0, 7); g.fill();
  g.fillStyle = "#f6f3ea"; g.beginPath(); g.arc(256, 256, 224, 0, 7); g.fill();
  const ang = (v: number) => (v / 12) * Math.PI * 2 - Math.PI / 2;
  g.lineWidth = 26; g.strokeStyle = "#e0432e"; g.beginPath(); g.arc(256, 256, 196, ang(0), ang(3)); g.stroke();   // red zone
  g.strokeStyle = "#f2c230"; g.beginPath(); g.arc(256, 256, 196, ang(3), ang(4.5)); g.stroke();                     // yellow zone
  g.fillStyle = "#1a1b1f"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 52px Arial Black, Arial, sans-serif";
  for (let v = 0; v < 12; v++) { const a = ang(v); g.fillText(String(v), 256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140); }
  g.strokeStyle = "#1a1b1f"; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, l = i % 5 ? 12 : 26; g.lineWidth = i % 5 ? 4 : 8; g.beginPath(); g.moveTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222); g.lineTo(256 + Math.cos(a) * (222 - l), 256 + Math.sin(a) * (222 - l)); g.stroke(); }
});
export const makeAltimeter = () => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.062, 0.03, 32), std("#26272c", { roughness: 0.4, metalness: 0.3 })); body.rotation.x = Math.PI / 2; g.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.056, 40), new THREE.MeshStandardMaterial({ map: altDial(), roughness: 0.5 })); face.position.z = 0.0155; g.add(face);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.056, 40), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2 })); glass.position.z = 0.019; g.add(glass);
  const needle = new THREE.Group(); needle.position.z = 0.017; g.add(needle);
  const nd = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.002), std("#e0432e", { roughness: 0.4 })); nd.position.y = 0.02; needle.add(nd);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 14), std("#1a1b1f")); hub.rotation.x = Math.PI / 2; hub.position.z = 0.018; g.add(hub);
  const set = (kft: number) => { needle.rotation.z = -(kft / 12) * Math.PI * 2; };
  return { g, set };
};
