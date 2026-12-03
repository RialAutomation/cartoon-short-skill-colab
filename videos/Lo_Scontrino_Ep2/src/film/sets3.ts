// Ep. 2 sets: YOUR ROOM TODAY (night, the wardrobe with the old jacket; the receipt lies across its floor) and
// THE CAR UNDER YOUR HOUSE (night street, orange street lamp, his car with the two of you inside, talking till 3).
// Same rules as Ep. 1: rounded solid shapes, natural tones, no outlines on scenery, >= 1 cm between overlapping surfaces.
import * as THREE from "three";
import { Models, V, std, rbox, at, put, oakFloor, plaster } from "../sets";
import { ctex } from "../common/paint";

// ------------------------------------------------------------------ YOUR ROOM (adult) ----------
/** centred at (AX, 0, 0): back wall z = 0 (wardrobe left, window right), bed along the right wall, nightstand + lamp */
export const AX = 90;
export type Room = { X0: number; root: THREE.Group; lamp: THREE.PointLight; spots: { wardrobe: THREE.Vector3; front: THREE.Vector3; paperTop: THREE.Vector3; bedEdge: THREE.Vector3 }; doors: THREE.Group[] };

/** soft knit / fabric textures (low contrast) */
const fabric = (key: string, base: string, line: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = line; g.globalAlpha = 0.08 + r() * 0.08; g.lineWidth = 3; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (r() - 0.5) * 10); g.stroke(); }
  g.globalAlpha = 1;
});
const nightSky = (key: string) => ctex(key, 1024, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 760); sk.addColorStop(0, "#0b1736"); sk.addColorStop(0.75, "#22375c"); sk.addColorStop(1, "#3d4f6c"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 110; k++) { g.fillStyle = `rgba(235,240,255,${0.35 + r() * 0.6})`; g.beginPath(); g.arc(r() * 1024, r() * 520, 1.2 + r() * 2.2, 0, 7); g.fill(); }
  g.fillStyle = "#f6edd0"; g.beginPath(); g.arc(760, 170, 46, 0, 7); g.fill();
  const mg = g.createRadialGradient(760, 170, 40, 760, 170, 160); mg.addColorStop(0, "rgba(246,237,208,0.35)"); mg.addColorStop(1, "rgba(246,237,208,0)"); g.fillStyle = mg; g.fillRect(560, 0, 400, 360);
  // roofs + lit windows of the houses across the street
  for (let i = 0; i < 5; i++) { const x = i * 220 - 40 + r() * 40, w = 180 + r() * 40, top = 560 + r() * 80;
    g.fillStyle = ["#3a3440", "#433a42", "#36303a"][i % 3]; g.fillRect(x, top, w, 1024 - top);
    g.fillStyle = "#2a2028"; g.beginPath(); g.moveTo(x - 14, top + 4); g.lineTo(x + w / 2, top - 70); g.lineTo(x + w + 14, top + 4); g.fill();
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) if (r() > 0.35) { const wx = x + 30 + k * (w - 90), wy = top + 50 + j * 110;
      const wg = g.createRadialGradient(wx + 15, wy + 22, 2, wx + 15, wy + 22, 60); wg.addColorStop(0, "rgba(255,196,110,0.5)"); wg.addColorStop(1, "rgba(255,196,110,0)"); g.fillStyle = wg; g.fillRect(wx - 45, wy - 40, 120, 130);
      g.fillStyle = "#ffcf86"; g.fillRect(wx, wy, 30, 44); } }
});

/** a coat hanger with a garment (rounded slab, slightly lumpy), hanging from the rail at (x, y, z) */
const garment = (x: number, y: number, z: number, col: string, len: number, sleeves = true, ry = 0) => {
  const g = new THREE.Group(), m = std(col, { roughness: 0.95, map: fabric("ls2_fab" + col, "#ffffff", "#000000") });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 14, Math.PI * 1.4), std("#8a8a90", { roughness: 0.5 })); hook.position.set(0, 0.02, 0); hook.rotation.z = Math.PI * 0.8; hook.rotation.y = Math.PI / 2; g.add(hook);
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.36, 4, 8), std("#b98652")); bar.rotation.x = Math.PI / 2; bar.position.set(0, -0.03, 0); g.add(bar);
  const body = rbox(0.05, len, 0.4, m, 0.025); body.position.set(0, -0.04 - len / 2, 0); g.add(body);
  const shoulder = rbox(0.06, 0.08, 0.44, m, 0.035); shoulder.position.set(0, -0.06, 0); g.add(shoulder);
  if (sleeves) for (const s of [-1, 1]) { const sl = rbox(0.045, len * 0.85, 0.09, m, 0.02); sl.position.set(0.012, -0.08 - len * 0.42, s * 0.2); sl.rotation.x = s * 0.06; g.add(sl); }
  g.position.set(x, y, z); g.rotation.y = ry; g.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { me.castShadow = true; me.receiveShadow = true; } });
  return g;
};

