// Renting From the Government - the world. One suburban street built once:
//   his house (light-blue siding, white trim, porch, picket fence, mailbox, lumpy tree) centred at the origin, front +z
//   backyard (shed frame, lumber, sawhorse + plan, back fence) behind it (-z)
//   the neighbour's dirt lot with the PUMP JACK to the left (-x) behind a low wooden fence
//   the street (+z) with cones, a ROAD WORK AHEAD sign and the BULLDOZER
//   the UNDERGROUND CUT-AWAY (a textbook layer-cake slice under the front lawn), shown only in its shot
// New kit pieces (saved to templates/kit/sets/suburb/): makeHouse, makePickets, makeMailbox, makePumpJack,
// makeBulldozer, makeCutaway, makeTaxSign, makeCone, makeRoadSign, makeShedFrame, makeSawhorse.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rep, grassHD, roofHD, cloudHD, rng } from "../../common/paint";

const R = Math.PI / 2;
export const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
export const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.002, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 20) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};

// ------------------------------------------------------------------ painted textures
/** horizontal lap siding: soft shadow line under every board, gentle grain + colour drift. 1 tile = 2 m x 2 m */
const siding = (col: string) => ctex("siding" + col, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  const n = 12, h = 512 / n;
  for (let i = 0; i < n; i++) {
    const y = i * h; const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, "rgba(255,255,255,0.16)"); gr.addColorStop(0.75, "rgba(255,255,255,0)"); gr.addColorStop(0.92, "rgba(30,50,80,0.10)"); gr.addColorStop(1, "rgba(30,45,70,0.32)");
    g.fillStyle = gr; g.fillRect(0, y, 512, h);
    for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "40,60,90"},0.04)`; g.fillRect(r() * 512, y + 2, 40 + r() * 140, h - 5); }
  }
});
const concrete = () => ctex("concrete", 512, 512, (g, r) => {
  g.fillStyle = "#cfcbc2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "70,65,60"},${0.05 + r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  g.fillStyle = "rgba(90,85,78,0.45)"; g.fillRect(0, 0, 512, 4); g.fillRect(0, 0, 4, 512);   // slab joints (1 tile = 1.5 m)
});
const asphalt = () => ctex("asphalt", 512, 512, (g, r) => {
  g.fillStyle = "#6c6e70"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = `rgba(${v > 0.5 ? "200,200,195" : "30,30,32"},${0.08 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(40,40,42,0.08)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 40 + r() * 80, 20 + r() * 40, r() * 3, 0, 7); g.fill(); }
});
const dirt = () => ctex("dirt", 512, 512, (g, r) => {
  g.fillStyle = "#a07c55"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "190,150,105" : "120,88,58"},0.3)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 50 + r() * 90, 30 + r() * 60, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "225,200,160" : "85,60,40"},${0.2 + r() * 0.25})`; g.beginPath(); g.arc(r() * 512, r() * 512, 0.8 + r() * 1.8, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, s = 3 + r() * 5; g.fillStyle = ["#8f8a82", "#a59c8e", "#7d766c"][i % 3]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(x - s * 0.3, y - s * 0.3, s * 0.35, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(80,58,36,0.35)"; g.lineWidth = 5; for (let k = 0; k < 2; k++) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 180 + k * 70 + Math.sin(x / 50) * 8); g.stroke(); }   // tyre tracks
});
const woodTex = (key: string, base: string) => ctex("wood" + key, 256, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? "255,235,200" : "70,40,20"},${0.08 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + 4, 512); g.stroke(); }
  for (let i = 0; i < 3; i++) { g.strokeStyle = "rgba(70,40,20,0.25)"; g.lineWidth = 2; g.beginPath(); g.ellipse(r() * 256, r() * 512, 6, 14, 0, 0, 7); g.stroke(); }
});

// ------------------------------------------------------------------ house
export type House = { g: THREE.Group; door: THREE.Vector3; glass: THREE.MeshStandardMaterial; leaf: THREE.Group };
/** two-storey suburban house: lap siding, white corner boards + trim, gable roof with shingles and fascia, white
 *  framed windows with shutters, a white panelled front door, a porch with two steps, two columns and a little roof.
 *  w x d footprint, front faces +z, origin = centre of the footprint on the ground. */
export const makeHouse = (o: { col: string; shutter?: string; roof?: string; door?: string; seed?: number; back?: boolean } = { col: "#9fc3dd" }): House => {
  const g = new THREE.Group(), W = 9, D = 7, H1 = 2.7, H = 5.3, white = std("#f7f5ef", { roughness: 0.5 });
  const wallM = new THREE.MeshStandardMaterial({ map: rep(siding(o.col), W / 2, H / 2), roughness: 0.8 });
  const sideM = new THREE.MeshStandardMaterial({ map: rep(siding(o.col), D / 2, H / 2), roughness: 0.8 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 2, 0.05), [sideM, sideM, white, white, wallM, wallM]);
  body.position.y = H / 2 + 0.25; body.castShadow = body.receiveShadow = true; g.add(body);
  rbox(g, W + 0.12, 0.3, D + 0.12, 0.04, std("#b9b2a6", { roughness: 0.95 }), 0, 0.15, 0);   // foundation
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rbox(g, 0.2, H, 0.2, 0.04, white, sx * W / 2, H / 2 + 0.25, sz * D / 2);   // corner boards
  for (const sz of [-1, 1]) rbox(g, W + 0.1, 0.16, 0.1, 0.03, white, 0, H1 + 0.3, sz * (D / 2 + 0.03));   // floor band
  // gable roof (ridge along x)
  const rh = 2.2, ov = 0.45, shape = new THREE.Shape([new THREE.Vector2(-D / 2 - ov, 0), new THREE.Vector2(0, rh + ov * rh / (D / 2)), new THREE.Vector2(D / 2 + ov, 0)]);
  const gableM = new THREE.MeshStandardMaterial({ map: rep(siding(o.col), D / 2, rh / 2), roughness: 0.8 });
  for (const sx of [-1, 1]) { const tri = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(0, rh), new THREE.Vector2(D / 2, 0)])), gableM);
    tri.rotation.y = sx * R; tri.position.set(sx * (W / 2 + 0.005), H + 0.25, 0); tri.castShadow = true; g.add(tri); }
  const slope = Math.atan2(rh, D / 2), L = Math.hypot(D / 2, rh) + ov * 1.1;
  const roofM = new THREE.MeshStandardMaterial({ map: rep(roofHD(o.roof ?? "#6f625a"), 3, 2), roughness: 0.85 });
  for (const sz of [-1, 1]) {
    const pl = rbox(g, W + 2 * ov, 0.14, L, 0.04, roofM, 0, 0, 0);
    pl.rotation.x = sz * slope; pl.position.set(0, H + 0.25 + rh / 2 - 0.02, sz * (D / 4 + 0.08 - 0.02));
    const fas = rbox(g, W + 2 * ov + 0.04, 0.2, 0.08, 0.02, white, 0, 0, 0); fas.rotation.x = sz * slope;
    fas.position.set(0, H + 0.25 + rh / 2 - 0.02 - Math.sin(slope) * L / 2 * 1 - 0.06, sz * (D / 4 + Math.cos(slope) * L / 2 + 0.06));
  }
  rbox(g, W + 2 * ov, 0.12, 0.26, 0.05, std("#5f544d"), 0, H + 0.25 + rh + 0.03, 0);   // ridge cap
  void shape;
  // chimney (brick-red, rounded)
  rbox(g, 0.7, 2.2, 0.7, 0.06, std("#a85a44", { roughness: 0.9 }), W / 2 - 1.3, H + 1.8, -1.2);
  // windows: white frame, cross mullions (thick), mid-blue glass with soft sky reflection, shutters
  const glassT = canvasTex(128, 256, (c) => { const gr = c.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, "#cfe3f2"); gr.addColorStop(0.45, "#7fa5c4"); gr.addColorStop(1, "#5d7f9e"); c.fillStyle = gr; c.fillRect(0, 0, 128, 256);
    c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.moveTo(20, 0); c.lineTo(60, 0); c.lineTo(10, 120); c.lineTo(0, 120); c.fill(); c.fillStyle = "rgba(240,230,210,0.5)"; c.fillRect(0, 200, 128, 56); });
  const glassM = new THREE.MeshStandardMaterial({ map: glassT, roughness: 0.15, metalness: 0.1 });
  const shutM = std(o.shutter ?? "#3f5f7f", { roughness: 0.6 });
  const win = (x: number, y: number, face: number, w = 1.1, h = 1.4) => {
    const p = new THREE.Group(); p.position.set(face === 0 ? x : face * (W / 2 + 0.01), y, face === 0 ? (x > 900 ? 0 : D / 2 + 0.01) : x); if (face) p.rotation.y = face * R;
    g.add(p); return { p, w, h };
  };
  const winOn = (p: THREE.Group, w: number, h: number, shutters = true) => {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM); gl.position.z = 0.02; p.add(gl);
    rbox(p, w + 0.2, 0.12, 0.12, 0.03, white, 0, h / 2 + 0.04, 0.05); rbox(p, w + 0.32, 0.1, 0.18, 0.03, white, 0, -h / 2 - 0.04, 0.07);
    for (const s of [-1, 1]) rbox(p, 0.1, h + 0.1, 0.12, 0.03, white, s * (w / 2 + 0.03), 0, 0.05);
    rbox(p, 0.06, h, 0.06, 0.02, white, 0, 0, 0.05); rbox(p, w, 0.06, 0.06, 0.02, white, 0, 0.05, 0.05);
    if (shutters) for (const s of [-1, 1]) { const sh = rbox(p, 0.38, h + 0.06, 0.05, 0.02, shutM, s * (w / 2 + 0.3), 0, 0.03);
      for (let k = 0; k < 6; k++) rbox(p, 0.3, 0.025, 0.02, 0.008, std("#2f4a64"), s * (w / 2 + 0.3), -h / 2 + 0.15 + k * (h - 0.3) / 5, 0.06); void sh; }
  };
  const front = (x: number, y: number, z: number, w: number, h: number, sh = true) => { const p = new THREE.Group(); p.position.set(x, y, z); g.add(p); winOn(p, w, h, sh); return p; };
  const fz = D / 2 + 0.01, bz = -D / 2 - 0.01;
  front(-2.9, 1.65, fz, 1.15, 1.4); front(2.6, 1.65, fz, 1.6, 1.4);
  front(-2.9, 4.2, fz, 1.1, 1.3); front(0.0, 4.2, fz, 1.1, 1.3); front(2.8, 4.2, fz, 1.1, 1.3);
  const backs = [front(-2.6, 1.65, bz, 1.2, 1.4), front(2.9, 1.65, bz, 1.2, 1.4), front(-2.6, 4.2, bz, 1.1, 1.3), front(2.6, 4.2, bz, 1.1, 1.3)]; for (const b of backs) b.rotation.y = Math.PI;
  for (const s of [-1, 1]) { const p = front(s * (W / 2 + 0.01), 4.2, 0, 1.0, 1.2, false); p.rotation.y = s * R; const q = front(s * (W / 2 + 0.01), 1.65, 1.2, 1.0, 1.2, false); q.rotation.y = s * R; }
  void win;
  // front door (white, 6 raised panels, brass knob) + frame + a little window over it
  const door = new THREE.Group(); door.position.set(-0.6, 0.55, fz); g.add(door);
  const dW = 1.0, dH = 2.05, doorM = std(o.door ?? "#fbfaf6", { roughness: 0.45 });
  // the door leaf swings OUT on its left hinge (leaf.rotation.y = -open); behind it a warm painted hallway
  const leaf = new THREE.Group(); leaf.position.set(-dW / 2, 0, 0.0); door.add(leaf);
  rbox(leaf, dW, dH, 0.08, 0.02, doorM, dW / 2, dH / 2, 0.035);
  for (let r2 = 0; r2 < 3; r2++) for (const s of [-1, 1]) rbox(leaf, 0.32, r2 === 1 ? 0.5 : 0.42, 0.04, 0.015, std("#f2efe6", { roughness: 0.5 }), dW / 2 + s * 0.22, 0.4 + r2 * 0.62, 0.085);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), std("#c9a24a", { metalness: 0.7, roughness: 0.3 })); knob.position.set(dW / 2 + 0.38, 1.0, 0.115); leaf.add(knob);
  const hallT = canvasTex(256, 512, (c) => { c.fillStyle = "#e8d6b8"; c.fillRect(0, 0, 256, 512); c.fillStyle = "#b07a48"; c.fillRect(0, 400, 256, 112); c.fillStyle = "#9a6a3c"; for (let y = 410; y < 512; y += 26) c.fillRect(0, y, 256, 3);
    c.fillStyle = "#b5563a"; c.fillRect(40, 440, 176, 72); c.fillStyle = "#6a4a2e"; c.fillRect(70, 120, 116, 90); c.fillStyle = "#9fc3dd"; c.fillRect(80, 130, 96, 70); c.fillStyle = "#6fa04a"; c.fillRect(80, 170, 96, 30);
    const gr = c.createRadialGradient(200, 300, 4, 200, 300, 90); gr.addColorStop(0, "rgba(255,226,170,0.9)"); gr.addColorStop(1, "rgba(255,226,170,0)"); c.fillStyle = gr; c.fillRect(100, 200, 200, 200); c.fillStyle = "#f2e2c0"; c.beginPath(); c.moveTo(185, 280); c.lineTo(215, 280); c.lineTo(222, 305); c.lineTo(178, 305); c.fill(); c.fillStyle = "#6a4a2e"; c.fillRect(197, 305, 6, 95); });
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(dW, dH), new THREE.MeshStandardMaterial({ map: hallT, roughness: 0.9 })); hall.position.set(0, dH / 2, -0.004); door.add(hall);
  for (const s of [-1, 1]) rbox(door, 0.14, dH + 0.14, 0.14, 0.03, white, s * (dW / 2 + 0.07), dH / 2 + 0.07, 0.03);
  rbox(door, dW + 0.42, 0.16, 0.16, 0.03, white, 0, dH + 0.14, 0.04);
  // porch: deck, two steps, two columns, a small roof
  const deckM = new THREE.MeshStandardMaterial({ map: rep(woodTex("deck", "#a3825d"), 4, 1), roughness: 0.8 });
  const px = -0.6, pw = 3.4, pd = 1.8, ph = 0.55;
  rbox(g, pw, ph, pd, 0.04, deckM, px, ph / 2, D / 2 + pd / 2);
  rbox(g, pw + 0.06, 0.1, pd + 0.04, 0.03, white, px, ph - 0.085, D / 2 + pd / 2 + 0.01);   // trim band top 3.5 cm BELOW the deck top (was coplanar -> z-fighting flicker)
  for (let k = 0; k < 2; k++) rbox(g, 1.5, ph / 3 * (2 - k), 0.36, 0.03, std("#d8d2c6", { roughness: 0.9 }), px, ph / 6 * (2 - k), D / 2 + pd + 0.18 + k * 0.36);
  for (const s of [-1, 1]) { cyl(g, 0.09, 0.11, 2.3, white, px + s * (pw / 2 - 0.15), ph + 1.15, D / 2 + pd - 0.15); rbox(g, 0.28, 0.12, 0.28, 0.03, white, px + s * (pw / 2 - 0.15), ph + 0.06, D / 2 + pd - 0.15); }
  const pr = rbox(g, pw + 0.4, 0.14, pd + 0.4, 0.04, roofM, px, ph + 2.42, D / 2 + pd / 2); pr.rotation.x = 0.18;
  rbox(g, pw + 0.44, 0.18, 0.08, 0.02, white, px, ph + 2.24, D / 2 + pd + 0.2);
  // porch light + house number plate
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshStandardMaterial({ color: "#fff4d6", emissive: "#ffd99a", emissiveIntensity: 0.6 })); lamp.position.set(px + 0.95, ph + 1.75, fz + 0.12); g.add(lamp);
  // planters / bushes under the front windows (rounded)
  const bushM = std("#4f8a3a", { roughness: 0.9 });
  for (const x of [-3.6, -2.4, 1.9, 3.3]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 12), bushM); b.scale.set(1.2, 0.8, 0.9); b.position.set(x, 0.35, D / 2 + 0.45); b.castShadow = true; g.add(b);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), std("#5f9a45", { roughness: 0.9 })); b2.position.set(x + 0.3, 0.5, D / 2 + 0.5); g.add(b2); }
  // back door (rear) + back steps
  if (o.back !== false) { const bd = new THREE.Group(); bd.position.set(0.4, 0.3, bz); bd.rotation.y = Math.PI; g.add(bd); rbox(bd, 0.95, 2.0, 0.08, 0.02, std("#f3f1ea"), 0, 1.0, 0.02);
    for (const s of [-1, 1]) rbox(bd, 0.12, 2.1, 0.12, 0.03, white, s * 0.54, 1.05, 0.03); rbox(g, 1.6, 0.3, 0.9, 0.03, std("#d8d2c6"), 0.4, 0.15, bz - 0.45); }
  return { g, door: new THREE.Vector3(-0.6, 0.55 + 1.1, fz + 0.09), glass: glassM, leaf };
};

// ------------------------------------------------------------------ fences, mailbox, signs, cones
/** white picket fence along x from x0 to x1 at z (pickets with pointed tops, two rails, posts with caps) */
export const makePickets = (x0: number, x1: number, h = 0.8, col = "#f7f5ef", rot = 0) => {
  const g = new THREE.Group(), m = std(col, { roughness: 0.55 });
  const pk = new THREE.Shape([new THREE.Vector2(-0.045, 0), new THREE.Vector2(0.045, 0), new THREE.Vector2(0.045, h - 0.07), new THREE.Vector2(0, h), new THREE.Vector2(-0.045, h - 0.07)]);
  const geo = new THREE.ExtrudeGeometry(pk, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 });
  const n = Math.round((x1 - x0) / 0.16), inst = new THREE.InstancedMesh(geo, m, n + 1), M = new THREE.Matrix4();
  for (let i = 0; i <= n; i++) { M.makeTranslation(x0 + i * 0.16, 0, 0.02); inst.setMatrixAt(i, M); }
  inst.castShadow = inst.receiveShadow = true; g.add(inst);
  for (const y of [0.22, h - 0.22]) rbox(g, x1 - x0, 0.07, 0.04, 0.015, m, (x0 + x1) / 2, y, -0.04);   // rails 3 cm behind the pickets (2 mm gap shimmered)
  for (let x = x0; x <= x1 + 0.01; x += 2) { rbox(g, 0.1, h + 0.08, 0.1, 0.02, m, x, (h + 0.08) / 2, -0.02); rbox(g, 0.14, 0.05, 0.14, 0.02, m, x, h + 0.1, -0.02); }
  g.rotation.y = rot; return g;
};
/** low brown wooden board fence (neighbour lot / backyard) along x */
export const makeBoardFence = (x0: number, x1: number, h = 1.0) => {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: rep(woodTex("fence", "#9a7048"), 1, 1), roughness: 0.85 });
  for (let x = x0; x < x1 - 0.05; x += 0.2) { const b = rbox(g, 0.18, h, 0.03, 0.01, m, x + 0.1, h / 2, 0); b.scale.y = 0.97 + ((x * 7.3) % 1) * 0.06; }
  for (const y of [0.2, h - 0.2]) rbox(g, x1 - x0, 0.08, 0.05, 0.015, std("#7d5a3a"), (x0 + x1) / 2, y, -0.04);
  for (let x = x0; x <= x1 + 0.01; x += 2.4) rbox(g, 0.1, h + 0.06, 0.1, 0.02, std("#7d5a3a"), x, (h + 0.06) / 2, -0.06);
  return g;
};
/** classic curbside mailbox on a wooden post: rounded-top metal box, door (open 0..1), red flag (up 0..1) */
export const makeMailbox = () => {
  const g = new THREE.Group(), post = std("#8a6440", { roughness: 0.85 }), metal = std("#3d4a5c", { roughness: 0.35, metalness: 0.5 });
  rbox(g, 0.1, 1.0, 0.1, 0.02, post, 0, 0.5, 0); rbox(g, 0.22, 0.04, 0.5, 0.01, post, 0, 1.0, 0);
  const sh = new THREE.Shape(); sh.moveTo(-0.13, 0); sh.lineTo(0.13, 0); sh.lineTo(0.13, 0.15); sh.absarc(0, 0.15, 0.13, 0, Math.PI, false); sh.lineTo(-0.13, 0);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.48, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), metal);
  body.position.set(0, 1.03, -0.24); body.castShadow = true; g.add(body);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.24), std("#1e242c")); inner.position.set(0, 1.17, 0.245); g.add(inner);
  const doorPivot = new THREE.Group(); doorPivot.position.set(0, 1.03, 0.25); g.add(doorPivot);
  const dm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), std("#4a586c", { roughness: 0.35, metalness: 0.5 })); doorPivot.add(dm);
  const flagPivot = new THREE.Group(); flagPivot.position.set(0.15, 1.12, -0.05); g.add(flagPivot);
  rbox(flagPivot, 0.02, 0.26, 0.03, 0.008, std("#c8302a", { roughness: 0.4 }), 0, 0.13, 0); rbox(flagPivot, 0.02, 0.08, 0.12, 0.008, std("#c8302a", { roughness: 0.4 }), 0, 0.22, 0.06);
  const env = new THREE.Group(); env.position.set(0, 1.08, 0.05); g.add(env); env.visible = false;
  for (let i = 0; i < 3; i++) rbox(env, 0.2, 0.012, 0.3, 0.004, std(i % 2 ? "#f6f2e6" : "#efe6d0"), 0, i * 0.014, 0);
  return { g, setDoor: (k: number) => { doorPivot.rotation.x = k * 1.5; }, setFlag: (k: number) => { flagPivot.rotation.z = k * 0 + (1 - k) * -R; }, env };
};
/** orange traffic cone with two white bands, rounded, on a square black base */
export const makeCone = () => {
  const g = new THREE.Group(), org = std("#f26a1b", { roughness: 0.45 }), wh = std("#f5f5f0", { roughness: 0.4 });
  rbox(g, 0.42, 0.05, 0.42, 0.02, std("#262626", { roughness: 0.8 }), 0, 0.025, 0);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.15, 0.62, 24), org); c.position.y = 0.36; c.castShadow = true; g.add(c);
  for (const [y, r0] of [[0.42, 0.093], [0.26, 0.122]] as const) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0 + 0.012, 0.07, 24), wh); b.position.y = y; g.add(b); }
  return g;
};
/** orange diamond ROAD WORK AHEAD sign on a stand */
export const makeRoadSign = () => {
  const g = new THREE.Group();
  const t = canvasTex(512, 512, (c) => { c.fillStyle = "#f28a1e"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#1c1c1c"; c.lineWidth = 22; c.strokeRect(30, 30, 452, 452);
    c.save(); c.translate(256, 256); c.rotate(-Math.PI / 4); c.fillStyle = "#151515"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 64px Arial, sans-serif";
    c.fillText("ROAD", 0, -70); c.fillText("WORK", 0, 0); c.fillText("AHEAD", 0, 70); c.restore(); });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); face.rotation.z = Math.PI / 4; face.position.set(0, 1.35, 0.03); g.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), std("#9a9a9a")); back.rotation.set(0, Math.PI, Math.PI / 4); back.position.set(0, 1.35, 0.02); g.add(back);
  for (const s of [-1, 1]) { const leg = rbox(g, 0.05, 1.1, 0.05, 0.015, std("#4a4a4a", { metalness: 0.5, roughness: 0.4 }), s * 0.25, 0.55, -0.1); leg.rotation.z = s * 0.25; }
  return g;
};
/** text board helper: rounded board with a painted face */
export const textBoard = (w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, edge = "#f7f5ef") => {
  const g = new THREE.Group(), W = 1024, H = Math.round((1024 * h) / w);
  rbox(g, w + 0.06, h + 0.06, 0.05, 0.02, std(edge, { roughness: 0.6 }), 0, 0, 0);
  const t = canvasTex(W, H, (c) => draw(c, W, H)); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 })); f.position.z = 0.027; g.add(f);
  return g;
};
const ctxText = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col: string, font = "900", fam = "Arial Black, Arial, sans-serif") => {
  c.font = `${font} ${px}px ${fam}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y);
};
/** the orange NOTICE: TAX SALE paper for the door */
export const makeNotice = () => textBoard(0.78, 1.0, (c, W, H) => {
  c.fillStyle = "#ff8a1c"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd9a8"; c.fillRect(30, 30, W - 60, 10); c.fillRect(30, H - 40, W - 60, 10);
  ctxText(c, "NOTICE", W / 2, H * 0.22, 210, "#1a1a1a"); c.fillStyle = "#1a1a1a"; c.fillRect(90, H * 0.36, W - 180, 14);
  ctxText(c, "TAX", W / 2, H * 0.53, 250, "#b0120c"); ctxText(c, "SALE", W / 2, H * 0.78, 250, "#b0120c");
  c.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i < 4; i++) c.fillRect(160, H * 0.9 + i * 0, W - 320, 6);
}, "#ff9a30");
/** the lawn sign: TAX SALE / COUNTY PROPERTY board on a wooden stake (+ a SOLD tag that can swing on below it) */
export const makeTaxSign = () => {
  const g = new THREE.Group();
  const stake = rbox(g, 0.09, 1.7, 0.09, 0.02, new THREE.MeshStandardMaterial({ map: woodTex("stake", "#b08a5e"), roughness: 0.8 }), 0, 0.85, -0.04); void stake;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 4), std("#b08a5e")); tip.rotation.set(Math.PI, Math.PI / 4, 0); tip.position.y = -0.1; g.add(tip);
  const board = textBoard(1.2, 0.8, (c, W, H) => { c.fillStyle = "#f7f3e6"; c.fillRect(0, 0, W, H); c.fillStyle = "#c0201a"; c.fillRect(0, 0, W, H * 0.5);
    ctxText(c, "TAX SALE", W / 2, H * 0.27, 190, "#ffffff"); ctxText(c, "COUNTY", W / 2, H * 0.63, 130, "#1d2a44"); ctxText(c, "PROPERTY", W / 2, H * 0.85, 130, "#1d2a44"); }, "#c0201a");
  board.position.set(0, 1.35, 0.03); g.add(board);
  const tagPivot = new THREE.Group(); tagPivot.position.set(0, 0.92, 0.06); g.add(tagPivot);
  for (const s of [-1, 1]) { const ch = rbox(tagPivot, 0.012, 0.12, 0.012, 0.005, std("#8a8f96", { metalness: 0.6, roughness: 0.3 }), s * 0.35, -0.06, 0); void ch; }
  const tag = textBoard(0.95, 0.36, (c, W, H) => { c.fillStyle = "#d8241c"; c.fillRect(0, 0, W, H); ctxText(c, "SOLD", W / 2, H * 0.55, 300, "#ffffff"); }, "#ffffff");
  tag.position.set(0, -0.31, 0); tagPivot.add(tag); tagPivot.visible = false;
  return { g, tagPivot };
};

