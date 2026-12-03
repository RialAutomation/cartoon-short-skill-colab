// More sets for the film: YOUR BEDROOM as a kid (night fever, odd socks by day, Mamma asleep in the chair)
// and the SCHOOL STAGE (the play where you were the tree). Same rules: rounded solid shapes, natural tones,
// no outlines on scenery, >= 1 cm between overlapping surfaces.
import * as THREE from "three";
import { Models, V, std, rbox, at, put, oakFloor, plaster, gardenView, nightGarden } from "../sets";
import { ctex } from "../common/paint";

/** BEDROOM centred at (BX, 0, 0): back wall z = 0 with a window, bed along the back wall, nightstand + lamp, chair for Mamma */
export const BX = 60;
export type Bedroom = { root: THREE.Group; lamp: THREE.PointLight; spots: { bed: THREE.Vector3; seatY: number; chair: THREE.Vector3; chairSeat: number; basket: THREE.Vector3; under: THREE.Vector3 }; underSock: THREE.Group };
export const buildBedroom = (M: Models, tm: "day" | "night"): Bedroom => {
  const root = new THREE.Group(), H = 2.7, X0 = BX - 2.3, X1 = BX + 2.3, Z1 = 7;
  const ft = oakFloor().clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 2.4, Z1 / 2.4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#ffffff", { map: ft, roughness: 0.55 })); fl.rotation.x = -Math.PI / 2; fl.position.set(BX, 0, Z1 / 2); fl.receiveShadow = true; root.add(fl);
  const wt = plaster("ls_bplaster", "#f2e4b8", "rgba(190,160,100,A)");
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const t = wt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, h / 1.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std("#ffffff", { map: t, roughness: 0.95 })); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); };
  const WX0 = BX + 0.6, WX1 = BX + 1.7, WY0 = 1.0, WY1 = 2.1;
  wall(WX0 - X0, H, (X0 + WX0) / 2, H / 2, 0, 0); wall(X1 - WX1, H, (WX1 + X1) / 2, H / 2, 0, 0); wall(WX1 - WX0, WY0, (WX0 + WX1) / 2, WY0 / 2, 0, 0); wall(WX1 - WX0, H - WY1, (WX0 + WX1) / 2, (WY1 + H) / 2, 0, 0);
  wall(Z1, H, X0, H / 2, Z1 / 2, Math.PI / 2); wall(Z1, H, X1, H / 2, Z1 / 2, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#f6efe2")); ceil.rotation.x = Math.PI / 2; ceil.position.set(BX, H, Z1 / 2); root.add(ceil);
  const cream = std("#f4ecdb", { roughness: 0.6 }), wood = std("#a8743f", { roughness: 0.6 });
  for (const [w, h, x, y] of [[WX1 - WX0 + 0.12, 0.08, (WX0 + WX1) / 2, WY1 + 0.04], [WX1 - WX0 + 0.2, 0.07, (WX0 + WX1) / 2, WY0 - 0.03], [0.08, WY1 - WY0, WX0 - 0.02, (WY0 + WY1) / 2], [0.08, WY1 - WY0, WX1 + 0.02, (WY0 + WY1) / 2], [0.05, WY1 - WY0, (WX0 + WX1) / 2, (WY0 + WY1) / 2]] as number[][])
    root.add(at(rbox(w, h, 0.12, cream, 0.015), x, y, 0.02));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: tm === "day" ? gardenView("ls_garden_bed") : nightGarden("ls_night_bed") })); view.position.set((WX0 + WX1) / 2, 1.5, -1.6); root.add(view);
  // skirting
  root.add(at(rbox(X1 - X0, 0.1, 0.04, cream, 0.01), BX, 0.05, 0.03));
  // bed along the back wall (KayKit single bed, recoloured), striped duvet over it, pillow
  const bedC = V(BX - 0.9, 0, 0.62);
  root.add(put(M, "furn/bed_single_A", bedC.x, 0, bedC.z, { s: [0.5, 0.42, 0.5], ry: Math.PI / 2, tint: "#e8d8c0" }));
  const seatY = 0.36;
  // nightstand + lamp, shelf with books + toys, rug, toy box, laundry basket full of odd socks
  root.add(put(M, "furn/cabinet_small", BX + 0.15, 0, 0.3, { s: [0.42, 0.5, 0.4], tint: "#d8c0a0" }));
  root.add(put(M, "furn/lamp_table", BX + 0.15, 0.5, 0.3, { s: 0.36, tint: "#f6ead8" }));
  const lamp = new THREE.PointLight("#ffb466", tm === "night" ? 2.6 : 0, 5, 1.5); lamp.position.set(BX + 0.15, 0.82, 0.32); lamp.castShadow = tm === "night"; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; root.add(lamp);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd49a").multiplyScalar(tm === "night" ? 1.7 : 0.9) })); glow.position.copy(lamp.position); glow.visible = tm === "night"; root.add(glow);
  root.add(at(rbox(1.0, 0.04, 0.24, wood, 0.012), X0 + 0.9, 1.5, 0.14));
  root.add(put(M, "furn/book_set", X0 + 0.7, 1.52, 0.14, { s: 0.35 }));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), std("#d8432e", { roughness: 0.5 })); ball.position.set(X0 + 1.15, 1.61, 0.14); ball.castShadow = true; root.add(ball);
  root.add(put(M, "furn/rug_oval_A", BX - 0.2, 0, 2.0, { s: [0.6, 0.3, 0.6], tint: "#c8b8a0" }));
  const tb = rbox(0.6, 0.38, 0.38, std("#5a86b0", { roughness: 0.6 }), 0.04); tb.position.set(X1 - 0.5, 0.19, 1.4); root.add(tb);
  // a framed drawing (a house + sun) and a height chart on the wall
  const drawTex = ctex("ls_kiddraw", 400, 300, (g) => { g.fillStyle = "#fbf8ee"; g.fillRect(0, 0, 400, 300); g.strokeStyle = "#c8322a"; g.lineWidth = 8; g.strokeRect(120, 140, 160, 120); g.beginPath(); g.moveTo(110, 145); g.lineTo(200, 70); g.lineTo(290, 145); g.stroke();
    g.fillStyle = "#f0c030"; g.beginPath(); g.arc(330, 60, 34, 0, 7); g.fill(); g.strokeStyle = "#4a9a40"; g.beginPath(); g.moveTo(0, 270); g.lineTo(400, 270); g.stroke(); });
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), std("#ffffff", { map: drawTex, roughness: 0.9 })); dr.position.set(BX - 0.9, 1.55, 0.015); root.add(dr);
  root.add(at(rbox(0.56, 0.44, 0.02, wood, 0.008), BX - 0.9, 1.55, 0.005));
  // laundry basket (wicker, open) with odd socks spilling + one sock half under the bed
  const B = V(BX + 0.75, 0, 1.55), wick = std("#c8a068", { roughness: 0.9 });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.36, 28, 1, true), wick); basket.position.set(B.x, 0.18, B.z); basket.castShadow = true; root.add(basket);
  const bb = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), wick); bb.rotation.x = -Math.PI / 2; bb.position.set(B.x, 0.01, B.z); root.add(bb);
  const SOCK = ["#d8432e", "#2f6eb8", "#f0c030", "#4a9a5a", "#f4f0e6", "#8a5ab0", "#e87ab0"];
  const sock = (x: number, y: number, z: number, ry: number, c: string, rz = 0) => { const g = new THREE.Group(), m = std(c, { roughness: 0.95 });
    const leg = rbox(0.06, 0.14, 0.035, m, 0.016); leg.position.set(0, 0.07, 0); g.add(leg); const foot = rbox(0.11, 0.055, 0.04, m, 0.018); foot.position.set(0.03, 0.0, 0); g.add(foot);
    const cuff = rbox(0.065, 0.025, 0.04, std("#f4f0e6", { roughness: 0.95 }), 0.01); cuff.position.set(0, 0.14, 0); g.add(cuff);
    g.position.set(x, y, z); g.rotation.set(0, ry, rz); g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); root.add(g); return g; };
  for (let k = 0; k < 9; k++) sock(B.x + Math.sin(k * 2.1) * 0.12, 0.3 + (k % 3) * 0.03, B.z + Math.cos(k * 1.7) * 0.1, k * 0.9, SOCK[k % SOCK.length], Math.PI / 2 * ((k % 2) * 0.8));
  for (let k = 0; k < 4; k++) sock(B.x - 0.4 + k * 0.17, 0.02, B.z + 0.35 + (k % 2) * 0.1, k * 1.3, SOCK[(k + 3) % SOCK.length], Math.PI / 2);
  const under = V(bedC.x + 0.35, 0.02, 1.08); const underSock = sock(under.x, under.y, under.z, 0.4, "#2f6eb8", Math.PI / 2);
  // Mamma's chair beside the bed (bedside vigil)
  const chair = V(BX + 0.0, 0, 1.35);
  root.add(put(M, "furn/chair_A_wood", chair.x, 0, chair.z - 0.08, { s: [0.55, 0.42, 0.55], ry: -0.4, tint: "#e0c8a8" }));
  return { root, lamp, spots: { bed: V(bedC.x + 0.05, 0, 0.75), seatY, chair, chairSeat: 0.36, basket: B, under }, underSock };
};

