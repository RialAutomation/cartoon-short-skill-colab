// SET: 1600s RED-BRICK MANSION (Whipping Boy, 2026-11-12; Ham House style). A big symmetrical three-storey red-brick
// house with pale stone quoins + string courses, rows of tall white-framed sash-style windows, a central doorway with
// a stone surround, pediment and steps, a dark slate roof with dormers + brick chimneys; in front a gravel path,
// tufted lawns, trimmed hedges, full lumpy trees, a soft gradient sky with puffy clouds.
// Frame: ground y 0; the facade faces +z at z = FACADE_Z; the path runs from the door toward +z; EARL_SPOT on the path.
// const ms = makeMansion(env); scene.add(ms.root); ms.sky / ms.clouds are camera-independent (big dome + cards).
import * as THREE from "three";
import { std, rbox, ctex, rng, brickTex, stoneTex, grassTex, makeTree } from "./util";
import { roofHD, cloudHD } from "../../common/paint";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), R = Math.PI / 2;
export const FACADE_Z = -16, HOUSE_W = 22, FLOOR_H = 3.3, BASE_H = 0.7;
export const EARL_SPOT = V(0, 0, -3.2);

const gravelTex = () => ctex("wb_gravel", 1024, 1024, (g, r) => {
  g.fillStyle = "#cbb894"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 9000; k++) { const x = r() * 1024, y = r() * 1024, s = 2 + r() * 6; g.fillStyle = ["#b8a47e", "#ddd0b0", "#a8946e", "#e6dcc2", "#9a8a6a"][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(x, y, s, s * 0.8, r() * 3, 0, 7); g.fill(); }
});
const hedgeTex = () => ctex("wb_hedge", 512, 512, (g, r) => {
  g.fillStyle = "#3e6a32"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2600; k++) { const x = r() * 512, y = r() * 512; g.fillStyle = ["#4f8040", "#365e2c", "#5e9048", "#2e5226", "#6a9a50"][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(x, y, 6 + r() * 6, 4 + r() * 4, r() * 3, 0, 7); g.fill(); }
});
/** a soft blue sky dome: gradient, never one flat colour */
const skyTex = () => ctex("wb_sky", 16, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5d92cf"); gr.addColorStop(0.32, "#8db8e2"); gr.addColorStop(0.48, "#d6e6f0"); gr.addColorStop(0.5, "#eef2ec"); gr.addColorStop(1, "#eef2ec"); g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
});