// ------------------------------------------------------------------ backyard pieces
/** a half-framed little shed: floor deck, studs, top plates, two rafters, a few boards nailed on the front */
export const makeShedFrame = () => {
  const g = new THREE.Group(), stud = new THREE.MeshStandardMaterial({ map: woodTex("stud", "#d9b884"), roughness: 0.8 });
  rbox(g, 2.4, 0.15, 2.0, 0.02, new THREE.MeshStandardMaterial({ map: rep(woodTex("deck2", "#c9a06e"), 3, 1), roughness: 0.8 }), 0, 0.08, 0);
  for (let i = 0; i <= 5; i++) for (const z of [-0.95, 0.95]) rbox(g, 0.07, 1.9, 0.07, 0.01, stud, -1.15 + i * 0.46, 1.1, z);
  for (const x of [-1.15, 1.15]) for (let i = 1; i < 4; i++) rbox(g, 0.07, 1.9, 0.07, 0.01, stud, x, 1.1, -0.95 + i * 0.475);
  for (const z of [-0.95, 0.95]) rbox(g, 2.4, 0.07, 0.09, 0.01, stud, 0, 2.08, z);
  for (const x of [-1.15, 1.15]) rbox(g, 0.09, 0.07, 2.0, 0.01, stud, x, 2.08, 0);
  for (const x of [-1.15, -0.2, 0.75]) for (const s of [-1, 1]) { const r2 = rbox(g, 0.06, 0.06, 1.25, 0.01, stud, x, 2.45, s * 0.5); r2.rotation.x = s * 0.6; }
  const boards = new THREE.Group(); g.add(boards);
  for (let i = 0; i < 4; i++) rbox(boards, 1.0, 0.2, 0.03, 0.008, std(i % 2 ? "#cfa874" : "#c49a66", { roughness: 0.8 }), 0.5, 0.35 + i * 0.21, 1.0);
  const newBoard = rbox(g, 1.0, 0.2, 0.03, 0.008, std("#d6b07c", { roughness: 0.8 }), 0.5, 1.19, 1.0);
  return { g, newBoard };
};
export const makeSawhorse = () => {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: woodTex("saw", "#c79c66"), roughness: 0.8 });
  rbox(g, 1.3, 0.1, 0.1, 0.015, m, 0, 0.75, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = rbox(g, 0.07, 0.82, 0.07, 0.012, m, sx * 0.5, 0.38, sz * 0.14); l.rotation.x = -sz * 0.3; }
  return g;
};
/** lumber stack: boards in three layers with spacers */
export const makeLumber = () => {
  const g = new THREE.Group();
  for (let l = 0; l < 4; l++) for (let i = 0; i < 5; i++) rbox(g, 2.4, 0.08, 0.18, 0.012, std(["#d8b27c", "#cfa66f", "#ddb886"][(i + l) % 3], { roughness: 0.8 }), 0, 0.1 + l * 0.1, -0.4 + i * 0.2);
  return g;
};