export const buildRoom = (M: Models): Room => {
  const root = new THREE.Group(), H = 2.7, X0 = AX - 2.4, X1 = AX + 2.4, Z1 = 7.5;
  const ft = oakFloor().clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 2.4, Z1 / 2.4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#ffffff", { map: ft, roughness: 0.55 })); fl.rotation.x = -Math.PI / 2; fl.position.set(AX, 0, Z1 / 2); fl.receiveShadow = true; root.add(fl);
  const wt = plaster("ls2_rplaster", "#d9cdb4", "rgba(150,120,80,A)");
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const t = wt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, h / 1.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std("#ffffff", { map: t, roughness: 0.95 })); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); };
  // back wall with a window on the right
  const WX0 = AX + 0.75, WX1 = AX + 1.85, WY0 = 1.0, WY1 = 2.15;
  wall(WX0 - X0, H, (X0 + WX0) / 2, H / 2, 0, 0); wall(X1 - WX1, H, (WX1 + X1) / 2, H / 2, 0, 0); wall(WX1 - WX0, WY0, (WX0 + WX1) / 2, WY0 / 2, 0, 0); wall(WX1 - WX0, H - WY1, (WX0 + WX1) / 2, (WY1 + H) / 2, 0, 0);
  wall(Z1, H, X0, H / 2, Z1 / 2, Math.PI / 2); wall(Z1, H, X1, H / 2, Z1 / 2, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#efe6d6")); ceil.rotation.x = Math.PI / 2; ceil.position.set(AX, H, Z1 / 2); root.add(ceil);
  const cream = std("#f1e7d4", { roughness: 0.6 }), wood = std("#9a6a3c", { roughness: 0.6 }), dark = std("#5e4028", { roughness: 0.7 });
  for (const [w, h, x, y] of [[WX1 - WX0 + 0.12, 0.08, (WX0 + WX1) / 2, WY1 + 0.04], [WX1 - WX0 + 0.2, 0.07, (WX0 + WX1) / 2, WY0 - 0.03], [0.08, WY1 - WY0, WX0 - 0.02, (WY0 + WY1) / 2], [0.08, WY1 - WY0, WX1 + 0.02, (WY0 + WY1) / 2], [0.05, WY1 - WY0, (WX0 + WX1) / 2, (WY0 + WY1) / 2]] as number[][])
    root.add(at(rbox(w, h, 0.12, cream, 0.015), x, y, 0.02));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.6), new THREE.MeshBasicMaterial({ map: nightSky("ls2_sky_room") })); view.position.set((WX0 + WX1) / 2, 1.4, -2.0); root.add(view);
  // curtains either side of the window (soft folds)
  for (const x of [WX0 - 0.16, WX1 + 0.16]) { const c = rbox(0.24, 1.6, 0.06, std("#b5654a", { roughness: 0.95, map: fabric("ls2_curt", "#ffffff", "#5a2a1a") }), 0.03); c.position.set(x, 1.45, 0.1); root.add(c); }
  root.add(at(rbox(1.7, 0.03, 0.03, std("#3a2a20"), 0.01), (WX0 + WX1) / 2, 2.28, 0.1));
  root.add(at(rbox(X1 - X0, 0.1, 0.04, cream, 0.01), AX, 0.05, 0.03));
  // ---- THE WARDROBE (left, against the back wall): solid wood, both doors swung open, clothes on a rail ----
  const WC = V(AX - 1.05, 0, 0.36), WW = 1.3, WH = 2.12, WD = 0.62;
  const shell = new THREE.Group();
  const side = (x: number) => { const p = rbox(0.05, WH, WD, wood, 0.012); p.position.set(x, WH / 2, 0); shell.add(p); };
  side(-WW / 2 + 0.025); side(WW / 2 - 0.025);
  const top = rbox(WW + 0.06, 0.07, WD + 0.04, wood, 0.02); top.position.set(0, WH + 0.02, 0.0); shell.add(top);
  const crown = rbox(WW + 0.12, 0.05, WD + 0.08, dark, 0.015); crown.position.set(0, WH + 0.07, 0.0); shell.add(crown);
  const base = rbox(WW, 0.1, WD, dark, 0.015); base.position.set(0, 0.05, 0); shell.add(base);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(WW - 0.08, WH - 0.12), std("#6e4c30", { roughness: 0.85 })); back.position.set(0, WH / 2, -WD / 2 + 0.02); shell.add(back);
  const shelf = rbox(WW - 0.1, 0.03, WD - 0.06, wood, 0.01); shelf.position.set(0, 1.78, 0); shell.add(shelf);
  const floorIn = rbox(WW - 0.1, 0.03, WD - 0.06, wood, 0.01); floorIn.position.set(0, 0.11, 0); shell.add(floorIn);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, WW - 0.1, 12), std("#c8c2b4", { roughness: 0.35, metalness: 0.2 })); rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.68, 0.02); shell.add(rail);
  // clothes: hangers along the rail (garments face the camera edge-on like real hangers: thin along x)
  const cols: [string, number, boolean][] = [["#5d7a96", 0.95, true], ["#e8e0cc", 0.72, true], ["#3c4a3c", 1.0, true], ["#c8a070", 0.65, true], ["#8a3a34", 0.8, true], ["#2e3446", 1.05, true]];
  cols.forEach(([c, len, sl], i) => { const gx = -WW / 2 + 0.16 + i * ((WW - 0.32) / (cols.length - 1)); shell.add(garment(gx, 1.66, 0.02, c, len, sl, Math.PI / 2 + (i % 2 ? 0.12 : -0.1))); });
  // folded sweaters + a shoebox on the shelf, two pairs of shoes on the floor of the wardrobe
  [["#c9b28a", -0.35], ["#7f9a84", -0.02], ["#b46a4a", 0.3]].forEach(([c, x], i) => { for (let k = 0; k < 2 + (i % 2); k++) { const f = rbox(0.34, 0.07, 0.3, std(c as string, { roughness: 0.95 }), 0.03); f.position.set((x as number) + (k % 2) * 0.015, 1.83 + k * 0.07, 0.02); shell.add(f); } });
  const shoeBox = rbox(0.3, 0.14, 0.2, std("#d8cfc0", { roughness: 0.9 }), 0.01); shoeBox.position.set(0.45, 1.88, 0.05); shell.add(shoeBox);
  for (const [x, c] of [[-0.3, "#3a2c22"], [0.15, "#e6e2da"]] as [number, string][]) for (const s of [-0.05, 0.05]) { const sh = rbox(0.09, 0.08, 0.24, std(c, { roughness: 0.7 }), 0.035); sh.position.set(x + s, 0.17, 0.08); shell.add(sh); }
  // the doors: hinged on the outer edges, swung wide open toward the room; inside panel + round knob
  const doors: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(s * WW / 2, 0, WD / 2);
    const dw = WW / 2 - 0.01, d = rbox(dw, WH - 0.14, 0.035, wood, 0.012); d.position.set(-s * dw / 2, WH / 2 + 0.01, 0.02); hinge.add(d);
    const panel = rbox(dw - 0.16, WH - 0.5, 0.012, dark, 0.006); panel.position.set(-s * dw / 2, WH / 2, 0.042); hinge.add(panel);
    const panelIn = rbox(dw - 0.16, WH - 0.5, 0.012, dark, 0.006); panelIn.position.set(-s * dw / 2, WH / 2, -0.002); hinge.add(panelIn);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), std("#d8b25a", { roughness: 0.35, metalness: 0.3 })); knob.position.set(-s * (dw - 0.07), 1.05, 0.05); hinge.add(knob);
    const mirror = s > 0 ? new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.22, 1.2), std("#9fb2c0", { roughness: 0.15, metalness: 0.4 })) : null;   // a small mirror inside the right door
    if (mirror) { mirror.position.set(-s * dw / 2, 1.3, -0.012); mirror.rotation.y = Math.PI; hinge.add(mirror); }
    hinge.rotation.y = s * 1.95; shell.add(hinge); doors.push(hinge);
  }
  shell.position.copy(WC); shell.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { me.castShadow = true; me.receiveShadow = true; } }); root.add(shell);
  // ---- the rest of the room: bed (right), nightstand + warm lamp, chair with a jumper, rug, pictures, a plant ----
  root.add(put(M, "furn/bed_double_A", AX + 1.55, 0, 2.1, { s: [0.55, 0.45, 0.55], ry: -Math.PI / 2, tint: "#e6d8c2" }));
  const duvet = rbox(1.15, 0.09, 1.5, std("#6f8fa8", { roughness: 0.95, map: fabric("ls2_duvet", "#ffffff", "#203040") }), 0.05); duvet.position.set(AX + 1.62, 0.44, 2.3); duvet.castShadow = true; root.add(duvet);
  root.add(put(M, "furn/cabinet_small", AX + 0.35, 0, 0.3, { s: [0.45, 0.55, 0.42], tint: "#cfae86" }));
  root.add(put(M, "furn/lamp_table", AX + 0.35, 0.55, 0.3, { s: 0.38, tint: "#f6ead8" }));
  const lamp = new THREE.PointLight("#ffb466", 4.6, 6, 1.4); lamp.position.set(AX + 0.35, 0.9, 0.36); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; lamp.shadow.normalBias = 0.04; lamp.shadow.radius = 3;  root.add(lamp);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd49a").multiplyScalar(1.7) })); glow.position.copy(lamp.position); root.add(glow);
  const fill = new THREE.PointLight("#ffd8a8", 2.6, 6, 1.4); fill.position.set(AX - 0.7, 2.3, 2.0); root.add(fill);
  // a second warm lamp: string lights over the bed (warm storybook glow)
  for (let i = 0; i < 9; i++) { const k = i / 8, x = AX + 0.9 + k * 1.4, y = 2.15 - Math.sin(k * Math.PI) * 0.22;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf86").multiplyScalar(1.35) })); b.position.set(x, y, 0.05); root.add(b); }   // bigger + softer: tiny bright bulbs twinkled
  const sl = new THREE.PointLight("#ffbf78", 1.2, 3.5, 1.6); sl.position.set(AX + 1.6, 2.0, 0.4); root.add(sl);
  root.add(put(M, "furn/chair_B_wood", AX + 0.0, 0, 1.25, { s: 0.55, ry: 0.5, tint: "#e0c8a8" }));
  const jumper = rbox(0.42, 0.05, 0.32, std("#b8923e", { roughness: 0.95 }), 0.025); jumper.position.set(AX + 0.02, 0.5, 1.27); jumper.rotation.y = 0.5; root.add(jumper);
  root.add(put(M, "furn/rug_oval_A", AX + 0.45, 0, 3.9, { s: [0.75, 0.3, 0.75], tint: "#c8a890" }));
  root.add(put(M, "furn/pictureframe_large_A", X0 + 0.01, 1.55, 1.9, { s: 0.55, ry: Math.PI / 2 }));
  root.add(put(M, "furn/pictureframe_small_A", AX - 0.1, 1.6, 0.01, { s: 0.55 }));
  root.add(put(M, "furn/cactus_small_A", AX + 0.2, 0.55, 0.22, { s: 0.35 }));
  // ceiling lamp (off), a backpack against the wardrobe
  const pack = rbox(0.3, 0.38, 0.16, std("#41566e", { roughness: 0.9 }), 0.06); pack.position.set(AX - 0.22, 0.19, 0.5); pack.rotation.y = -0.3; root.add(pack);
  const spots = { wardrobe: WC.clone(), front: V(WC.x + 0.05, 0, WC.z + 0.85), paperTop: V(WC.x + 0.1, 0.003, WC.z + 0.7), bedEdge: V(AX + 1.05, 0, 2.0) };
  return { X0, root, lamp, spots, doors };
};

