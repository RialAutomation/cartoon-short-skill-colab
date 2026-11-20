// The Dye Pack - hand-built hero props (warm storybook look, Teleport Heist renderer). Units: metres, +y up.
// - makeStack: a banded stack of $20s. kind "dye" = the DYE PACK (real top + bottom bills, a cut-out middle holding a thin
//   flexible pouch with a flat BATTERY, a tiny RADIO board + antenna + LED, and the sealed DYE packet); kind "gps" = the GPS
//   TRACKER stack (thin black chip with a blinking blue-white light). explode(e, lift, split), setGlow(part, k), xray(k), led(k).
// - makeDrawer (wood cash drawer + the MAGNETIC PLATE, steel with a brass rim), makeDoorframe (wood-and-brass doorframe with the
//   hidden TRANSMITTER, see-through jamb), makeRings (soft gold signal rings), makeBankerLamp, makeNavyDuffel (+ hot / stain),
//   makeBagInside (the inside of the duffel: macro world), makeDash (police dashboard with a live map screen), makeSmoke (red
//   smoke / dye puffs), makeMitten (the teller's black mitten hand + stick arm for close-ups).
import * as THREE from "three";
import { V, std, mesh, roundedBox, glow, signTex, rnd } from "./world";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const GOLD = new THREE.Color("#ffb44a");