// ------------------------------------------------------------------ PUMP JACK (nodding oil pump), hand-built rounded
export const makePumpJack = () => {
  const g = new THREE.Group(), steel = std("#3a3e44", { roughness: 0.45, metalness: 0.55 }), dark = std("#2a2d32", { roughness: 0.5, metalness: 0.5 }), red = std("#b8352c", { roughness: 0.45, metalness: 0.2 });
  const bolt = std("#9aa0a8", { metalness: 0.7, roughness: 0.3 });
  rbox(g, 4.4, 0.25, 1.1, 0.05, std("#7d7a72", { roughness: 0.9 }), 0, 0.12, 0);   // concrete pad
  rbox(g, 4.0, 0.16, 0.5, 0.03, dark, 0, 0.32, 0);                                    // steel skid
  // A-frame (samson post): two tapered legs each side meeting at the bearing
  const top = new THREE.Vector3(0, 2.75, 0);
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    const foot = new THREE.Vector3(sx * 0.75, 0.4, sz * 0.42), mid = foot.clone().add(top).multiplyScalar(0.5), len = foot.distanceTo(top);
    const leg = rbox(g, 0.13, len, 0.13, 0.03, steel, mid.x, mid.y, mid.z); leg.lookAt(top); leg.rotateX(R);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bolt); b.position.copy(foot).add(new THREE.Vector3(0, 0.08, sz * 0.07)); g.add(b);
  }
  rbox(g, 0.3, 0.12, 1.0, 0.03, steel, 0, 1.6, 0);   // cross brace
  const bearing = cyl(g, 0.16, 0.16, 0.9, dark, 0, 2.78, 0); bearing.rotation.x = R;
  // walking beam pivots on the bearing
  const beam = new THREE.Group(); beam.position.copy(top).add(new THREE.Vector3(0, 0.12, 0)); g.add(beam);
  rbox(beam, 4.0, 0.3, 0.3, 0.06, steel, 0.2, 0.1, 0);
  rbox(beam, 3.6, 0.06, 0.36, 0.02, dark, 0.2, 0.28, 0);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), bolt); b.position.set(-1.4 + i * 0.6, 0.1, 0.16); beam.add(b); }
  // horse head: a curved plate at the -x end
  const hs = new THREE.Shape(); hs.moveTo(0, 0.55); hs.quadraticCurveTo(-0.55, 0.45, -0.75, -0.2); hs.quadraticCurveTo(-0.78, -0.75, -0.5, -1.25); hs.lineTo(-0.22, -1.1); hs.quadraticCurveTo(-0.38, -0.6, -0.34, -0.15); hs.quadraticCurveTo(-0.25, 0.2, 0.1, 0.25); hs.lineTo(0, 0.55);
  const head = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.44, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), steel);
  head.position.set(-1.75, 0.0, -0.22); head.castShadow = true; beam.add(head);
  rbox(beam, 0.1, 0.3, 0.46, 0.03, red, -2.43, -0.65, 0);   // head face plate accent
  // bridle cables + polished rod hang from the head (kept vertical below the head)
  const rod = new THREE.Group(); g.add(rod);
  const cab = cyl(rod, 0.015, 0.015, 1, std("#c8ccd2", { metalness: 0.8, roughness: 0.25 }), 0, 0, 0, 8);
  const wellhead = new THREE.Group(); wellhead.position.set(-2.45, 0, 0); g.add(wellhead);
  cyl(wellhead, 0.16, 0.2, 0.5, std("#5a6068", { metalness: 0.5, roughness: 0.4 }), 0, 0.5, 0); cyl(wellhead, 0.24, 0.24, 0.08, red, 0, 0.78, 0); cyl(wellhead, 0.1, 0.1, 0.3, dark, 0, 0.95, 0);
  const valve = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20), red); valve.position.set(0.25, 0.6, 0); valve.rotation.y = R; wellhead.add(valve);
  // gearbox + crank + counterweights at the +x end
  rbox(g, 0.9, 0.7, 0.7, 0.08, std("#4a5058", { metalness: 0.4, roughness: 0.45 }), 1.45, 0.75, 0);
  const crank = new THREE.Group(); crank.position.set(1.45, 0.95, 0); g.add(crank);
  for (const sz of [-1, 1]) {
    const arm = rbox(crank, 0.22, 1.1, 0.1, 0.04, red, 0, -0.25, sz * 0.43);
    const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 32, 1, false, 0, Math.PI), red); cw.rotation.set(R, 0, R); cw.position.set(0, -0.62, sz * 0.43); cw.castShadow = true; crank.add(cw);
    void arm;
  }
  cyl(crank, 0.08, 0.08, 1.0, bolt, 0, 0, 0).rotation.x = R;
  const pitman: THREE.Mesh[] = [];
  for (const sz of [-1, 1]) { const p = rbox(g, 0.07, 1, 0.07, 0.02, steel, 0, 0, sz * 0.5); pitman.push(p); }
  // motor (small) beside the gearbox + belt guard
  rbox(g, 0.5, 0.45, 0.45, 0.08, std("#3b6aa0", { metalness: 0.3, roughness: 0.4 }), 2.15, 0.6, 0.15);
  /** nod: angle of the walking beam from the crank angle (one smooth nod about every 2 s) */
  const set = (t: number) => {
    const a = (t / 2.1) * Math.PI * 2;                         // crank turning
    crank.rotation.z = -a;
    const tilt = 0.24 * Math.sin(a);                           // beam nods
    beam.rotation.z = tilt;
    // horse-head bottom tip -> rod down into the wellhead
    const tipLocal = new THREE.Vector3(-2.3, -1.1, 0); const tip = tipLocal.applyEuler(new THREE.Euler(0, 0, tilt)).add(beam.position);
    const y0 = 1.1, len = Math.max(0.1, tip.y - y0); cab.scale.y = len; cab.position.set(-2.45, y0 + len / 2, 0);
    // pitman arms: from the crank pin to the beam's tail
    const pin = new THREE.Vector3(0, -0.6, 0).applyEuler(new THREE.Euler(0, 0, -a)).add(crank.position);
    const tail = new THREE.Vector3(2.0, -0.05, 0).applyEuler(new THREE.Euler(0, 0, tilt)).add(beam.position);
    for (const p of pitman) { const z = p.position.z; const mid = pin.clone().add(tail).multiplyScalar(0.5); const L2 = pin.distanceTo(tail);
      p.scale.y = L2; p.position.set(mid.x, mid.y, z); p.rotation.set(0, 0, Math.atan2(tail.y - pin.y, tail.x - pin.x) - R); }
  };
  set(0);
  return { g, set };
};