export type Mansion = { root: THREE.Group; sky: THREE.Mesh; clouds: THREE.Mesh[] };
export const makeMansion = (env?: THREE.Texture): Mansion => {
  const root = new THREE.Group(), r = rng(31);
  // ground: lawn + gravel path + forecourt
  const gt = grassTex().clone(); gt.needsUpdate = true; gt.repeat.set(16, 16);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std("#ffffff", { map: gt, roughness: 0.95 })); lawn.rotation.x = -R; lawn.position.set(0, 0, -10); lawn.receiveShadow = true; root.add(lawn);
  const gv = gravelTex(); const gvm = std("#ffffff", { map: gv, roughness: 0.95 });
  const pathT = gv.clone(); pathT.needsUpdate = true; pathT.repeat.set(1.5, 6);
  const path = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.02, 20), [gvm, gvm, std("#ffffff", { map: pathT, roughness: 0.95 }), gvm, gvm, gvm]); path.position.set(0, 0.01, FACADE_Z + 10); path.receiveShadow = true; root.add(path);
  const fcT = gv.clone(); fcT.needsUpdate = true; fcT.repeat.set(6, 1.5);
  const fc = new THREE.Mesh(new THREE.BoxGeometry(HOUSE_W + 2, 0.02, 4), [gvm, gvm, std("#ffffff", { map: fcT, roughness: 0.95 }), gvm, gvm, gvm]); fc.position.set(0, 0.011, FACADE_Z + 2.2); fc.receiveShadow = true; root.add(fc);
  // grass tufts on the lawn edges near the camera
  const tuftM = std("#5e9a46", { roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 220; i++) { const x = (r() < 0.5 ? -1 : 1) * (1.8 + r() * 9), z = -12 + r() * 14; const tf = new THREE.Mesh(new THREE.ConeGeometry(0.05 + r() * 0.04, 0.16 + r() * 0.12, 4), tuftM); tf.position.set(x, 0.07, z); tf.rotation.set((r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4); root.add(tf); }
  // the house
  const H = BASE_H + 3 * FLOOR_H, D = 9, zc = FACADE_Z - D / 2;
  const bt = brickTex().clone(); bt.needsUpdate = true; bt.repeat.set(HOUSE_W / 1.0, H / 1.0);
  const brickM = std("#ffffff", { map: bt, roughness: 0.9 }), stoneM = std("#ffffff", { map: stoneTex(), roughness: 0.85 }), whiteM = std("#f6f3ea", { roughness: 0.45 });
  const glassM = new THREE.MeshStandardMaterial({ color: "#3e4e5a", roughness: 0.12, metalness: 0.4, envMap: env ?? null, envMapIntensity: 1.0 });
  rbox(root, HOUSE_W, H, D, 0.12, brickM, 0, H / 2, zc);
  rbox(root, HOUSE_W + 0.3, BASE_H, D + 0.3, 0.06, stoneM, 0, BASE_H / 2, zc);   // stone plinth
  for (let f = 1; f <= 3; f++) rbox(root, HOUSE_W + 0.16, 0.22, D + 0.16, 0.05, stoneM, 0, BASE_H + f * FLOOR_H - (f === 3 ? 0 : 0.1), zc);   // string courses + cornice
  rbox(root, HOUSE_W + 0.6, 0.3, D + 0.6, 0.08, stoneM, 0, H + 0.1, zc);
  for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { const y = BASE_H + 0.35 + k * 0.7; rbox(root, k % 2 ? 0.55 : 0.85, 0.32, 0.18, 0.04, stoneM, s * (HOUSE_W / 2 - (k % 2 ? 0.2 : 0.35)), y, FACADE_Z + 0.06); }   // quoins
  // projecting centre bay (slightly forward) with the doorway
  const bayW = 5.4; rbox(root, bayW, H, 0.6, 0.08, brickM, 0, H / 2, FACADE_Z + 0.3);
  // windows: 3 floors, 9 bays (the centre ground bay = the door)
  const win = (x: number, y: number, w: number, h: number, zf: number) => {
    rbox(root, w + 0.24, h + 0.24, 0.12, 0.04, whiteM, x, y, zf + 0.05);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM); gl.position.set(x, y, zf + 0.115); root.add(gl);
    rbox(root, 0.06, h, 0.06, 0.02, whiteM, x, y, zf + 0.14);
    for (let k = 1; k < 4; k++) rbox(root, w, 0.05, 0.06, 0.02, whiteM, x, y - h / 2 + (k * h) / 4, zf + 0.14);
    rbox(root, w + 0.4, 0.1, 0.24, 0.03, stoneM, x, y - h / 2 - 0.16, zf + 0.12);   // sill
    rbox(root, w + 0.36, 0.2, 0.14, 0.04, stoneM, x, y + h / 2 + 0.2, zf + 0.06);    // flat stone lintel
  };
  const bays = 9, step = (HOUSE_W - 2.4) / (bays - 1);
  for (let f = 0; f < 3; f++) for (let i = 0; i < bays; i++) { const x = -(HOUSE_W - 2.4) / 2 + i * step; if (f === 0 && i === 4) continue;
    const zf = Math.abs(x) < bayW / 2 ? FACADE_Z + 0.6 : FACADE_Z; win(x, BASE_H + f * FLOOR_H + 1.6, 1.05, f === 2 ? 1.7 : 2.2, zf); }
  // doorway: steps, stone surround, panelled door, pediment
  const dz = FACADE_Z + 0.6;
  for (let i = 0; i < 4; i++) rbox(root, 3.4 - i * 0.3, 0.18, 1.4 - i * 0.28, 0.04, stoneM, 0, 0.09 + i * 0.18, dz + 0.7 - i * 0.14);
  rbox(root, 2.1, 3.1, 0.2, 0.06, stoneM, 0, BASE_H + 1.55, dz + 0.04);
  rbox(root, 1.5, 2.6, 0.08, 0.04, std("#3e2a1e", { roughness: 0.55 }), 0, BASE_H + 1.3, dz + 0.16);
  for (const s of [-1, 1]) { rbox(root, 0.6, 1.1, 0.04, 0.02, std("#4a3222", { roughness: 0.55 }), s * 0.36, BASE_H + 1.9, dz + 0.21); rbox(root, 0.6, 1.0, 0.04, 0.02, std("#4a3222", { roughness: 0.55 }), s * 0.36, BASE_H + 0.65, dz + 0.21); }
  rbox(root, 0.08, 0.08, 0.06, 0.03, std("#c9a24a", { metalness: 0.7, roughness: 0.3 }), 0.55, BASE_H + 1.3, dz + 0.24);
  const ped = new THREE.Shape(); ped.moveTo(-1.5, 0); ped.lineTo(1.5, 0); ped.lineTo(0, 0.8); ped.closePath();
  const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), stoneM); pm.position.set(0, BASE_H + 3.15, dz - 0.05); pm.castShadow = true; root.add(pm);
  // slate roof: a hipped roof (rounded) with dormers + 4 chimneys
  const rt = roofHD("#4c505a", true).clone(); rt.needsUpdate = true; rt.repeat.set(6, 2);
  const roofM = std("#ffffff", { map: rt, roughness: 0.75 });
  const rh = 3.4, rg = new THREE.BufferGeometry(); const hw = HOUSE_W / 2 + 0.25, hd = D / 2 + 0.25, rid = hw - hd;
  const P = [[-hw, 0, hd], [hw, 0, hd], [hw, 0, -hd], [-hw, 0, -hd], [-rid, rh, 0], [rid, rh, 0]];
  const F = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]];
  const pos: number[] = [], uv: number[] = []; for (const [a, b, c] of F) for (const k of [a, b, c]) { pos.push(...P[k]); uv.push((P[k][0] + hw) / 4, (P[k][1] + Math.abs(P[k][2])) / 2); }
  rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); rg.computeVertexNormals();
  const roof = new THREE.Mesh(rg, roofM); roof.position.set(0, H + 0.25, zc); roof.castShadow = true; roof.receiveShadow = true; root.add(roof);
  for (const x of [-6.6, -2.2, 2.2, 6.6]) { const dg = new THREE.Group(); dg.position.set(x, H + 1.1, FACADE_Z - 0.7); root.add(dg);
    rbox(dg, 1.1, 1.3, 1.4, 0.06, whiteM, 0, 0, 0); const dw = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), glassM); dw.position.set(0, -0.05, 0.71); dg.add(dw);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.6, 4), roofM); cap.rotation.y = Math.PI / 4; cap.scale.set(0.9, 1, 1.2); cap.position.y = 0.92; dg.add(cap); }
  for (const x of [-8.5, -3.6, 3.6, 8.5]) { rbox(root, 0.9, 2.6, 1.3, 0.06, brickM, x, H + 2.3, zc); rbox(root, 1.1, 0.2, 1.5, 0.05, stoneM, x, H + 3.6, zc);
    for (const dx of [-0.2, 0.2]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.35, 12), std("#b0603e", { roughness: 0.8 })); pot.position.set(x + dx, H + 3.85, zc); root.add(pot); } }
  // hedges along the path + around the forecourt, topiary cones by the door, trees left and right
  const hm = std("#ffffff", { map: hedgeTex(), roughness: 0.95 });
  for (const s of [-1, 1]) { rbox(root, 0.8, 0.9, 9, 0.3, hm, s * 2.2, 0.45, FACADE_Z + 9.5); rbox(root, 7.5, 0.8, 0.8, 0.3, hm, s * 6.2, 0.4, FACADE_Z + 4.6);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.9, 18), hm); cone.position.set(s * 2.1, 1.0, FACADE_Z + 1.6); cone.castShadow = true; root.add(cone);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.5, 18), stoneM); pot.position.set(s * 2.1, 0.25, FACADE_Z + 1.6); root.add(pot); }
  for (const [x, z, sd, hh] of [[-15, -6, 3, 6.5], [15.5, -7, 5, 7], [-20, -14, 7, 7.5], [20, -15, 9, 7.2], [-11, 2, 11, 5.6], [12, 3, 13, 5.8]]) { const t = makeTree(sd, hh); t.position.set(x, 0, z); root.add(t); }
  // sky dome + clouds
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -10; root.add(sky);
  const clouds: THREE.Mesh[] = [];
  for (const [x, y, z, s, sd] of [[-40, 34, -120, 46, 1], [30, 40, -130, 54, 2], [70, 28, -110, 38, 3], [-80, 26, -100, 40, 4], [0, 52, -150, 60, 5]]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: cloudHD(sd), transparent: true, depthWrite: false, fog: false })); c.position.set(x, y, z); root.add(c); clouds.push(c); }
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m !== sky && !clouds.includes(m)) { m.receiveShadow = true; } });
  void V;
  return { root, sky, clouds };
};