// =============================================================== textures
const bill = (x: CanvasRenderingContext2D, w: number, h: number) => {
  x.fillStyle = "#d9dfc6"; x.fillRect(0, 0, w, h);
  const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6); g.addColorStop(0, "rgba(255,255,240,0.35)"); g.addColorStop(1, "rgba(120,140,100,0.25)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#4f7046"; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 3; x.strokeRect(24, 24, w - 48, h - 48);
  x.fillStyle = "#b4c19c"; x.beginPath(); x.ellipse(w / 2, h / 2, 54, 72, 0, 0, 7); x.fill(); x.strokeStyle = "#4a6640"; x.lineWidth = 5; x.stroke();
  x.fillStyle = "#7a8a62"; x.beginPath(); x.ellipse(w / 2, h / 2 - 10, 24, 30, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(w / 2, h / 2 + 50, 44, 26, 0, Math.PI, 0); x.fill();
  x.fillStyle = "#3f5e38"; x.font = "bold 58px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText("20", 72, 62); x.fillText("20", w - 72, h - 58); x.font = "bold 40px Georgia, serif"; x.fillText("20", w - 66, 56); x.fillText("20", 64, h - 54);
  x.fillStyle = "rgba(63,94,56,0.35)"; for (let i = 0; i < 7; i++) x.fillRect(w * 0.66, 80 + i * 11, 70, 4);
  for (let i = 0; i < 7; i++) x.fillRect(w * 0.2, 80 + i * 11, 60, 4);
};
export type DT = ReturnType<typeof dyeTex>;
/** REAL current-design $20 (Series 2006 scans, public domain, 512 px) on every 3D bill; dye-stained = the same note soaked red */
export const CUR: { front: HTMLImageElement | null; back: HTMLImageElement | null } = { front: null, back: null };
const noteTex = (img: HTMLImageElement | null, red: boolean, seed: number) => signTex(512, 218, (x, w, h) => {
  if (img) x.drawImage(img, 0, 0, w, h); else { x.fillStyle = "#d9dfc6"; x.fillRect(0, 0, w, h); }
  let s2 = seed; const r = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
  // handled paper: a soft centre fold, slight grime at the edges
  const g = x.createLinearGradient(w * 0.48, 0, w * 0.52, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(90,80,60,0.10)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const v = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(80,70,50,0.12)"); x.fillStyle = v; x.fillRect(0, 0, w, h);
  if (red) { x.globalCompositeOperation = "multiply";
    for (let i = 0; i < 16; i++) { const px = r() * w, py = r() * h, rr = 40 + r() * 140; const gg = x.createRadialGradient(px, py, 0, px, py, rr); gg.addColorStop(0, "rgba(205,30,40,0.95)"); gg.addColorStop(0.6, "rgba(220,60,70,0.7)"); gg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gg; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    x.fillStyle = "rgba(235,120,120,0.55)"; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "source-over"; }
});
export const dyeTex = () => {
  const b20 = noteTex(CUR.front, false, 7), b20back = noteTex(CUR.back, false, 9);
  const b20red = noteTex(CUR.front, true, 11), b20backRed = noteTex(CUR.back, true, 13);
  // paper edges of a stack: many thin off-white sheets, faint green print showing at the edge, slightly uneven
  const edge = signTex(256, 128, (x, w, h) => { let s3 = 5; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 64; i++) { const c = 225 + Math.floor(r() * 18); x.fillStyle = `rgb(${c - 8},${c},${c - 14})`; x.fillRect(0, i * 2, w, 2); if (r() < 0.4) { x.fillStyle = "rgba(90,120,80,0.18)"; x.fillRect(0, i * 2 + 1, w, 1); } } });
  // the real currency strap for 100 x $20 = $2000: violet paper band
  const band = signTex(256, 64, (x, w, h) => { x.fillStyle = "#8c5fb0"; x.fillRect(0, 0, w, h); x.fillStyle = "#6a4088"; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5);
    x.fillStyle = "#f4eefa"; x.font = "bold 30px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("$2000", w / 2, h / 2 + 2); });
  const pcb = signTex(256, 256, (x, w, h) => { x.fillStyle = "#2f7a46"; x.fillRect(0, 0, w, h); x.strokeStyle = "#e0b04a"; x.lineWidth = 5; x.lineCap = "round";
    for (const [a, b, c, d] of [[20, 40, 120, 40], [120, 40, 160, 90], [20, 120, 90, 120], [90, 120, 110, 160], [140, 200, 236, 200], [180, 30, 180, 150], [40, 220, 120, 220], [200, 60, 236, 60]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
    x.fillStyle = "#e0b04a"; for (const [a, b] of [[20, 40], [160, 90], [20, 120], [110, 160], [140, 200], [236, 200], [180, 30], [180, 150], [40, 220], [120, 220], [236, 60]]) { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); }
    x.strokeStyle = "rgba(255,255,255,0.12)"; x.lineWidth = 2; x.strokeRect(6, 6, w - 12, h - 12); });
  const navy = signTex(512, 512, (x, w, h) => { x.fillStyle = "#26365c"; x.fillRect(0, 0, w, h); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < w; i += 4) { x.fillStyle = `rgba(10,16,34,${0.12 + r() * 0.1})`; x.fillRect(i, 0, 2, h); x.fillStyle = `rgba(120,140,190,${0.05 + r() * 0.05})`; x.fillRect(0, i, w, 2); }
    for (let i = 0; i < 40; i++) { const px = r() * w, py = r() * h, rr = 30 + r() * 80; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, r() > 0.5 ? "rgba(60,80,130,0.18)" : "rgba(10,14,30,0.2)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } });
  navy.wrapS = navy.wrapT = THREE.RepeatWrapping;
  const leather = signTex(256, 256, (x, w, h) => { x.fillStyle = "#7a4a2a"; x.fillRect(0, 0, w, h); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 400; i++) { x.fillStyle = r() > 0.5 ? "rgba(160,100,60,0.2)" : "rgba(40,20,10,0.2)"; x.fillRect(r() * w, r() * h, 3, 3); } x.strokeStyle = "#e8c890"; x.setLineDash([8, 6]); x.lineWidth = 3; x.strokeRect(10, 10, w - 20, h - 20); });
  return { b20, b20back, b20red, b20backRed, edge, band, pcb, navy, leather };
};

// =============================================================== the stacks
const L = 0.156, Wd = 0.066, TH = 0.0011, NS = 6;
export type Part = "bills" | "middle" | "pack" | "battery" | "radio" | "dye" | "chip";
export const makeStack = (T: DT, kind: "dye" | "gps") => {
  const g = new THREE.Group();
  const glowMat = (m: THREE.MeshStandardMaterial) => { m.emissive = new THREE.Color("#000000"); return m; };
  const sheetMat = glowMat(std({ map: T.b20, roughness: 0.82 })), backMat = glowMat(std({ map: T.b20back, roughness: 0.82 })), edgeMat = glowMat(std({ map: T.edge, roughness: 0.85 }));
  const sheetMats = [edgeMat, edgeMat, sheetMat, backMat, edgeMat, edgeMat];
  const outer: THREE.MeshStandardMaterial[] = [sheetMat, backMat, edgeMat];
  const top: THREE.Mesh[] = [], bot: THREE.Mesh[] = [];
  const sheetGeo = new THREE.BoxGeometry(L, TH, Wd, 10, 1, 4); { const pa = sheetGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const u = pa.getX(i) / (L / 2), w2 = pa.getZ(i) / (Wd / 2); pa.setY(i, pa.getY(i) + 0.0011 * u * u + 0.0004 * w2 * w2); } sheetGeo.computeVertexNormals(); }   // a slight curl
  for (let i = 0; i < NS; i++) { const b = mesh(sheetGeo, sheetMats as unknown as THREE.Material); b.position.y = TH * (i + 0.5); g.add(b); bot.push(b); }
  // the cut-out middle (a frame of glued bills round a pocket) - same paper look from outside
  const MY0 = NS * TH, MH = 0.01, IN = { l: 0.124, w: 0.05 };
  const mid = new THREE.Group(); mid.position.y = MY0 + MH / 2; g.add(mid);
  const frameTop = glowMat(std({ color: "#d3dac0", roughness: 0.85 })), frameEdge = glowMat(std({ map: T.edge, roughness: 0.85 })); outer.push(frameTop, frameEdge);
  const fm = [frameEdge, frameEdge, frameTop, frameTop, frameEdge, frameEdge] as unknown as THREE.Material;
  frameTop.map = T.b20; frameTop.color.set("#ffffff");
  for (const [w, d, x, z] of [[L, (Wd - IN.w) / 2, 0, (Wd + IN.w) / 4], [L, (Wd - IN.w) / 2, 0, -(Wd + IN.w) / 4], [(L - IN.l) / 2, IN.w, (L + IN.l) / 4, 0], [(L - IN.l) / 2, IN.w, -(L + IN.l) / 4, 0]] as number[][]) {
    const geo = new THREE.BoxGeometry(w, MH, d); const pa = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute, nr = geo.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) if (Math.abs(nr.getY(i)) > 0.5) uv.setXY(i, (pa.getX(i) + x) / L + 0.5, 0.5 - (pa.getZ(i) + z) / Wd);
    const b = mesh(geo, fm); b.position.set(x, 0, z); mid.add(b); }
  const floor = mesh(new THREE.PlaneGeometry(IN.l, IN.w), std({ color: "#8a8f80", roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -MH / 2 + 0.0004; mid.add(floor);
  const TY0 = MY0 + MH;
  for (let i = 0; i < NS; i++) { const b = mesh(sheetGeo, sheetMats as unknown as THREE.Material); b.position.y = TY0 + TH * (i + 0.5); g.add(b); top.push(b); }
  const H = TY0 + NS * TH;
  // the paper band (slides off when the stack is pulled apart)
  const bandM = std({ map: T.band, roughness: 0.7 }); outer.push(bandM);
  const band = new THREE.Group(); g.add(band);
  for (const [w, h, d, y, z] of [[0.032, 0.0006, Wd + 0.002, H + 0.0003, 0], [0.032, 0.0006, Wd + 0.002, -0.0003, 0], [0.032, H + 0.0012, 0.0006, H / 2, Wd / 2 + 0.0004], [0.032, H + 0.0012, 0.0006, H / 2, -Wd / 2 - 0.0004]] as number[][]) {
    const b = mesh(new THREE.BoxGeometry(w, h, d), bandM); b.position.set(0, y, z); band.add(b); }
  // ---- contents
  const pack = new THREE.Group(); pack.position.y = MY0 + MH / 2; g.add(pack);
  const parts: Record<string, { o: THREE.Object3D; m: THREE.MeshStandardMaterial[]; halo: THREE.Sprite }> = {};
  const addPart = (name: Part, o: THREE.Object3D, m: THREE.MeshStandardMaterial[], haloS: number, haloAt = V(0, 0, 0)) => { const h = glow("#ffc46a", haloS, 0); h.position.copy(haloAt); o.add(h); parts[name] = { o, m, halo: h }; };
  addPart("bills", g, [sheetMat, edgeMat], 0.0001);
  addPart("middle", mid, [frameTop, frameEdge], 0.12);
  const ledM = std({ color: "#5a1414", emissive: "#ff3a2a", emissiveIntensity: 0, roughness: 0.3 }), ledHalo = glow("#ff5040", 0.03, 0);
  let lidPivot: THREE.Group | null = null, battery: THREE.Group | null = null, radio: THREE.Group | null = null, dye: THREE.Group | null = null;
  const blue = std({ color: "#c8e4ff", emissive: "#a8d8ff", emissiveIntensity: 0, roughness: 0.3 }), blueHalo = glow("#bfe2ff", 0.03, 0);
  if (kind === "dye") {
    const pouchM = glowMat(std({ color: "#3c3e44", roughness: 0.75 })), lidM = glowMat(std({ color: "#4a4c52", roughness: 0.7 }));
    const tray = mesh(roundedBox(0.112, 0.0034, 0.044, 0.0012, 3), pouchM); tray.position.y = -0.0026; pack.add(tray);
    for (const s of [-1, 1]) { const lip = mesh(roundedBox(0.112, 0.003, 0.003, 0.001, 2), pouchM); lip.position.set(0, -0.0006, s * 0.0205); pack.add(lip); }
    lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.0012, -0.022); pack.add(lidPivot);
    const lid = mesh(roundedBox(0.112, 0.0022, 0.044, 0.001, 3), lidM); lid.position.set(0, 0.0011, 0.022); lidPivot.add(lid);
    addPart("pack", pack, [pouchM, lidM], 0.1, V(0, 0.004, 0));
    battery = new THREE.Group(); battery.position.set(-0.034, 0, 0); pack.add(battery);
    const batM = glowMat(std({ color: "#c4c8ce", metalness: 0.55, roughness: 0.3 }));
    const bb = mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.03, 20), batM); bb.rotation.z = Math.PI / 2; battery.add(bb);                                      // a small cylindrical cell
    const sleeve = mesh(new THREE.CylinderGeometry(0.00425, 0.00425, 0.016, 20), std({ color: "#2a2a2e", roughness: 0.5 })); sleeve.rotation.z = Math.PI / 2; sleeve.position.x = -0.004; battery.add(sleeve);
    const nub = mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.002, 12), batM); nub.rotation.z = Math.PI / 2; nub.position.x = 0.016; battery.add(nub);
    for (const sgn of [-1, 1]) { const w2 = mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 0.012, 6), std({ color: sgn < 0 ? "#1a1a1a" : "#b0201c" })); w2.rotation.x = Math.PI / 2; w2.position.set(0.012 * sgn, 0, 0.007); battery.add(w2); }
    addPart("battery", battery, [batM], 0.05);
    radio = new THREE.Group(); radio.position.set(0.004, -0.0003, 0); pack.add(radio);
    const pcbT = T.pcb.clone(); pcbT.wrapS = pcbT.wrapT = THREE.RepeatWrapping; pcbT.repeat.set(31, 36); pcbT.offset.set(0.5, 0.5); pcbT.needsUpdate = true; const pcbM = glowMat(std({ map: pcbT, roughness: 0.6 }));
    const pb = mesh(roundedBox(0.032, 0.0014, 0.028, 0.0005, 2), pcbM); radio.add(pb);
    const chip = mesh(roundedBox(0.011, 0.0018, 0.009, 0.0004, 2), std({ color: "#1c1c20", roughness: 0.4 })); chip.position.set(-0.004, 0.0014, 0.002); radio.add(chip);
    const cap = mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.003, 10), std({ color: "#2a2a30" })); cap.position.set(0.008, 0.0018, -0.007); radio.add(cap);
    for (const [cx, cz, w2, d2] of [[0.008, 0.004, 0.006, 0.005], [-0.011, -0.008, 0.004, 0.004], [0.002, -0.009, 0.005, 0.003]]) { const c2 = mesh(roundedBox(w2, 0.0012, d2, 0.0003, 2), std({ color: "#18181c", roughness: 0.4 })); c2.position.set(cx, 0.0012, cz); radio.add(c2); }
    for (let k = 0; k < 4; k++) { const rs = mesh(new THREE.BoxGeometry(0.003, 0.0008, 0.0012), std({ color: "#c8a878" })); rs.position.set(-0.012 + k * 0.004, 0.0009, 0.011); radio.add(rs); }
    const led = mesh(new THREE.SphereGeometry(0.0028, 10, 8), ledM); led.position.set(0.012, 0.0016, 0.009); radio.add(led); ledHalo.position.copy(led.position); radio.add(ledHalo);
    const antM = glowMat(std({ color: "#c88a3a", metalness: 0.5, roughness: 0.35 }));
    const ant = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.015, 0.0008, -0.01), V(0.024, 0.001, -0.016), V(0.036, 0.001, -0.016), V(0.05, 0.001, -0.012)]), 20, 0.0007, 6), antM); radio.add(ant);
    const tip = mesh(new THREE.SphereGeometry(0.0013, 8, 6), antM); tip.position.set(0.05, 0.001, -0.012); radio.add(tip);
    addPart("radio", radio, [pcbM, antM], 0.05);
    dye = new THREE.Group(); dye.position.set(0.038, 0, 0); pack.add(dye);
    const dyeM = glowMat(std({ color: "#a8323a", roughness: 0.45 }));
    const dp = mesh(roundedBox(0.03, 0.0036, 0.034, 0.0014, 3), dyeM); dye.add(dp);
    const seam = mesh(new THREE.BoxGeometry(0.031, 0.0008, 0.0015), std({ color: "#7a1e24" })); seam.position.set(0, 0.0016, 0.012); dye.add(seam);
    addPart("dye", dye, [dyeM], 0.05);
  } else {
    const chipM = glowMat(std({ color: "#1e2026", roughness: 0.5 }));
    const c = mesh(roundedBox(0.05, 0.0034, 0.026, 0.0012, 3), chipM); c.position.y = -0.0014; pack.add(c);
    const patch = mesh(roundedBox(0.014, 0.0012, 0.014, 0.0004, 2), std({ color: "#c8a050", metalness: 0.4, roughness: 0.4 })); patch.position.set(-0.012, 0.0006, 0); pack.add(patch);
    const l = mesh(new THREE.SphereGeometry(0.0019, 10, 8), blue); l.position.set(0.016, 0.0006, 0.005); pack.add(l); blueHalo.position.copy(l.position); pack.add(blueHalo);
    addPart("chip", pack, [chipM], 0.035);
  }
  // ---- pose: e = pull apart (top bills fan up/back, bottom bills fan down), lift = the pack rises out toward the camera,
  //      split = the pouch lid swings open and the parts spread so each one reads
  const explode = (e: number, lift = 0, split = 0, radioOut = -1) => {
    const ee = ss(e); const tb = new THREE.Vector3(0, 0.03 * ee, -0.045 * ee), bb = new THREE.Vector3(0, -0.026 * ee, -0.022 * ee);
    top.forEach((b, i) => { b.position.set(tb.x - 0.003 * i * ee, TY0 + TH * (i + 0.5) + tb.y + 0.0026 * i * ee, tb.z - 0.0016 * i * ee); b.rotation.set(0.32 * ee + 0.03 * i * ee, 0, (0.04 + 0.025 * i) * ee); });   // the real top bills fan apart, faces toward us
    bot.forEach((b, i) => { const j = NS - 1 - i; b.position.set(bb.x + 0.003 * j * ee, TH * (i + 0.5) + bb.y - 0.0022 * j * ee, bb.z - 0.0012 * j * ee); b.rotation.set(0.22 * ee + 0.015 * j * ee, 0, -(0.035 + 0.02 * j) * ee); });
    band.position.x = 0.13 * ss(e * 2.2); band.visible = e < 0.42;
    const lk = ss(lift); pack.position.set(0, MY0 + MH / 2 + 0.03 * lk, 0.07 * lk); pack.rotation.x = 0.55 * lk;
    if (lidPivot) { const sk = ss(split), rk = ss(radioOut < 0 ? split : radioOut); lidPivot.rotation.x = -1.05 * sk; lidPivot.position.y = 0.0012 + 0.004 * sk;
      battery!.position.set(-0.034 - 0.02 * sk, 0.008 * sk, 0.01 * sk); battery!.rotation.x = 0.35 * sk;                                  // the battery pops up and out
      radio!.position.set(0.004, -0.0003 + 0.009 * rk, 0.012 * rk); radio!.rotation.x = 0.45 * rk;                                            // the radio board pops up toward the camera
      dye!.position.set(0.038 + 0.016 * sk, 0.0035 * sk, 0); }
  };
  explode(0);
  const setGlow = (p: Part, k: number) => { const P = parts[p]; if (!P) return; for (const m of P.m) { m.emissive.copy(GOLD).multiplyScalar((p === "bills" ? 0.12 : p === "middle" ? 0.18 : 0.16) * k); }
    P.halo.material.opacity = 0.55 * k; };
  /** see-through outer bills (cutaway "X-ray"): 0 = solid, 1 = ghosted */
  const xray = (k: number) => { const tr = k > 0.01; for (const m of outer) { if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; } m.opacity = 1 - 0.93 * k; } };
  const led = (k: number) => { ledM.emissiveIntensity = 3.2 * k; ledHalo.material.opacity = 0.9 * k; ledHalo.scale.setScalar(0.045); blue.emissiveIntensity = 3.0 * k; blueHalo.material.opacity = 0.9 * k; };
  const haloScale = (s: number) => { for (const P of Object.values(parts)) P.halo.scale.setScalar(P.halo.userData.s0 ?? (P.halo.userData.s0 = P.halo.scale.x)); void s; };
  void haloScale;
  /** red-stained bills (after the blast) */
  const stain = (on: boolean) => { sheetMat.map = on ? T.b20red : T.b20; backMat.map = on ? T.b20backRed : T.b20back; frameTop.map = on ? T.b20red : T.b20; edgeMat.color.set(on ? "#e08880" : "#ffffff"); frameEdge.color.set(on ? "#e08880" : "#ffffff"); };
  const antennaTip = () => V(0.05, 0.001, -0.012).add(radio ? radio.position : V(0, 0, 0)).applyMatrix4(pack.matrixWorld);
  const ledWorld = () => (radio ? radio.localToWorld(V(0.012, 0.0016, 0.009)) : pack.localToWorld(V(0.016, 0.0006, 0.005)));
  return { g, explode, setGlow, xray, led, stain, antennaTip, ledWorld, H, pack, partObj: (p: Part) => parts[p]?.o };
};
export type Stack = ReturnType<typeof makeStack>;