// ------------------------------------------------------------------ BULLDOZER, hand-built rounded (no library model)
export const makeBulldozer = () => {
  const g = new THREE.Group(), yel = std("#f2b417", { roughness: 0.38, metalness: 0.15 }), dkY = std("#d89a10", { roughness: 0.45 }), blk = std("#26282b", { roughness: 0.7 }),
    steel = std("#8d939a", { roughness: 0.4, metalness: 0.6 }), glass = std("#2c3a46", { roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.55 });
  // tracks (capsule outline, plates via texture) - long axis along +x (driving direction = +x)
  const trackT = canvasTex(1024, 64, (c) => { c.fillStyle = "#2a2b2d"; c.fillRect(0, 0, 1024, 64); for (let x = 0; x < 1024; x += 32) { c.fillStyle = "#3d3f42"; c.fillRect(x + 3, 4, 24, 56); c.fillStyle = "#18191a"; c.fillRect(x, 0, 4, 64); } });
  trackT.wrapS = THREE.RepeatWrapping;
  const tracks: THREE.Texture[] = [];
  for (const sz of [-1, 1]) {
    const L = 3.0, r = 0.42, sh = new THREE.Shape(); sh.moveTo(-L / 2, -r); sh.lineTo(L / 2, -r); sh.absarc(L / 2, 0, r, -R, R, false); sh.lineTo(-L / 2, r); sh.absarc(-L / 2, 0, r, R, 3 * R, false);
    const tt = trackT.clone(); tt.repeat.set(6, 1); tt.needsUpdate = true; tracks.push(tt);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, UVGenerator: {
      generateTopUV: (_g, v, a, b, c2) => [new THREE.Vector2(v[a * 3] / 4, 0), new THREE.Vector2(v[b * 3] / 4, 0), new THREE.Vector2(v[c2 * 3] / 4, 0)],
      generateSideWallUV: (_g, v, a, b, c2, d) => { const u = (i: number) => (Math.atan2(v[i * 3 + 1], v[i * 3]) / (2 * Math.PI) + 0.5 + v[i * 3] / 7); const w = (i: number) => v[i * 3 + 2] / 0.6; return [new THREE.Vector2(u(a), w(a)), new THREE.Vector2(u(b), w(b)), new THREE.Vector2(u(c2), w(c2)), new THREE.Vector2(u(d), w(d))]; } } });
    const tr = new THREE.Mesh(geo, [std("#2f3134", { roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.75 })]); tr.position.set(0, r + 0.02, sz * 0.95 - 0.275); tr.castShadow = true; g.add(tr);
    // road wheels + sprocket visible on the outer side
    for (let i = 0; i < 5; i++) { const w = cyl(g, 0.16, 0.16, 0.06, steel, -1.2 + i * 0.6, 0.3, sz * 1.25, 18); w.rotation.x = R; }
    const sp = cyl(g, 0.3, 0.3, 0.07, dkY, 1.5, r + 0.02, sz * 1.26, 22); sp.rotation.x = R; const id = cyl(g, 0.3, 0.3, 0.07, dkY, -1.5, r + 0.02, sz * 1.26, 22); id.rotation.x = R;
    for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), steel); b.position.set(1.5 + 0.2 * Math.cos(k * 0.785), r + 0.02 + 0.2 * Math.sin(k * 0.785), sz * 1.31); g.add(b); }
    rbox(g, 3.5, 0.08, 0.62, 0.03, dkY, 0, 0.9, sz * 0.95);   // track fender
  }
  // main body: engine hood toward +x, cab at the back
  rbox(g, 3.2, 0.55, 1.6, 0.14, yel, 0.1, 1.2, 0);
  rbox(g, 1.9, 0.75, 1.45, 0.16, yel, 0.8, 1.75, 0);   // engine hood
  for (let i = 0; i < 6; i++) rbox(g, 0.06, 0.45, 0.02, 0.01, dkY, 0.3 + i * 0.18, 1.78, 0.735);   // vents
  for (let i = 0; i < 6; i++) rbox(g, 0.06, 0.45, 0.02, 0.01, dkY, 0.3 + i * 0.18, 1.78, -0.735);
  rbox(g, 0.08, 0.6, 1.3, 0.04, std("#3a3a3a", { roughness: 0.6 }), 1.77, 1.72, 0);   // grille
  for (const sz of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), new THREE.MeshStandardMaterial({ color: "#fffbe8", emissive: "#fff2c8", emissiveIntensity: 0.4, roughness: 0.1 })); hl.scale.z = 0.6; hl.position.set(1.77, 2.0, sz * 0.5); hl.rotation.y = R; g.add(hl);
    const rim = cyl(g, 0.12, 0.12, 0.06, blk, 1.75, 2.0, sz * 0.5, 16); rim.rotation.z = R; }
  // cab: rounded frame with tinted windows, roof, driver seat (the driver card is placed by the scene)
  const cab = new THREE.Group(); cab.position.set(-0.75, 1.5, 0); g.add(cab);
  rbox(cab, 1.25, 0.15, 1.45, 0.06, yel, 0, 1.45, 0);    // roof
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rbox(cab, 0.09, 1.35, 0.09, 0.03, yel, sx * 0.56, 0.72, sz * 0.66);
  const gl1 = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.25), glass); gl1.position.set(0, 0.72, 0.665); cab.add(gl1);
  const gl2 = gl1.clone(); gl2.position.z = -0.665; gl2.rotation.y = Math.PI; cab.add(gl2);
  const gl3 = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), glass); gl3.rotation.y = R; gl3.position.set(0.565, 0.72, 0); cab.add(gl3);
  const gl4 = gl3.clone(); gl4.rotation.y = -R; gl4.position.x = -0.565; cab.add(gl4);
  rbox(cab, 0.5, 0.5, 0.5, 0.08, std("#4a4a4a"), -0.2, 0.3, 0);   // seat
  rbox(cab, 0.6, 0.2, 1.42, 0.05, yel, 0, 0.1, 0);
  // exhaust stack + rain cap
  cyl(g, 0.07, 0.08, 0.9, std("#2e2e2e", { metalness: 0.5, roughness: 0.4 }), 1.0, 2.5, 0.45, 14);
  // push arms + curved blade in front (+x)
  for (const sz of [-1, 1]) { const a = rbox(g, 1.6, 0.14, 0.14, 0.04, dkY, 2.1, 0.7, sz * 0.95); a.rotation.z = -0.15; }
  for (const sz of [-1, 1]) { const ram = cyl(g, 0.06, 0.06, 1.1, steel, 2.3, 1.45, sz * 0.6, 12); ram.rotation.z = 1.0; }
  const blade = new THREE.Group(); blade.position.set(2.95, 0.05, 0); g.add(blade);
  const bladeT = canvasTex(512, 256, (c) => { c.fillStyle = "#8b9097"; c.fillRect(0, 0, 512, 256); const r2 = rng(5);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${r2() > 0.5 ? "230,232,235" : "60,58,55"},${0.15 + r2() * 0.2})`; c.lineWidth = 1 + r2() * 3; c.beginPath(); const x = r2() * 512, y = r2() * 256; c.moveTo(x, y); c.lineTo(x + 20 + r2() * 60, y + (r2() - 0.5) * 10); c.stroke(); }
    c.fillStyle = "rgba(120,80,45,0.35)"; c.fillRect(0, 210, 512, 46); });
  const bl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.0, 32, 1, true, -R - 0.62, 1.24), new THREE.MeshStandardMaterial({ map: bladeT, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide, emissive: "#4a4e55", emissiveIntensity: 0.6 }));
  bl.rotation.x = R; bl.rotation.z = 0; bl.position.set(0.9, 0.62, 0); bl.scale.set(1, 1, 1); bl.castShadow = true;
  const bgrp = new THREE.Group(); bgrp.add(bl); bgrp.rotation.x = 0; blade.add(bgrp);
  rbox(blade, 0.12, 0.08, 3.05, 0.03, std("#5a5e64", { metalness: 0.6, roughness: 0.4 }), 0.05, 0.04, 0);   // cutting edge
  rbox(blade, 0.1, 0.1, 3.05, 0.03, dkY, -0.22, 1.18, 0);   // top rail
  for (const sz of [-1, 1]) rbox(blade, 0.3, 1.15, 0.08, 0.03, dkY, -0.2, 0.6, sz * 1.5);
  // smoke puffs (sprites) - animated by the scene
  const puffT = canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, "rgba(120,120,122,0.75)"); gr.addColorStop(1, "rgba(120,120,122,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const puffs: THREE.Sprite[] = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false })); g.add(s); puffs.push(s); }
  const driverSpot = new THREE.Vector3(-0.85, 1.65, 0);
  const set = (t: number, dist: number) => {
    for (const tt of tracks) tt.offset.x = -dist / 0.5;
    puffs.forEach((s, i) => { const k = ((t * 0.9 + i / 5) % 1); s.position.set(1.0 - k * 0.5, 3.0 + k * 1.4, 0.45); s.scale.setScalar(0.25 + k * 0.7); (s.material as THREE.SpriteMaterial).opacity = 0.7 * (1 - k); });
  };
  return { g, set, driverSpot };
};

// ------------------------------------------------------------------ UNDERGROUND CUT-AWAY (textbook layer cake)
/** a flat vertical slice facing +z, width w, from y = 0 down to -depth. Wavy painted layers (grass, topsoil with
 *  roots + pebbles, sandy clay with rocks, grey rock with cracks, dark rock with ONE glossy oil pocket and
 *  gold / silver veined rocks). Returns the slice + glint sprites (twinkle) + the oil pocket centre. */
export const makeCutaway = (w = 16, depth = 7.5) => {
  const PX = 160, Wp = Math.round(w * PX / 2), Hp = Math.round(depth * PX / 2);   // 80 px per metre
  const oil = { x: 0.55, y: -4.85, rx: 0.62, ry: 0.42 };
  const yPx = (y: number) => (-y / depth) * Hp, xPx = (x: number) => (x / w + 0.5) * Wp;
  const tex = canvasTex(Wp, Hp, (c) => {
    const r = rng(11);
    const wave = (y0: number, a: number, f: number, ph: number) => (x: number) => yPx(y0) + a * PX / 2 * Math.sin(x / Wp * f * 6.28 + ph) + a * 0.4 * PX / 2 * Math.sin(x / Wp * f * 17 + ph * 2);
    const bands: [number, string, string][] = [[0.0, "#6fae3e", "#5d9a33"], [-0.32, "#6b4a30", "#5a3d27"], [-1.35, "#c9a46c", "#b8935d"], [-2.55, "#9a9a96", "#878783"], [-4.0, "#6f6660", "#5f5650"]];
    const lines = bands.map(([y0], i) => (i === 0 ? (_x: number) => 0 : wave(y0, 0.09, 1.3 + i * 0.4, i * 1.7)));
    for (let i = 0; i < bands.length; i++) {
      const top = lines[i], bot = i + 1 < lines.length ? lines[i + 1] : () => Hp + 5;
      c.beginPath(); c.moveTo(0, top(0)); for (let x = 0; x <= Wp; x += 8) c.lineTo(x, top(x)); for (let x = Wp; x >= 0; x -= 8) c.lineTo(x, bot(x)); c.closePath();
      const t0 = top(Wp / 2), b0 = Math.min(Hp, bot(Wp / 2)); const gr = c.createLinearGradient(0, t0, 0, b0); gr.addColorStop(0, bands[i][1]); gr.addColorStop(1, bands[i][2]); c.fillStyle = gr; c.fill();
      c.save(); c.clip();
      // texture per layer
      for (let k = 0; k < 900; k++) { const x = r() * Wp, y = t0 - 20 + r() * (b0 - t0 + 40); c.fillStyle = `rgba(${r() > 0.5 ? "255,250,235" : "30,20,15"},${0.05 + r() * 0.08})`; c.beginPath(); c.arc(x, y, 1 + r() * 2.5, 0, 7); c.fill(); }
      if (i === 1) { c.strokeStyle = "rgba(205,170,120,0.75)"; c.lineCap = "round";   // roots
        for (let k = 0; k < 26; k++) { let x = r() * Wp, y = top(x) + 2; c.lineWidth = 3 + r() * 2; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (r() - 0.5) * 22; y += 10 + r() * 12; c.lineTo(x, y); c.lineWidth *= 0.8; } c.stroke(); }
        for (let k = 0; k < 30; k++) { const x = r() * Wp, y = t0 + 15 + r() * (b0 - t0 - 25), s = 4 + r() * 6; c.fillStyle = ["#9b938a", "#b2a99c", "#857d74"][k % 3]; c.beginPath(); c.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.arc(x - s * 0.3, y - s * 0.3, s * 0.3, 0, 7); c.fill(); } }
      if (i === 2) for (let k = 0; k < 40; k++) { const x = r() * Wp, y = t0 + 10 + r() * (b0 - t0 - 15), s = 5 + r() * 9; c.fillStyle = ["#a88b62", "#9d8a70", "#b79a6c"][k % 3]; c.beginPath(); c.ellipse(x, y, s, s * 0.75, r() * 3, 0, 7); c.fill(); c.strokeStyle = "rgba(90,70,45,0.45)"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = "rgba(255,245,220,0.3)"; c.beginPath(); c.arc(x - s * 0.3, y - s * 0.3, s * 0.3, 0, 7); c.fill(); }
      if (i === 3 || i === 4) {   // chunky rock blocks with cracks and darker crevices
        c.strokeStyle = i === 3 ? "rgba(70,70,68,0.6)" : "rgba(50,44,40,0.6)"; c.lineWidth = 3;
        for (let k = 0; k < 34; k++) { let x = r() * Wp, y = t0 + r() * (b0 - t0); c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 60; y += (r() - 0.3) * 40; c.lineTo(x, y); } c.stroke(); }
        for (let k = 0; k < 22; k++) { const x = r() * Wp, y = t0 + r() * (b0 - t0), s = 16 + r() * 22; c.fillStyle = `rgba(${i === 3 ? "175,175,170" : "130,120,112"},0.55)`; c.beginPath(); c.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.ellipse(x - s * 0.2, y - s * 0.25, s * 0.5, s * 0.25, 0, 0, 7); c.fill(); }
      }
      c.restore();
      if (i > 0) { c.strokeStyle = "rgba(40,28,20,0.35)"; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= Wp; x += 8) c.lineTo(x, top(x)); c.stroke(); }
    }
    // grass strip top: tufts
    for (let x = 0; x < Wp; x += 5) { const h = 8 + r() * 14; c.strokeStyle = r() > 0.5 ? "#8ac44f" : "#4f8a2c"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, yPx(-0.12)); c.lineTo(x + (r() - 0.5) * 6, yPx(-0.12) - h); c.stroke(); }
    // the OIL POCKET: glossy black syrup puddle with a highlight
    const ox = xPx(oil.x), oy = yPx(oil.y), rx = oil.rx * PX / 2, ry = oil.ry * PX / 2;
    c.fillStyle = "#3f342d"; c.beginPath(); c.ellipse(ox, oy + 4, rx + 10, ry + 10, 0, 0, 7); c.fill();
    const og = c.createRadialGradient(ox - rx * 0.3, oy - ry * 0.35, 4, ox, oy, rx * 1.05); og.addColorStop(0, "#3a3d48"); og.addColorStop(0.35, "#15161b"); og.addColorStop(1, "#060608");
    c.fillStyle = og; c.beginPath(); c.moveTo(ox - rx, oy); c.bezierCurveTo(ox - rx, oy - ry * 1.25, ox + rx * 0.8, oy - ry * 1.4, ox + rx, oy - ry * 0.1); c.bezierCurveTo(ox + rx * 1.1, oy + ry * 1.1, ox - rx * 0.7, oy + ry * 1.2, ox - rx, oy); c.fill();
    c.fillStyle = "rgba(255,255,255,0.75)"; c.beginPath(); c.ellipse(ox - rx * 0.35, oy - ry * 0.45, rx * 0.32, ry * 0.12, -0.25, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(ox + rx * 0.35, oy - ry * 0.15, rx * 0.1, ry * 0.06, -0.2, 0, 7); c.fill();
    // gold / silver veined rocks beside it
    const gems: [number, number, string][] = [[-1.0, -4.55, "#e8b830"], [-0.55, -5.25, "#cfd6de"], [-1.35, -5.05, "#e8b830"], [1.75, -4.5, "#cfd6de"], [1.55, -5.25, "#e8b830"], [-0.2, -4.35, "#e8b830"]];
    gems.forEach(([gx, gy, col], k) => { const x = xPx(gx), y = yPx(gy), s = 0.2 * PX / 2;
      c.fillStyle = "#5c5550"; c.beginPath(); for (let a = 0; a < 7; a++) { const ang = a / 7 * 6.28, rr = s * (0.8 + 0.25 * Math.sin(k * 3 + a * 2.1)); c.lineTo(x + Math.cos(ang) * rr * 1.2, y + Math.sin(ang) * rr); } c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.ellipse(x - s * 0.3, y - s * 0.4, s * 0.6, s * 0.25, 0, 0, 7); c.fill();
      c.strokeStyle = col; c.lineWidth = 6; c.lineCap = "round"; for (let v = 0; v < 3; v++) { c.beginPath(); c.moveTo(x - s * 0.8, y - s * 0.4 + v * s * 0.4); c.quadraticCurveTo(x, y - s * 0.6 + v * s * 0.45, x + s * 0.85, y - s * 0.2 + v * s * 0.35); c.stroke(); }
      c.fillStyle = "#fff6c8"; c.beginPath(); c.arc(x + s * 0.2, y - s * 0.3, 3, 0, 7); c.fill(); });
  });
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, depth), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  face.position.set(0, -depth / 2, 0); face.receiveShadow = true; g.add(face);
  // twinkle glints on the veins
  const glT = canvasTex(64, 64, (c) => { c.translate(32, 32); c.fillStyle = "rgba(255,250,215,0.95)"; for (const a of [0, R]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-30, 0); c.lineTo(0, -4); c.lineTo(30, 0); c.lineTo(0, 4); c.fill(); c.restore(); }
    const gr = c.createRadialGradient(0, 0, 0, 0, 0, 14); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); });
  const glints: THREE.Sprite[] = [];
  for (const [gx, gy] of [[-1.0, -4.55], [-0.55, -5.25], [-1.35, -5.05], [1.75, -4.5], [1.55, -5.25], [-0.2, -4.35]]) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glT, transparent: true, depthWrite: false })); s.position.set(gx + 0.04, gy + 0.05, 0.05); s.scale.setScalar(0.22); g.add(s); glints.push(s); }
  // the DRILL PIPE: grey steel, joints, half-sunk into the slice face (it is IN the ground), from the left edge to the oil
  const pipe = new THREE.Group(); g.add(pipe);
  const steel = std("#9aa1a9", { roughness: 0.35, metalness: 0.7 }), from = new THREE.Vector3(-4.6, -1.0, 0), to = new THREE.Vector3(oil.x - 0.15, oil.y + 0.05, 0);
  const dir = to.clone().sub(from), len = dir.length(); dir.normalize();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len, 20), steel); body.castShadow = true; pipe.add(body);
  for (let k = 0.6; k < len - 0.1; k += 0.95) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 20), std("#7d848c", { metalness: 0.7, roughness: 0.35 })); j.position.y = -len / 2 + k; pipe.add(j); }
  const bit = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 16), std("#b8a070", { metalness: 0.7, roughness: 0.3 })); bit.position.y = len / 2 + 0.1; pipe.add(bit);
  const trickle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12), std("#0d0d10", { roughness: 0.1, metalness: 0.3 })); pipe.add(trickle);
  pipe.rotation.z = Math.atan2(dir.y, dir.x) - R;
  const pipeSet = (k: number, oilK: number) => {   // k 0 (out of view, left) .. 1 (tip in the oil); oilK 0..1 oil climbing back up the pipe
    const off = (1 - k) * (len + 0.5); pipe.position.copy(from.clone().add(to).multiplyScalar(0.5)).addScaledVector(dir, -off); pipe.position.z = 0.0;
    const tl = Math.max(0.001, oilK * len * 0.75); trickle.scale.y = tl; trickle.position.set(0, len / 2 - tl / 2, 0.06); trickle.visible = oilK > 0.01;
  };
  pipeSet(0, 0);
  return { g, glints, pipeSet, oil };
};

// ------------------------------------------------------------------ library loading (trees, grass, bushes)
export const NA = "quaternius_stylized_nature/";
export const loadLib = async (url: (f: string) => string, files: string[]) => {
  const ld = new GLTFLoader(), lib = new Map<string, THREE.Group>();
  await Promise.all(files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene))));
  return lib;
};
export const grassMat = (rx: number, ry: number) => new THREE.MeshStandardMaterial({ map: rep(grassHD(), rx, ry), roughness: 0.95 });
export const concreteMat = (rx: number, ry: number) => new THREE.MeshStandardMaterial({ map: rep(concrete(), rx, ry), roughness: 0.9 });
export const asphaltMat = (rx: number, ry: number) => new THREE.MeshStandardMaterial({ map: rep(asphalt(), rx, ry), roughness: 0.9 });
export const dirtMat = (rx: number, ry: number) => new THREE.MeshStandardMaterial({ map: rep(dirt(), rx, ry), roughness: 0.95 });
export { cloudHD };
