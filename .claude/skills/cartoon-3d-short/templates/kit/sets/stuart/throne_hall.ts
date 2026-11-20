// SET: THRONE HALL (Whipping Boy, 2026-11-12; Stuart England). A grand stone hall: warm limestone floor, tall round
// stone columns in two rows, a red carpet with gold borders up to a three-step dais, a gilded throne with red velvet,
// red-and-gold banners with a crown crest, tall arched windows glowing with warm daylight, wall sconces.
// Frame: floor y 0, the carpet runs along z from 3 (entrance) to the dais at z -8; throne seat at THRONE (y = seat).
// const th = makeThroneHall(env); scene.add(th.root);
import * as THREE from "three";
import { std, rbox, ctex, stoneTex } from "./util";
import { stoneHD } from "../../common/paint";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), R = Math.PI / 2;
export const DAIS_H = 0.45, THRONE_SEAT = DAIS_H + 0.5;
export const THRONE = V(0, DAIS_H, -8.55);       // the seated king's foot point (on the dais)
export const HALL_SPOTS = { front: V(0, DAIS_H, -7.55), floor: V(0, 0, -6.2) };

const carpetTex = () => ctex("wb_carpet", 256, 1024, (g, r) => {
  g.fillStyle = "#a02a26"; g.fillRect(0, 0, 256, 1024);
  for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "70,10,10" : "210,90,70"},0.12)`; g.fillRect(r() * 256, r() * 1024, 3, 3); }
  g.fillStyle = "#d0a442"; g.fillRect(0, 0, 30, 1024); g.fillRect(226, 0, 30, 1024);
  g.fillStyle = "#7a1c1a"; g.fillRect(30, 0, 8, 1024); g.fillRect(218, 0, 8, 1024);
});
const bannerTex = () => ctex("wb_banner", 256, 640, (g) => {
  g.fillStyle = "#a8282a"; g.fillRect(0, 0, 256, 640);
  g.fillStyle = "#d4a83e"; g.fillRect(0, 0, 256, 26); g.fillRect(0, 0, 18, 640); g.fillRect(238, 0, 18, 640);
  g.beginPath(); g.moveTo(0, 560); g.lineTo(128, 640); g.lineTo(256, 560); g.lineTo(256, 640); g.lineTo(0, 640); g.closePath(); g.fillStyle = "rgba(0,0,0,0)"; g.fill();
  // crown crest
  g.fillStyle = "#e0b448"; g.strokeStyle = "#6a1a18"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(58, 330); g.lineTo(58, 230); g.lineTo(93, 280); g.lineTo(128, 200); g.lineTo(163, 280); g.lineTo(198, 230); g.lineTo(198, 330); g.closePath(); g.fill(); g.stroke();
  g.fillRect(52, 330, 152, 34); g.strokeRect(52, 330, 152, 34);
  for (const x of [58, 128, 198]) { g.beginPath(); g.arc(x, x === 128 ? 196 : 226, 12, 0, 7); g.fill(); g.stroke(); }
});
const archWinTex = () => ctex("wb_archwin", 256, 768, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#d8e6ee"); gr.addColorStop(0.7, "#f6ecd2"); gr.addColorStop(1, "#ecdcb8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 768);
  g.strokeStyle = "#5a5248"; g.lineWidth = 10; for (let x = 64; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 768); g.stroke(); } for (let y = 96; y < 768; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
});
const lathe = (prof: [number, number][], m: THREE.Material, seg = 24) => { const o = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), seg), m); o.castShadow = o.receiveShadow = true; return o; };
/** an arch-topped panel shape (w x h, semicircle top) */
const archShape = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; };

export type ThroneHall = { root: THREE.Group; lights: THREE.Light[] };
export const makeThroneHall = (env?: THREE.Texture): ThroneHall => {
  const root = new THREE.Group(), lights: THREE.Light[] = [];
  const stoneM = std("#ffffff", { map: (() => { const t = stoneTex().clone(); t.needsUpdate = true; t.repeat.set(2, 3); return t; })(), roughness: 0.85 });
  const colM = std("#ddd0b8", { roughness: 0.8 }), gold = std("#d4a63e", { metalness: 0.7, roughness: 0.32 }), velvet = std("#a8242a", { roughness: 0.85 });
  if (env) for (const m of [gold, colM]) { m.envMap = env; m.envMapIntensity = 0.5; }
  // floor: big limestone flags
  const ft = stoneHD("wb_hallfloor", ["#d8c9b0", "#cfbfa4", "#e0d2ba", "#c6b598"], "#9a8a72"); ft.repeat.set(4, 7);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 16), std("#ffffff", { map: ft, roughness: 0.6 })); floor.rotation.x = -R; floor.position.set(0, 0, -3); floor.receiveShadow = true; root.add(floor);
  // carpet (thin slab) up to the dais
  const ct = carpetTex(); ct.repeat.set(1, 4);
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.014, 11), [velvet, velvet, std("#ffffff", { map: ct, roughness: 0.95 }), velvet, velvet, velvet]); carpet.position.set(0, 0.007, -1.8); carpet.receiveShadow = true; root.add(carpet);
  // dais: three rounded steps, carpet continues over them
  for (let i = 0; i < 3; i++) { const w = 5.2 - i * 0.6, d = 3.2 - i * 0.5; rbox(root, w, 0.15, d, 0.04, colM, 0, 0.075 + i * 0.15, -8.6 + i * 0.12); rbox(root, 1.7, 0.02, d + 0.02, 0.008, velvet, 0, 0.15 + i * 0.15 + 0.005, -8.6 + i * 0.12); }
  // throne: gilded frame, tall back with a rounded crest, red velvet seat + back, carved arms, lion-paw-ish feet
  const th = new THREE.Group(); th.position.set(0, DAIS_H, -9.0); root.add(th);
  rbox(th, 1.0, 0.16, 0.78, 0.05, gold, 0, 0.36, 0.05);   // seat frame
  rbox(th, 0.86, 0.1, 0.66, 0.05, velvet, 0, 0.47, 0.08);   // cushion
  for (const s of [-1, 1]) { rbox(th, 0.12, 1.9, 0.14, 0.05, gold, s * 0.5, 0.95, -0.3); rbox(th, 0.12, 0.3, 0.7, 0.05, gold, s * 0.5, 0.66, 0.05);
    const f = lathe([[0, 0], [0.08, 0], [0.09, 0.06], [0.05, 0.12], [0.06, 0.28], [0, 0.28]], gold, 12); f.position.set(s * 0.44, 0, 0.36); th.add(f);
    const f2 = f.clone(); f2.position.set(s * 0.44, 0, -0.26); th.add(f2);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), gold); knob.position.set(s * 0.5, 1.95, -0.3); th.add(knob); }
  rbox(th, 0.9, 1.25, 0.08, 0.05, velvet, 0, 1.12, -0.28);
  const crest = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(1.12, 0.62), { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }), gold); crest.position.set(0, 1.62, -0.36); th.add(crest);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), std("#2e5ab8", { roughness: 0.2, metalness: 0.2 })); gem.position.set(0, 1.98, -0.24); th.add(gem);
  // back wall with tall arched windows, side walls, columns
  const wt = stoneHD("wb_hallwall", ["#e2d6c0", "#d8cab2", "#e8dcc8", "#d0c2a8"], "#a89878").clone(); wt.needsUpdate = true; wt.repeat.set(3, 2);
  const wallM = std("#ffffff", { map: wt, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), wallM); back.position.set(0, 4, -10.4); back.receiveShadow = true; root.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallM); sw.position.set(s * 6, 4, -3); sw.rotation.y = -s * R; sw.receiveShadow = true; root.add(sw); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 16), std("#cdbb9c", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, 8, -3); root.add(ceil);
  const winM = std("#000000", { emissive: "#ffffff", emissiveMap: archWinTex(), emissiveIntensity: 0.9 });
  const archWin = (x: number, z: number, ry: number, w: number, hh: number, y0: number) => {
    const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; root.add(g);
    const pane = new THREE.Mesh(new THREE.ShapeGeometry(archShape(w, hh), 20), winM); pane.position.z = 0.01; g.add(pane);
    const frame = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = archShape(w + 0.3, hh + 0.15); s.holes.push(new THREE.Path(archShape(w, hh).getPoints(40))); return s; })(), { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }), colM); frame.position.set(0, -0.075, 0); g.add(frame);
    rbox(g, w + 0.5, 0.12, 0.3, 0.04, colM, 0, -0.12, 0.1);
  };
  for (const x of [-3.6, 3.6]) archWin(x, -10.39, 0, 1.3, 3.6, 2.2);
  for (const s of [-1, 1]) for (const z of [-5.6, -1.6]) archWin(s * 5.99, z, -s * R, 1.2, 3.4, 2.4);
  // columns: base, shaft with a gentle entasis, capital
  for (const s of [-1, 1]) for (const z of [-7.2, -4.6, -2.0, 0.6]) {
    const c = lathe([[0, 0], [0.42, 0], [0.42, 0.14], [0.36, 0.2], [0.36, 0.3], [0.3, 0.36], [0.32, 2.5], [0.29, 5.6], [0.34, 5.7], [0.44, 5.86], [0.48, 6.0], [0.48, 6.12], [0, 6.12]], colM, 28);
    c.position.set(s * 2.7, 0, z); root.add(c);
    rbox(root, 1.0, 0.2, 1.0, 0.04, colM, s * 2.7, 6.2, z);
    // banner hanging between the column and the wall
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.2), std("#ffffff", { map: bannerTex(), roughness: 0.9, side: THREE.DoubleSide })); b.position.set(s * 2.7, 4.5, z + 0.42); root.add(b);
    rbox(root, 1.0, 0.05, 0.05, 0.02, gold, s * 2.7, 5.62, z + 0.42);
  }
  // sconces with warm flames on the back wall + soft fills
  for (const x of [-1.9, 1.9]) { rbox(root, 0.16, 0.3, 0.12, 0.04, gold, x, 3.2, -10.32);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), std("#000000", { emissive: "#ffcf70", emissiveIntensity: 1.5 })); fl.scale.y = 1.8; fl.position.set(x, 3.45, -10.25); root.add(fl);
    const pl = new THREE.PointLight("#ffc880", 2.2, 6, 1.5); pl.position.set(x, 3.4, -9.9); root.add(pl); lights.push(pl); }
  const fill = new THREE.PointLight("#fff0d8", 6, 12, 1.4); fill.position.set(0, 4.2, -5.5); root.add(fill); lights.push(fill);
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.receiveShadow = true; });
  return { root, lights };
};