/** plain banded $20 stacks (instanced) for bags / drawers / the macro bag (scale the instance group) */
export const makePlainStacks = (T: DT, n: number) => {
  const sm = std({ map: T.b20, roughness: 0.82 }), bm2 = std({ map: T.b20back, roughness: 0.82 }), em = std({ map: T.edge, roughness: 0.85 });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(L, 0.016, Wd), [em, em, sm, bm2, em, em] as unknown as THREE.Material, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
  const bands = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, 0.0172, Wd + 0.002), std({ map: T.band, roughness: 0.7 }), n); bands.frustumCulled = false;
  const g = new THREE.Group(); g.add(im, bands);
  const m = new THREE.Matrix4();
  const set = (i: number, p: THREE.Vector3, q: THREE.Quaternion, s = 1) => { m.compose(p, q, V(s, s, s)); im.setMatrixAt(i, m); bands.setMatrixAt(i, m); im.instanceMatrix.needsUpdate = true; bands.instanceMatrix.needsUpdate = true; };
  const stain = (on: boolean) => { sm.map = on ? T.b20red : T.b20; bm2.map = on ? T.b20backRed : T.b20back; em.color.set(on ? "#e08880" : "#ffffff"); };
  return { g, set, stain, n };
};

// =============================================================== the drawer + MAGNETIC PLATE
export const makeDrawer = () => {
  const g = new THREE.Group(); const wood = std({ color: "#8a5a34", roughness: 0.55 }), inner = std({ color: "#b58a5e", roughness: 0.8 }), br = std({ color: "#c9a24a", metalness: 0.55, roughness: 0.32 });
  const W = 0.5, D = 0.4, Hh = 0.11;
  const box = new THREE.Group(); g.add(box);
  const bt = mesh(roundedBox(W, 0.012, D, 0.004, 2), inner); bt.position.y = 0.006; box.add(bt);
  for (const [w, d, x, z] of [[W, 0.018, 0, D / 2], [W, 0.018, 0, -D / 2], [0.018, D, W / 2, 0], [0.018, D, -W / 2, 0]] as number[][]) { const s = mesh(roundedBox(w, Hh, d, 0.005, 2), wood); s.position.set(x, Hh / 2, z); box.add(s); }
  const face = mesh(roundedBox(W + 0.04, Hh + 0.04, 0.03, 0.01, 3), wood); face.position.set(0, Hh / 2, D / 2 + 0.02); box.add(face);
  const handle = mesh(new THREE.TorusGeometry(0.035, 0.007, 8, 20, Math.PI), br); handle.position.set(0, Hh / 2 - 0.01, D / 2 + 0.04); handle.rotation.x = Math.PI / 2; handle.rotation.z = Math.PI; box.add(handle);
  // the magnetic plate: flat dark steel with a brass rim, a soft groove pattern
  const plateM = std({ color: "#3e4248", metalness: 0.45, roughness: 0.42, emissive: "#000000" }), rimM = std({ color: "#c9a24a", metalness: 0.55, roughness: 0.3, emissive: "#000000" });
  const plate = new THREE.Group(); plate.position.set(0.02, 0.012, -0.02); box.add(plate);
  const pl = mesh(roundedBox(0.22, 0.012, 0.12, 0.004, 3), plateM); pl.position.y = 0.006; plate.add(pl);
  for (const [w, d, x, z] of [[0.236, 0.008, 0, 0.064], [0.236, 0.008, 0, -0.064], [0.008, 0.128, 0.114, 0], [0.008, 0.128, -0.114, 0]] as number[][]) { const r = mesh(roundedBox(w, 0.016, d, 0.003, 2), rimM); r.position.set(x, 0.008, z); plate.add(r); }
  for (let i = -2; i <= 2; i++) { const gr = mesh(new THREE.BoxGeometry(0.19, 0.0012, 0.004), std({ color: "#2c2f34" })); gr.position.set(0, 0.0125, i * 0.02); plate.add(gr); }
  const halo = glow("#ffc46a", 0.5, 0); halo.position.y = 0.03; plate.add(halo);
  // a few ordinary stacks + a coin tray
  const setGlow = (k: number) => { plateM.emissive.copy(GOLD).multiplyScalar(0.35 * k); rimM.emissive.copy(GOLD).multiplyScalar(0.5 * k); halo.material.opacity = 0.5 * k; };
  return { g, box, plate, setGlow, top: 0.012 + 0.0125, W, D };
};