// ------------------------------------------------------------------ THE CAR UNDER YOUR HOUSE ----------
/** street at (CX, 0, 0): the car parked facing +z at the kerb, your house on the left behind, an orange street lamp right */
export const CX = 120;
export type Car = { car: THREE.Group; root: THREE.Group; lampPos: THREE.Vector3; seats: { driver: THREE.Vector3; passenger: THREE.Vector3; seatY: number; hip: number }; clock: { tex: THREE.CanvasTexture; draw: (txt: string) => void; pos: THREE.Vector3 }; carPos: THREE.Vector3 };
const asphalt = () => ctex("ls2_asphalt", 512, 512, (g, r) => { g.fillStyle = "#3c3c42"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const v = 40 + r() * 50; g.fillStyle = `rgba(${v},${v},${v + 6},${0.35 + r() * 0.4})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); } });
const paving = () => ctex("ls2_paving", 512, 512, (g, r) => { g.fillStyle = "#8c8478"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 128 + r() * 22; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); } });
const brick = () => ctex("ls2_brick", 512, 512, (g, r) => { g.fillStyle = "#c9b79a"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const x = i * 64 + (j % 2) * 32, y = j * 32; const c = ["#b0603f", "#a8573a", "#b86a48", "#9e5236"][Math.floor(r() * 4)]; g.fillStyle = c; g.fillRect(x + 3, y + 3, 58, 26); } });

/** car body side profile (z along the car, y up), front at +z; extruded across the width with a soft bevel */
const profile = (pts: [number, number][]) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); s.closePath(); return s; };
const extrudeX = (shape: THREE.Shape, width: number, bevel: number, mat: THREE.Material) => {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: width - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 16, steps: 1 });
  geo.translate(0, 0, -(width - 2 * bevel) / 2); const m = new THREE.Mesh(geo, mat); m.rotation.y = Math.PI / 2; m.castShadow = true; m.receiveShadow = true; return m;   // shape x -> world -z ... fixed below
};

const daySky = (key: string) => ctex(key, 1024, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 760); sk.addColorStop(0, "#5f9ad6"); sk.addColorStop(1, "#d4e6f0"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6; i++) { const x = r() * 1024, y = 80 + r() * 260; g.fillStyle = "rgba(255,255,255,0.88)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 34 - 60, y + Math.sin(k) * 10, 52, 30, 0, 0, 7); g.fill(); } }
  for (let i = 0; i < 5; i++) { const x = i * 220 - 40 + r() * 40, w = 180 + r() * 40, top = 560 + r() * 80;
    g.fillStyle = ["#e4cfa8", "#d9b8a0", "#efe0c0"][i % 3]; g.fillRect(x, top, w, 1024 - top);
    g.fillStyle = "#b4583e"; g.beginPath(); g.moveTo(x - 14, top + 4); g.lineTo(x + w / 2, top - 70); g.lineTo(x + w + 14, top + 4); g.fill();
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { g.fillStyle = "#8fb0c8"; g.fillRect(x + 30 + k * (w - 90), top + 50 + j * 110, 30, 44); } }
  for (let i = 0; i < 30; i++) { g.fillStyle = ["#4f8a46", "#5d9a50", "#477e40"][i % 3]; g.beginPath(); g.ellipse(i * 36, 900 + r() * 30, 50, 60, 0, 0, 7); g.fill(); }
});

export const buildCar = (M: Models, tm: "night" | "day" = "night"): Car => {
  const root = new THREE.Group(), day = tm === "day";
  // ground: road + kerb + pavement + the front garden wall of your house
  const at2 = asphalt().clone(); at2.needsUpdate = true; at2.wrapS = at2.wrapT = THREE.RepeatWrapping; at2.repeat.set(8, 12);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(24, 40), std("#ffffff", { map: at2, roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(CX + 2, 0, 0); road.receiveShadow = true; root.add(road);
  const pv = paving().clone(); pv.needsUpdate = true; pv.wrapS = pv.wrapT = THREE.RepeatWrapping; pv.repeat.set(1.5, 20);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 40), std("#ffffff", { map: pv, roughness: 0.85 })); walk.rotation.x = -Math.PI / 2; walk.position.set(CX - 2.66, 0.14, 0); walk.receiveShadow = true; root.add(walk);
  const kerb = rbox(0.18, 0.15, 40, std("#a8a296", { roughness: 0.8 }), 0.03); kerb.position.set(CX - 1.42, 0.075, 0); root.add(kerb);
  // road markings (dashed centre line), soft
  for (let i = -8; i < 8; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.4), std("#d8d2c0", { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); d.rotation.x = -Math.PI / 2; d.position.set(CX + 2.4, 0.02, i * 3); root.add(d); }
  // your house: brick front, a lit window upstairs (your room), the front door with a warm lamp, a low garden wall + hedge
  const bt = brick().clone(); bt.needsUpdate = true; bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(3, 2.5);
  const house = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 9), std("#ffffff", { map: bt, roughness: 0.9 })); house.position.set(CX - 6.2, 3, -1.5); house.receiveShadow = true; root.add(house);
  const roofM = std("#5a3a30", { roughness: 0.8 }); const roof = rbox(1.6, 0.25, 9.4, roofM, 0.05); roof.position.set(CX - 5.7, 6.05, -1.5); roof.rotation.z = -0.5; root.add(roof);
  const winLit = (y: number, z: number, lit: boolean) => {
    const fr = rbox(0.08, 1.15, 0.95, std("#efe6d6", { roughness: 0.6 }), 0.02); fr.position.set(CX - 5.98, y, z); root.add(fr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(lit ? "#ffcf86" : "#2a3448").multiplyScalar(lit ? 1.5 : 1) })); gl.position.set(CX - 5.95, y, z); gl.rotation.y = Math.PI / 2; root.add(gl);
    if (lit) { const L = new THREE.PointLight("#ffbf70", 1.6, 5, 1.6); L.position.set(CX - 5.4, y, z); root.add(L); }
  };
  winLit(4.3, 0.4, !day); winLit(4.3, -2.4, false); winLit(1.7, -2.4, !day);
  const door = rbox(0.1, 2.1, 1.0, std("#4e7a64", { roughness: 0.6 }), 0.03); door.position.set(CX - 5.96, 1.05, 0.7); root.add(door);
  const porchL = new THREE.PointLight("#ffc47e", day ? 0 : 1.4, 4, 1.6); porchL.position.set(CX - 5.6, 2.45, 1.45); root.add(porchL);
  const porchG = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd49a").multiplyScalar(day ? 0.9 : 1.8) })); porchG.position.set(CX - 5.9, 2.45, 1.45); root.add(porchG);
  const gw = rbox(0.3, 0.6, 9, std("#b9a888", { roughness: 0.9 }), 0.04); gw.position.set(CX - 3.95, 0.3 + 0.14, -1.5); root.add(gw);
  for (let i = 0; i < 18; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 3) * 0.06, 14, 10), std(["#2f4a34", "#365238", "#2a4430"][i % 3], { roughness: 0.95 })); h.position.set(CX - 4.4 + (i % 2) * 0.15, 0.95, -5.6 + i * 0.5); h.scale.y = 0.85; root.add(h); }
  // street lamp: tall pole + warm orange head + a soft pool of light on the road and the car
  const lampPos = V(CX - 1.8, 4.6, -1.2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 14), std("#2c2c32", { roughness: 0.5 })); pole.position.set(lampPos.x, 2.3, lampPos.z); root.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), std("#2c2c32")); arm.rotation.z = Math.PI / 2; arm.position.set(lampPos.x + 0.42, 4.6, lampPos.z); root.add(arm);
  const head = rbox(0.5, 0.14, 0.3, std("#2c2c32"), 0.05); head.position.set(lampPos.x + 0.8, 4.55, lampPos.z); root.add(head);
  const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(day ? "#d8d4c8" : "#ffb060").multiplyScalar(day ? 1 : 2.2) })); bulb.rotation.x = Math.PI / 2; bulb.position.set(lampPos.x + 0.8, 4.47, lampPos.z); root.add(bulb);
  const sodium = new THREE.SpotLight("#ff9e48", day ? 0 : 60, 14, 0.75, 0.6, 1.6); sodium.position.set(lampPos.x + 0.8, 4.45, lampPos.z); sodium.target.position.set(lampPos.x + 1.6, 0, lampPos.z + 1.5); sodium.castShadow = true; sodium.shadow.mapSize.set(2048, 2048); sodium.shadow.bias = -0.0005; root.add(sodium, sodium.target);
  // the sky + houses across the street, far behind
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: day ? daySky("ls2_daysky1") : nightSky("ls2_sky_street") })); sky.position.set(CX + 2, 8, -18); root.add(sky);
  const sky2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: day ? daySky("ls2_daysky2") : nightSky("ls2_sky_street2") })); sky2.position.set(CX + 14, 8, 0); sky2.rotation.y = -Math.PI / 2; root.add(sky2);
  // ---------------- the car: a modern dark-red hatchback, rounded, parked at the kerb facing +z ----------------
  const KC = 1.5, car = new THREE.Group(), carPos = V(CX - 0.45, 0, 0.4); car.position.copy(carPos); car.scale.setScalar(KC);   // a cartoon car: our cast has big heads
  const paint = std("#7d2430", { roughness: 0.55, metalness: 0.1 }), trim = std("#202024", { roughness: 0.6 });
  const W = 1.78;
  // lower body (to the belt line): front bumper +z, rear -z; shape drawn as (z, y) then turned so shape-x runs along +z
  const lower = profile([[2.1, 0.32], [2.18, 0.5], [2.12, 0.66], [1.85, 0.8], [0.95, 0.92], [0.6, 0.97], [-1.45, 0.98], [-1.95, 0.92], [-2.08, 0.72], [-2.06, 0.34], [-1.65, 0.28], [-1.2, 0.26], [1.3, 0.26]]);
  const body = extrudeX(lower, W, 0.1, paint); body.rotation.y = -Math.PI / 2; car.add(body);
  // wheels: tyre + rim + hub, tucked in the body
  for (const [x, z] of [[-0.78, 1.32], [0.78, 1.32], [-0.78, -1.3], [0.78, -1.3]]) {
    const ty = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 28), std("#1a1a1e", { roughness: 0.85 })); ty.rotation.z = Math.PI / 2; ty.position.set(x, 0.33, z); car.add(ty);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.25, 20), std("#b8bcc4", { roughness: 0.35, metalness: 0.5 })); rim.rotation.z = Math.PI / 2; rim.position.set(x * 1.005, 0.33, z); car.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 12), trim); hub.rotation.z = Math.PI / 2; hub.position.set(x * 1.01, 0.33, z); car.add(hub);
  }
  // headlights + grille + number plate (blank, no brand)
  for (const x of [-0.6, 0.6]) { const hl = rbox(0.42, 0.12, 0.06, std("#e8eef2", { roughness: 0.2, emissive: new THREE.Color("#fff2d8"), emissiveIntensity: 0.25 }), 0.04); hl.position.set(x, 0.72, 2.05); hl.rotation.x = -0.4; car.add(hl); }
  const grille = rbox(0.8, 0.14, 0.05, trim, 0.04); grille.position.set(0, 0.5, 2.17); car.add(grille);
  const plate = rbox(0.5, 0.11, 0.02, std("#f2f0ea", { roughness: 0.5 }), 0.01); plate.position.set(0, 0.36, 2.15); car.add(plate);
  // cabin: windscreen, roof, pillars, side + rear glass (tinted, see-through), mirrors
  const glass = new THREE.MeshPhysicalMaterial({ color: "#9fb4c4", roughness: 0.6, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const ws0 = V(0, 0.98, 0.95), ws1 = V(0, 1.44, 0.02);
  const wsLen = ws0.distanceTo(ws1), wsAng = Math.atan2(ws0.z - ws1.z, ws1.y - ws0.y);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.26, wsLen), glass); screen.position.copy(ws0.clone().add(ws1).multiplyScalar(0.5)); screen.rotation.x = -wsAng; car.add(screen);
  for (const s of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, wsLen, 4, 10), paint); pil.position.set(s * (W / 2 - 0.12), (ws0.y + ws1.y) / 2, (ws0.z + ws1.z) / 2); pil.rotation.x = -wsAng; car.add(pil);
    const bp = rbox(0.08, 0.5, 0.12, trim, 0.03); bp.position.set(s * (W / 2 - 0.1), 1.22, -0.62); car.add(bp);
    const cp = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.62, 4, 10), paint); cp.position.set(s * (W / 2 - 0.12), 1.2, -1.55); cp.rotation.x = 0.75; car.add(cp);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.44), glass); sg.position.set(s * (W / 2 - 0.1), 1.2, -0.55); sg.rotation.y = Math.PI / 2; car.add(sg);
    const mir = rbox(0.16, 0.1, 0.1, paint, 0.04); mir.position.set(s * (W / 2 + 0.05), 1.03, 0.78); car.add(mir);
  }
  const roofC = rbox(W - 0.22, 0.07, 1.55, paint, 0.035); roofC.position.set(0, 1.47, -0.72); car.add(roofC);
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, 0.62), glass); rear.position.set(0, 1.2, -1.62); rear.rotation.x = 0.75; car.add(rear);
  // interior: dashboard, steering wheel (driver = left seat in Italy = screen RIGHT seen from the front), seats, clock
  const dash = rbox(W - 0.3, 0.16, 0.42, std("#2a2a30", { roughness: 0.8 }), 0.06); dash.position.set(0, 1.03, 0.74);
  const tub = rbox(W - 0.24, 0.03, 2.2, std("#3a3a42", { roughness: 0.9 }), 0.012); tub.position.set(0, 0.995, -0.42); car.add(tub);   // the cabin floor / console seen from above
  const lever = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.1, 4, 8), std("#18181c")); lever.position.set(0, 1.07, 0.25); car.add(lever); car.add(dash);
  const wheelX = 0.42;
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 28), std("#18181c", { roughness: 0.6 })); sw.position.set(wheelX, 1.05, 0.52); sw.rotation.x = -0.35; car.add(sw);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 10), trim); col.position.set(wheelX, 1.02, 0.62); col.rotation.x = 1.2; car.add(col);
  const seatM = std("#3a3a42", { roughness: 0.9 }), hip = 0.52;
  for (const x of [-0.42, 0.42]) { const cush = rbox(0.5, 0.12, 0.5, seatM, 0.05); cush.position.set(x, hip - 0.06, -0.25); car.add(cush);
    const bk = rbox(0.5, 0.7, 0.12, seatM, 0.05); bk.position.set(x, hip + 0.32, -0.55); bk.rotation.x = -0.18; car.add(bk);
    const hr = rbox(0.26, 0.16, 0.1, seatM, 0.04); hr.position.set(x, hip + 0.8, -0.66); car.add(hr); }
  // dashboard clock (centre console), drawn
  const cc = document.createElement("canvas"); cc.width = 256; cc.height = 96; const ctx = new THREE.CanvasTexture(cc); ctx.colorSpace = THREE.SRGBColorSpace;
  const draw = (txt: string) => { const g = cc.getContext("2d")!; g.fillStyle = "#0e1418"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#7fe0d0"; g.font = "bold 64px DejaVu Sans Mono"; g.textAlign = "center"; g.fillText(txt, 128, 72); ctx.needsUpdate = true; };
  draw("02:59");
  const clk = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), new THREE.MeshBasicMaterial({ map: ctx, toneMapped: false })); clk.position.set(0, 1.2, 0.6); clk.rotation.x = -0.25;   // a little display standing on the dash, facing forward: readable through the windscreen
  const clkBox = rbox(0.2, 0.09, 0.04, std("#16161a"), 0.012); clkBox.position.set(0, 1.2, 0.57); clkBox.rotation.x = -0.25; car.add(clkBox); car.add(clk);
  const dashGlow = new THREE.PointLight("#8fe8d8", day ? 0 : 0.25, 1.2, 2); dashGlow.position.set(0, 1.2, 0.5); car.add(dashGlow);
  car.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && me.material !== glass) { me.castShadow = true; me.receiveShadow = true; } });
  root.add(car);
  const clockPos = carPos.clone().add(V(0, 1.2, 0.6).multiplyScalar(KC));
  return { car, root, lampPos, carPos, seats: { driver: carPos.clone().add(V(wheelX + 0.03, 0, -0.25).multiplyScalar(KC)), passenger: carPos.clone().add(V(-0.45, 0, -0.25).multiplyScalar(KC)), seatY: 0.3 * KC, hip: hip * KC }, clock: { tex: ctx, draw, pos: clockPos } };
};