/** SCHOOL STAGE centred at (SX, 0, 0): stage platform at the back (front edge z = 1.6), red curtains, painted backdrop,
 *  front row of chairs at z ~ 3.3 facing the stage (-z) */
export const SX = 90;
export type Stage = { root: THREE.Group; chairs: THREE.Object3D[]; spots: { stage: THREE.Vector3; stageY: number; row: THREE.Vector3[]; mom: THREE.Vector3 } };
export const buildStage = (M: Models): Stage => {
  const root = new THREE.Group(), H = 4.2, X0 = SX - 4, X1 = SX + 4, Z1 = 9, SY = 0.6;
  const ft = oakFloor().clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 2.4, Z1 / 2.4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#ffffff", { map: ft, roughness: 0.55 })); fl.rotation.x = -Math.PI / 2; fl.position.set(SX, 0, Z1 / 2); fl.receiveShadow = true; root.add(fl);
  const wm = std("#e8dcc0", { roughness: 0.95 });
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); };
  wall(X1 - X0, H, SX, H / 2, -0.4, 0); wall(Z1, H, X0, H / 2, Z1 / 2, Math.PI / 2); wall(Z1, H, X1, H / 2, Z1 / 2, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#efe6d4")); ceil.rotation.x = Math.PI / 2; ceil.position.set(SX, H, Z1 / 2); root.add(ceil);
  // stage platform (wood, rounded nosing) + front steps
  const deck = std("#ffffff", { map: (() => { const t = oakFloor().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 0.8); return t; })(), roughness: 0.5 });
  root.add(at(rbox(6.0, SY, 2.0, deck, 0.03), SX, SY / 2, 0.6));
  root.add(at(rbox(6.04, 0.08, 0.1, std("#7a4a2a", { roughness: 0.6 }), 0.03), SX, SY - 0.04, 1.6));
  root.add(at(rbox(1.0, SY / 2, 0.35, std("#9a6a3e"), 0.02), SX + 2.2, SY / 4, 1.78));
  // painted backdrop: hills, sun, cardboard clouds
  const bd = ctex("ls_backdrop", 1024, 512, (g) => { const sk = g.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, "#7fb2dc"); sk.addColorStop(1, "#d6e8ee"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = "#f2c440"; g.beginPath(); g.arc(820, 120, 70, 0, 7); g.fill(); g.fillStyle = "#8ac06a"; g.beginPath(); g.ellipse(250, 520, 420, 200, 0, 0, 7); g.fill(); g.fillStyle = "#76b05a"; g.beginPath(); g.ellipse(800, 540, 420, 190, 0, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; for (const [x, y] of [[220, 110], [520, 80]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 40, y + Math.sin(k) * 8, 46, 28, 0, 0, 7); g.fill(); } });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), std("#ffffff", { map: bd, roughness: 0.9 })); back.position.set(SX, SY + 1.4, -0.32); root.add(back);
  // red velvet curtains (wavy, gathered at the sides) + valance
  const red = std("#a82a26", { roughness: 0.85, side: THREE.DoubleSide });
  const drape = (w: number, h: number) => { const g = new THREE.PlaneGeometry(w, h, 40, 4), pa = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.06 * Math.sin(pa.getX(i) * 22)); g.computeVertexNormals(); return new THREE.Mesh(g, red); };
  for (const sx of [-1, 1]) { const d = drape(1.3, H - SY - 0.2); d.position.set(SX + sx * 2.65, SY + (H - SY - 0.2) / 2, 1.2); d.castShadow = true; root.add(d); }
  const val = drape(6.4, 0.6); val.position.set(SX, H - 0.5, 1.25); root.add(val);
  // a cardboard bush prop on stage
  const bush = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), std("#5a9a4a", { roughness: 0.9 })); bush.scale.set(1.4, 0.8, 0.5); bush.position.set(SX - 1.6, SY + 0.25, 0.4); bush.castShadow = true; root.add(bush);
  // front row of chairs (facing the stage = -z) + a second row
  const row: THREE.Vector3[] = [], chairs: THREE.Object3D[] = [];
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const x = SX - 2.5 + k * 1.0, z = 3.4 + r * 1.1, ch = put(M, "furn/chair_A_wood", x, 0, z, { s: [0.5, 0.42, 0.5], ry: Math.PI, tint: "#d8b890" }); root.add(ch); chairs.push(ch); row.push(V(x, 0, z)); }
  return { root, chairs, spots: { stage: V(SX + 0.3, SY, 0.9), stageY: SY, row, mom: V(SX - 0.5, 0, 3.0) } };
};