// =============================================================== the doorframe + TRANSMITTER
/** a wood-and-brass doorframe for an opening of width w (along local x) and height h; the transmitter hides in the LEFT jamb
 *  (local -x side). setSee(k) turns that jamb see-through; setTx(k) lights the transmitter (soft amber + gold glow). */
export const makeDoorframe = (w: number, h: number) => {
  const g = new THREE.Group(); const wood = std({ color: "#7a4a28", roughness: 0.5 }), br = std({ color: "#c9a24a", metalness: 0.55, roughness: 0.3 });
  const JW = 0.2, JD = 0.18;
  const seeM = std({ color: "#7a4a28", roughness: 0.5 });
  const jL = mesh(roundedBox(JW, h + JW, JD, 0.02, 3), seeM); jL.position.set(-w / 2 - JW / 2, (h + JW) / 2, 0); g.add(jL);
  const jR = mesh(roundedBox(JW, h + JW, JD, 0.02, 3), wood); jR.position.set(w / 2 + JW / 2, (h + JW) / 2, 0); g.add(jR);
  const hd = mesh(roundedBox(w + 2 * JW + 0.1, JW + 0.06, JD + 0.04, 0.03, 3), wood); hd.position.set(0, h + JW / 2 + 0.03, 0); g.add(hd);
  for (const x of [-w / 2 - JW / 2, w / 2 + JW / 2]) { const t = mesh(roundedBox(0.03, h, 0.03, 0.01, 2), br); t.position.set(x + (x < 0 ? 0.07 : -0.07), h / 2, JD / 2 + 0.01); g.add(t); if (x < 0) t.userData.see = true; }
  const ht = mesh(roundedBox(w + 2 * JW, 0.03, 0.03, 0.01, 2), br); ht.position.set(0, h + 0.02, JD / 2 + 0.03); g.add(ht);
  // the transmitter: a small beige box with a soft amber light, wired up the jamb
  const tx = new THREE.Group(); tx.position.set(-w / 2 - JW / 2, 1.25, 0); g.add(tx);
  const txM = std({ color: "#d8ccb0", roughness: 0.6, emissive: "#000000" });
  const tb = mesh(roundedBox(0.12, 0.2, 0.08, 0.014, 3), txM); tx.add(tb);
  const lamp = mesh(new THREE.SphereGeometry(0.011, 10, 8), std({ color: "#7a4a10", emissive: "#ffa040", emissiveIntensity: 0 })); lamp.position.set(0, 0.06, 0.041); tx.add(lamp);
  const grill = mesh(new THREE.BoxGeometry(0.05, 0.04, 0.004), std({ color: "#8a8270" })); grill.position.set(0, -0.03, 0.041); tx.add(grill);
  const wire = mesh(new THREE.CylinderGeometry(0.004, 0.004, h - 1.35, 6), std({ color: "#2a2420" })); wire.position.set(0.02, (h - 1.35) / 2 + 0.08, -0.01); tx.add(wire);
  const halo = glow("#ffc46a", 0.6, 0); tx.add(halo); const amber = glow("#ff9a40", 0.12, 0); amber.position.copy(lamp.position); tx.add(amber);
  tx.visible = false;
  const setSee = (k: number) => { const tr = k > 0.01; if (seeM.transparent !== tr) { seeM.transparent = tr; seeM.depthWrite = !tr; seeM.needsUpdate = true; } seeM.opacity = 1 - 0.78 * k; tx.visible = tr; };
  const setTx = (k: number, lampOn: number) => { txM.emissive.copy(GOLD).multiplyScalar(0.45 * k); halo.material.opacity = 0.6 * k; (lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = 3 * lampOn; amber.material.opacity = 0.9 * lampOn; };
  return { g, setSee, setTx, tx };
};

// =============================================================== soft signal / listening rings
export const makeRings = (n: number, col: string) => {
  const g = new THREE.Group(); const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(m); return m; });
  /** rings born every `period` s from t0, growing to rMax over `life` s; k = master fade; billboards toward the camera */
  const tick = (t: number, t0: number, k: number, rMax: number, period = 0.45, life = 1.1, cam?: THREE.Camera) => {
    list.forEach((m, i) => { const a = (t - t0 - i * period); const age = a < 0 ? -1 : a % (period * n); const u = age / life;
      m.visible = k > 0.01 && age >= 0 && u < 1; if (!m.visible) return; const s = 0.05 + rMax * Math.pow(u, 0.8); m.scale.set(s, s, s);
      (m.material as THREE.MeshBasicMaterial).opacity = k * 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - u);
      if (cam) m.quaternion.copy(cam.quaternion); }); };
  return { g, tick };
};

// =============================================================== banker's lamp (green glass shade, brass, warm bulb)
export const makeBankerLamp = () => {
  const g = new THREE.Group(); const br = std({ color: "#c9a24a", metalness: 0.55, roughness: 0.3 });
  const base = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.025, 24), br); base.position.y = 0.012; g.add(base);
  const stem = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 10), br); stem.position.y = 0.15; g.add(stem);
  const arm = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), br); arm.rotation.x = Math.PI / 2; arm.position.set(0, 0.28, 0.03); g.add(arm);
  const shadeM = std({ color: "#1f6a46", roughness: 0.25, metalness: 0.1, emissive: "#2a8a5a", emissiveIntensity: 0.45, side: THREE.DoubleSide });
  const sh = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 24, 1, true, 0, Math.PI), shadeM); sh.rotation.z = Math.PI / 2; sh.rotation.y = 0; sh.position.set(0, 0.3, 0.05); g.add(sh);
  for (const s of [-1, 1]) { const cap = mesh(new THREE.CircleGeometry(0.075, 20, 0, Math.PI), shadeM); cap.rotation.y = s * Math.PI / 2; cap.rotation.z = Math.PI / 2; cap.position.set(s * 0.12, 0.3, 0.05); g.add(cap); }
  const bulb = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 10), std({ color: "#fff2c8", emissive: "#ffc060", emissiveIntensity: 2.6 })); bulb.rotation.z = Math.PI / 2; bulb.position.set(0, 0.275, 0.05); g.add(bulb);
  const h = glow("#ffbe6a", 0.5, 0.8); h.position.set(0, 0.24, 0.05); g.add(h);
  return g;
};

// =============================================================== the navy duffel
export const makeNavyDuffel = (T: DT) => {
  const g = new THREE.Group(); const can = std({ map: T.navy, roughness: 0.9, emissive: "#000000" }); T.navy.repeat.set(2, 1);
  const lea = std({ map: T.leather, roughness: 0.7, emissive: "#000000" }), zip = std({ color: "#c8b070", metalness: 0.5, roughness: 0.4 });
  const body = mesh(new THREE.CapsuleGeometry(0.2, 0.46, 8, 20), can); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.92); body.position.y = 0.2; g.add(body);
  for (const x of [-0.2, 0.2]) { const h = mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 20, Math.PI), lea); h.position.set(x, 0.37, 0.09); h.rotation.y = 0.15; g.add(h);
    const band = mesh(new THREE.TorusGeometry(0.205, 0.012, 6, 30), lea); band.rotation.y = Math.PI / 2; band.position.set(x, 0.2, 0); g.add(band); }
  for (const s of [-1, 1]) { const cap = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), lea); cap.rotation.z = Math.PI / 2; cap.position.set(s * 0.43, 0.2, 0); cap.scale.set(1, 1, 0.9); g.add(cap); }
  const mouth = mesh(new THREE.CapsuleGeometry(0.055, 0.44, 6, 12), std({ color: "#121626", roughness: 1 })); mouth.rotation.z = Math.PI / 2; mouth.scale.set(1, 0.6, 1.3); mouth.position.set(0, 0.375, 0); g.add(mouth);
  for (const s of [-1, 1]) { const zz = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.56, 6), zip); zz.rotation.z = Math.PI / 2; zz.position.set(0, 0.385, s * 0.07); g.add(zz); }
  const cash = makePlainStacks(T, 6); g.add(cash.g); const q = new THREE.Quaternion();
  for (let i = 0; i < 6; i++) { q.setFromEuler(new THREE.Euler(0, (rnd(i) - 0.5) * 0.3, (rnd(i * 3) - 0.5) * 0.2)); cash.set(i, V(-0.17 + (i % 3) * 0.17, 0.35 + Math.floor(i / 3) * 0.012, (Math.floor(i / 3) - 0.5) * 0.04), q, 1); }
  const setFill = (k: number) => { cash.g.position.y = -0.06 * (1 - k); cash.g.visible = k > 0.02; };
  const setHot = (k: number) => { can.emissive.set("#ff5a1a").multiplyScalar(0.55 * k); lea.emissive.set("#ff6a20").multiplyScalar(0.4 * k); };
  return { g, setFill, setHot, cash, mouthY: 0.38 };
};

const liningTex = () => { const t = signTex(512, 512, (x, w, h) => { x.fillStyle = "#c89a62"; x.fillRect(0, 0, w, h); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(110,70,36,${0.06 + r() * 0.06})`; x.fillRect(i, 0, 1.5, h); x.fillStyle = `rgba(255,230,190,${0.04 + r() * 0.05})`; x.fillRect(0, i, w, 1.5); }
    // quilted diamonds (soft stitched seams, puffy centres)
    for (let i = -1; i < 5; i++) for (let j = -1; j < 5; j++) { const cx = i * 128 + (j % 2) * 64, cy = j * 128; const g = x.createRadialGradient(cx, cy, 6, cx, cy, 70); g.addColorStop(0, "rgba(255,236,200,0.28)"); g.addColorStop(1, "rgba(90,56,26,0.18)"); x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy - 64); x.lineTo(cx + 64, cy); x.lineTo(cx, cy + 64); x.lineTo(cx - 64, cy); x.closePath(); x.fill(); }
    x.strokeStyle = "rgba(240,210,160,0.7)"; x.setLineDash([7, 6]); x.lineWidth = 3; for (let k = -512; k < 1024; k += 128) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 512, 512); x.stroke(); x.beginPath(); x.moveTo(k + 512, 0); x.lineTo(k, 512); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); return t; };
// =============================================================== INSIDE THE BAG (macro world: 1 unit = 1 m, the stack is scaled up 8x)
export const makeBagInside = (T: DT) => {
  const g = new THREE.Group(); const R = 2.6, LEN = 9;
  const t2 = T.navy.clone(); t2.needsUpdate = true; t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(5, 3);
  const lin = t2; lin.repeat.set(4, 2); const can = std({ map: lin, roughness: 0.92, side: THREE.BackSide, color: "#c8d2f0" }); void liningTex;
  const tubeG = new THREE.CylinderGeometry(R, R, LEN, 96, 24, true); { const pa = tubeG.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), an = Math.atan2(z, x); const f = 1 + 0.07 * Math.sin(an * 9 + y * 1.1) + 0.04 * Math.sin(an * 17 - y * 2.3) + 0.03 * Math.sin(y * 3.1); pa.setXYZ(i, x * f, y, z * f); } tubeG.computeVertexNormals(); } tubeG.rotateZ(Math.PI / 2);   // soft fabric folds
  const tubeM = mesh(tubeG, can, false); tubeM.scale.set(1, 0.72, 1); tubeM.position.y = R * 0.72 - 0.2; g.add(tubeM);
  for (const s of [-1, 1]) { const end = mesh(new THREE.CircleGeometry(R, 40), std({ map: lin, roughness: 0.92, color: "#b8c2e4", side: THREE.DoubleSide }), false); end.rotation.y = s * Math.PI / 2; end.scale.set(1, 0.72, 1); end.position.set(s * LEN / 2, R * 0.72 - 0.2, 0); g.add(end); }
  // seams (sewn tape) round the tube
  const tape = std({ color: "#6a4024", roughness: 0.8 });
  for (const x of [-3.2, 3.2]) { const s = mesh(new THREE.TorusGeometry(R - 0.03, 0.05, 6, 48), tape, false); s.rotation.y = Math.PI / 2; s.scale.set(1, 0.72, 1); s.position.set(x, R * 0.72 - 0.2, 0); g.add(s); }
  // the zip opening overhead: a warm glowing slit of light (the bank's lamps) with zipper teeth
  const slit = mesh(new THREE.PlaneGeometry(LEN * 0.8, 0.5), new THREE.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false }), false); slit.rotation.x = Math.PI / 2; slit.position.set(0, R * 1.44 - 0.24, 0); g.add(slit);
  const teeth = std({ color: "#c8b070", metalness: 0.4, roughness: 0.4 });
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const tth = mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), teeth, false); tth.position.set(-LEN * 0.4 + i * LEN * 0.8 / 40, R * 1.44 - 0.27, s * 0.29); g.add(tth); }
  // the floor of the bag: a soft lumpy canvas bottom with other stacks lying around (giant, out of focus)
  const fl = mesh(new THREE.PlaneGeometry(LEN, R * 2, 60, 20), std({ map: lin, color: "#c0cae8", roughness: 0.95 })); { const pa = fl.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.05 * Math.sin(pa.getX(i) * 2.1) * Math.cos(pa.getY(i) * 1.7) + 0.03 * Math.sin(pa.getX(i) * 5 + pa.getY(i) * 3)); fl.geometry.computeVertexNormals(); } fl.rotation.x = -Math.PI / 2; fl.position.y = -0.18; g.add(fl);
  const stacks = makePlainStacks(T, 14); g.add(stacks.g); const q = new THREE.Quaternion();
  const spots: [number, number, number, number][] = [[-2.6, 0, -1.2, 0.3], [-2.5, 0.13, -1.1, 0.5], [2.4, 0, -1.3, -0.3], [2.5, 0.13, -1.25, -0.1], [-1.4, 0, -1.9, 0.1], [1.2, 0, -2.0, 0.2], [0.0, 0, -2.1, -0.2], [-3.4, 0, 0.6, 0.6], [3.3, 0, 0.5, -0.5], [-3.0, 0.13, 0.7, 0.4], [1.6, 0, 1.6, 0.4], [-1.8, 0, 1.7, -0.4], [3.6, 0, -0.6, 0.2], [-3.7, 0, -0.5, 0.1]];
  spots.forEach(([x, y, z, ry], i) => { q.setFromEuler(new THREE.Euler(0, ry, 0)); stacks.set(i, V(x, -0.18 + 0.064 + y, z), q, 8); });
  const key = new THREE.PointLight("#ffd29a", 34, 14, 1.4); key.position.set(0.8, 3.0, 2.2); g.add(key);
  const lamp = glow("#ffc880", 1.4, 0.5); lamp.position.set(0, R * 1.44 - 0.3, 0); g.add(lamp);
  const fill = new THREE.PointLight("#ffb070", 14, 10, 1.6); fill.position.set(-2.5, 1.4, 2.8); g.add(fill);
  const rim = new THREE.PointLight("#ffe0b0", 10, 8, 1.6); rim.position.set(1.5, 2.2, -2.0); g.add(rim);
  return { g, stacks, key };
};

// =============================================================== police car dashboard with the tracking map
export const makeDash = () => {
  const g = new THREE.Group();
  const dash = mesh(roundedBox(1.7, 0.32, 0.6, 0.12, 4), std({ color: "#3a3836", roughness: 0.85 })); dash.position.set(0, 0.8, 0); g.add(dash);
  const hood = mesh(roundedBox(1.9, 0.1, 1.6, 0.08, 3), std({ color: "#f2f0ea", roughness: 0.35, metalness: 0.1 })); hood.position.set(0, 0.86, -1.15); hood.rotation.x = 0.06; g.add(hood);
  const sw = mesh(new THREE.TorusGeometry(0.19, 0.028, 10, 28), std({ color: "#2a2a2c", roughness: 0.5 })); sw.position.set(-0.42, 0.98, 0.32); sw.rotation.x = -0.5; g.add(sw);
  const col = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 10), std({ color: "#2a2a2c" })); col.position.set(-0.42, 0.92, 0.2); col.rotation.x = -1.0; g.add(col);
  // the screen (on a stalk in the middle of the dash, angled to the driver): city map + a blinking red dot moving along the streets
  const mapC = document.createElement("canvas"); mapC.width = 512; mapC.height = 340; const mx = mapC.getContext("2d")!;
  mx.fillStyle = "#e8e2d2"; mx.fillRect(0, 0, 512, 340); mx.fillStyle = "#bcd6a4"; mx.fillRect(330, 30, 140, 90); mx.fillStyle = "#a8c8e0"; mx.beginPath(); mx.ellipse(90, 290, 120, 50, 0.2, 0, 7); mx.fill();
  mx.strokeStyle = "#ffffff"; mx.lineCap = "round"; for (const [w, pts] of [[16, [[0, 120], [512, 120]]], [16, [[0, 240], [512, 220]]], [12, [[140, 0], [150, 340]]], [12, [[300, 0], [290, 340]]], [10, [[420, 0], [430, 340]]], [8, [[0, 60], [512, 70]]]] as [number, [number, number][]][]) {
    mx.lineWidth = w; mx.beginPath(); pts.forEach(([a, b], i) => (i ? mx.lineTo(a, b) : mx.moveTo(a, b))); mx.stroke(); }
  mx.strokeStyle = "#f2c84a"; mx.lineWidth = 6; mx.beginPath(); mx.moveTo(0, 120); mx.lineTo(512, 120); mx.stroke();
  for (let i = 0; i < 40; i++) { mx.fillStyle = ["#d8cdb8", "#cfc4ae", "#ddd3c0"][i % 3]; const x = (i % 8) * 64 + 8, y = Math.floor(i / 8) * 68 + 4; if ((y > 100 && y < 140) || (y > 200 && y < 250)) continue; mx.fillRect(x + 4, y + 4, 40, 40); }
  const mapT = new THREE.CanvasTexture(mapC); mapT.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Group(); scr.position.set(0.12, 1.12, 0.08); scr.rotation.set(-0.25, 0.25, 0); g.add(scr);
  const bez = mesh(roundedBox(0.5, 0.36, 0.04, 0.02, 3), std({ color: "#1a1a1c", roughness: 0.5 })); scr.add(bez);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.305), new THREE.MeshStandardMaterial({ map: mapT, emissive: "#ffffff", emissiveMap: mapT, emissiveIntensity: 0.55, roughness: 0.4 })); sm.position.z = 0.021; scr.add(sm);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: "#ff3a2a", toneMapped: false })); scr.add(dot);
  const dh = glow("#ff5040", 0.07, 0.9); scr.add(dh);
  const path: [number, number][] = [[40, 120], [140, 120], [148, 200], [150, 232], [290, 222], [296, 140], [300, 120], [420, 120]];
  const setDot = (u: number, blink: number) => { const n = path.length - 1, f = cl(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; const [ax, ay] = path[i], [bx, by] = path[i + 1];
    const px = ax + (bx - ax) * k, py = ay + (by - ay) * k; const lx = (px / 512 - 0.5) * 0.46, ly = (0.5 - py / 340) * 0.305; dot.position.set(lx, ly, 0.023); dh.position.set(lx, ly, 0.026);
    (dot.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.23 + 0.2 * blink, 0.16); dh.material.opacity = 0.35 + 0.6 * blink; dot.scale.setScalar(1 + 0.35 * blink); };
  setDot(0, 1);
  // A-pillars + roof edge (frame the windshield)
  for (const s of [-1, 1]) { const p = mesh(roundedBox(0.08, 0.9, 0.08, 0.03, 2), std({ color: "#2e2e30" })); p.position.set(s * 0.9, 1.3, -0.25); p.rotation.x = -0.45; g.add(p); }
  const rf = mesh(roundedBox(1.9, 0.08, 0.5, 0.03, 2), std({ color: "#3a3a3c" })); rf.position.set(0, 1.72, 0.25); g.add(rf);
  return { g, setDot, screen: scr };
};

// =============================================================== smoke / dye puffs (soft camera-facing sprites)
const PUFFS: THREE.Texture[] = [];
const puffTex = (v: number) => { if (PUFFS[v]) return PUFFS[v];
  PUFFS[v] = signTex(256, 256, (x) => { let s = 11 + v * 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    // a soft round billow built from lobes; each lobe is a shaded ball (bright upper-left, darker lower-right) -> reads as a 3D cloud
    const lobes: [number, number, number][] = []; for (let i = 0; i < 11; i++) { const a = r() * 6.28, d = r() * 52; lobes.push([128 + Math.cos(a) * d, 132 + Math.sin(a) * d * 0.85, 30 + r() * 30]); }
    lobes.sort((a, b) => a[1] - b[1]);
    for (const [px, py, rr] of lobes) { const g = x.createRadialGradient(px - rr * 0.35, py - rr * 0.4, rr * 0.1, px, py, rr);
      g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.45, "rgba(200,200,200,0.9)"); g.addColorStop(0.85, "rgba(120,120,120,0.55)"); g.addColorStop(1, "rgba(100,100,100,0)");
      x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
    // feather the whole puff to a soft round edge
    x.globalCompositeOperation = "destination-in"; const e = x.createRadialGradient(128, 128, 40, 128, 128, 126); e.addColorStop(0, "rgba(0,0,0,1)"); e.addColorStop(0.7, "rgba(0,0,0,0.85)"); e.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = e; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = "source-over"; });
  return PUFFS[v]; };
export type Emitter = { t0: number; t1: number; at: (t: number) => THREE.Vector3; dir: THREE.Vector3; speed: number; spread: number; rate: number; life: number; size: [number, number]; col: string; op: number; rise?: number; drag?: number; vel?: THREE.Vector3; turb?: number };
export const makeSmoke = (n: number) => {
  const g = new THREE.Group();
  const list = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(i % 4), transparent: true, depthWrite: false, opacity: 0, color: "#c8202a" })); s.visible = false; s.renderOrder = 20; g.add(s); return s; });
  /** emitters are evaluated analytically (no state): puff i of an emitter is born at t0 + i / rate */
  const tick = (t: number, ems: Emitter[], cam?: THREE.Vector3, face?: THREE.Vector3, faceR = 0.25) => {
    let k = 0;
    for (let e = 0; e < ems.length; e++) { const E = ems[e]; const nMax = Math.floor((Math.min(t, E.t1) - E.t0) * E.rate);
      for (let i = Math.max(0, nMax - Math.ceil(E.life * E.rate)); i <= nMax && k < n; i++) { const tb = E.t0 + i / E.rate, a = t - tb; if (a < 0 || a > E.life) continue;
        const sd = e * 1000 + i; const u = a / E.life; const drag = E.drag ?? 2.2, ex = (1 - Math.exp(-drag * a)) / drag;
        const v = E.dir.clone().normalize().multiplyScalar(E.speed * (0.7 + 0.6 * rnd(sd))).add(V((rnd(sd * 3) - 0.5), (rnd(sd * 5) - 0.5), (rnd(sd * 7) - 0.5)).multiplyScalar(E.spread));
        const p = E.at(tb).addScaledVector(v, ex); p.y += (E.rise ?? 0.25) * a; if (E.vel) p.addScaledVector(E.vel, a); if (E.turb) { const tb2 = E.turb * Math.min(1, a * 2); p.x += tb2 * Math.sin(a * 3.1 + sd); p.y += tb2 * 0.6 * Math.sin(a * 2.3 + sd * 1.7); p.z += tb2 * Math.cos(a * 2.7 + sd * 0.7); }
        const s = list[k++]; s.visible = true; s.position.copy(p); const sz = E.size[0] + (E.size[1] - E.size[0]) * Math.pow(u, 0.6); s.scale.setScalar(sz * (0.8 + 0.4 * rnd(sd * 9)));
        let op = E.op * Math.min(1, u * 6) * (1 - u) * (1 - u * 0.3);
        if (cam) { const dc = p.distanceTo(cam); if (dc < sz * 0.8 + 1.8) op *= cl((dc - sz * 0.45 - 1.0) / (sz * 0.35 + 0.8)); }
        if (cam && face) { const fd = face.clone().sub(cam), fl = fd.length(); fd.normalize(); const w = p.clone().sub(cam), al = w.dot(fd); if (al > 0 && al < fl - 0.08) { const off = w.addScaledVector(fd, -al).length(); if (off < faceR + sz * 0.3) op *= 0.05 + 0.95 * cl((off - faceR * 0.6) / (faceR + sz * 0.3 - faceR * 0.6)); } }
        s.material.opacity = op; s.material.color.set(E.col).multiplyScalar(0.85 + 0.3 * rnd(sd * 17)); s.material.rotation = (rnd(sd * 11) - 0.5) * 0.7 + a * (rnd(sd * 13) - 0.5) * 0.4; } }
    for (; k < n; k++) list[k].visible = false; };
  return { g, tick };
};

// =============================================================== the teller's mitten hand (3D, for close-ups): black stick arm + round mitten
export const makeMitten = () => {
  const g = new THREE.Group(); const ink = std({ color: "#141414", roughness: 0.6 });
  const hand = mesh(new THREE.SphereGeometry(0.045, 16, 12), ink); hand.scale.set(1.15, 0.8, 1.0); g.add(hand);
  const thumb = mesh(new THREE.SphereGeometry(0.018, 10, 8), ink); thumb.position.set(-0.035, 0.0, 0.03); g.add(thumb);
  const arm = mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 8), ink); arm.position.set(0, 0.5, 0); g.add(arm);
  return { g, arm };
};

// =============================================================== dye droplets (ballistic, glossy dark red) + dye splatter on glass
export const makeDrops = (n: number) => {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), std({ color: "#a80e1c", roughness: 0.25, emissive: "#3a0006" }), n); im.frustumCulled = false; im.castShadow = false;
  const m = new THREE.Matrix4(), hid = new THREE.Matrix4().makeScale(0, 0, 0), q = new THREE.Quaternion();
  /** jets of droplets from p0 (born over [t0, t0+dur]) along dir with spread; gravity g; size s */
  const tick = (t: number, t0: number, dur: number, p0: THREE.Vector3, dir: THREE.Vector3, speed: number, spread: number, s: number, gy = 4.9, floorY = -1e9) => {
    for (let i = 0; i < n; i++) { const tb = t0 + (i / n) * dur, a = t - tb; if (a <= 0 || a > 1.4) { im.setMatrixAt(i, hid); continue; }
      const v = dir.clone().normalize().multiplyScalar(speed * (0.6 + 0.7 * rnd(i * 3))).add(V(rnd(i * 5) - 0.5, rnd(i * 7) - 0.5, rnd(i * 11) - 0.5).multiplyScalar(spread * speed));
      const p = p0.clone().addScaledVector(v, a); p.y -= gy * a * a; if (p.y < floorY) p.y = floorY;
      const sz = s * (0.5 + rnd(i * 13)); const st = 1 + Math.min(6, v.length() * 1.2); q.setFromUnitVectors(V(0, 1, 0), v.clone().normalize());
      m.compose(p, q, V(sz, sz * st, sz)); im.setMatrixAt(i, m); }
    im.instanceMatrix.needsUpdate = true; };
  tick(-9, 0, 1, V(0, 0, 0), V(0, 1, 0), 1, 1, 0);
  return { g: im, tick };
};
let SPLAT: THREE.Texture | null = null;
/** red dye splatter (edges heavy, drips, the centre left clearer) for the inside of the car glass */
export const splatTex = () => { if (SPLAT) return SPLAT; SPLAT = signTex(512, 512, (x, w, h) => { let s = 21; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const blot = (cx: number, cy: number, rr: number, a: number) => { x.fillStyle = `rgba(178,14,28,${a})`; x.beginPath(); for (let k = 0; k <= 14; k++) { const an = k / 14 * 6.283, rad = rr * (0.7 + 0.5 * r()); x.lineTo(cx + Math.cos(an) * rad, cy + Math.sin(an) * rad); } x.fill();
    for (let k = 0; k < 6; k++) { const an = r() * 6.28, d = rr * (1.2 + r()); x.beginPath(); x.arc(cx + Math.cos(an) * d, cy + Math.sin(an) * d, rr * (0.08 + r() * 0.15), 0, 7); x.fill(); } };
  for (let i = 0; i < 60; i++) { const edge = r(); const cx = edge < 0.5 ? (r() < 0.5 ? r() * 0.22 : 0.78 + r() * 0.22) * w : r() * w, cy = edge >= 0.5 ? (r() < 0.5 ? r() * 0.22 : 0.78 + r() * 0.22) * h : r() * h;
    blot(cx, cy, 10 + r() * 34, 0.55 + r() * 0.35); }
  for (let i = 0; i < 14; i++) { const cx = r() * w, cy = r() * h * 0.6; x.strokeStyle = "rgba(170,12,26,0.6)"; x.lineWidth = 3 + r() * 5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + (r() - 0.5) * 8, cy + 40 + r() * 120); x.stroke(); }
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(185,18,30,${0.4 + r() * 0.4})`; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); x.fill(); } });
  SPLAT.wrapS = SPLAT.wrapT = THREE.RepeatWrapping; return SPLAT; };

// =============================================================== the windows going RED from the inside (spreading dye, with a smeared gap)
/** a glass overlay: dye spreads outward from uCenter (world) as uR grows; noisy wet edge, darker runs; uGap/uGapR = a clearer smear */
export const makeGlassDye = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uR: { value: 0 }, uCenter: { value: new THREE.Vector3() }, uGap: { value: new THREE.Vector3() }, uGapR: { value: 0 }, uOp: { value: 1 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; uniform float uR, uGapR, uOp; uniform vec3 uCenter, uGap;
    float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
    float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * n3(p); p = p * 2.07 + 1.3; a *= 0.5; } return s; }
    void main(){
      float n = fbm(vW * 7.0), m = fbm(vW * 23.0 + 4.0);
      float d = distance(vW, uCenter) + (n - 0.5) * 0.55;
      float a = 1.0 - smoothstep(uR - 0.08, uR + 0.04, d);
      float runs = smoothstep(0.55, 0.75, fbm(vec3(vW.x * 30.0, vW.y * 4.0, vW.z * 30.0)));
      vec3 col = mix(vec3(0.30, 0.01, 0.03), vec3(0.62, 0.04, 0.08), n);
      col = mix(col, vec3(0.30, 0.01, 0.03), runs * 0.6);
      col += vec3(0.35, 0.12, 0.12) * smoothstep(0.72, 0.9, m);          // wet highlights
      float gd = distance(vW, uGap) + (fbm(vW * 11.0) - 0.5) * 0.14;
      float gap = 1.0 - smoothstep(uGapR * 0.55, uGapR, gd);
      float blot = smoothstep(0.42, 0.62, fbm(vW * 4.2 + 7.0)) * 0.8 + 0.08 * m;
      float alpha = a * uOp * blot * (1.0 - 0.92 * gap);
      gl_FragColor = vec4(col, alpha);
    }`,
});

// =============================================================== red-stained $20 bills blasted out of the windows: tumble, fall, settle on the road
export const makeFlyBills = (T: DT, n: number) => {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.156 * 1.3, 0.066 * 1.3), std({ map: T.b20red, side: THREE.DoubleSide, roughness: 0.75, emissive: "#3a1010", emissiveIntensity: 0.25 }), n); im.frustumCulled = false; im.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), hid = new THREE.Matrix4().makeScale(0, 0, 0), one = V(1, 1, 1);
  /** bill i is born at t0 + i*dt from at(tb) (a window), thrown out along out(tb, i) plus vel (the car's speed, decaying), flutters down to groundY */
  const tick = (t: number, t0: number, dt: number, at: (tb: number, i: number) => THREE.Vector3, out: (i: number) => THREE.Vector3, carV: THREE.Vector3, groundY: number) => {
    for (let i = 0; i < n; i++) { const tb = t0 + i * dt, a = t - tb; if (a <= 0) { im.setMatrixAt(i, hid); continue; }
      const k = 2.0, vt = 0.55 + rnd(i * 3) * 0.3, v0 = out(i).add(carV.clone().multiplyScalar(0.85)), p0 = at(tb, i), ph = rnd(i * 7) * 6.28;
      const pos = (aa: number) => { const ek = (1 - Math.exp(-k * aa)) / k; return V(p0.x + v0.x * ek + 0.12 * Math.sin(2.6 * aa + ph), p0.y + (v0.y + vt) * ek - vt * aa, p0.z + v0.z * ek + 0.1 * Math.cos(2.2 * aa + ph)); };
      let p = pos(a), landed = false;
      if (p.y <= groundY) { let lo = 0, hi = a; for (let it = 0; it < 14; it++) { const mid = (lo + hi) / 2; if (pos(mid).y > groundY) lo = mid; else hi = mid; } p = pos(hi); p.y = groundY + 0.003 + (i % 4) * 0.001; landed = true; }
      if (landed) e.set(-Math.PI / 2, ph, 0); else e.set(a * (5 + rnd(i) * 6) + ph, a * (3 + rnd(i * 2) * 4), a * (2 + rnd(i * 5) * 3));
      q.setFromEuler(e); m.compose(p, q, one); im.setMatrixAt(i, m); }
    im.instanceMatrix.needsUpdate = true; };
  return { g: im, tick };
};
export const rnd2 = (i: number) => rnd(i);
