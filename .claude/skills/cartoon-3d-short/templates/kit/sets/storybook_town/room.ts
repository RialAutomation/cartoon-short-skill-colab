// The Wishing Well - the secret glowing room under the square: toys, brown paper, the brass listening pipe, the ledger.
import * as THREE from "three";
import { V, rnd, roundedBox, glow, signTex, ROOM, ROOM_R, ROOM_H, Tex } from "./world";

const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };
const lathe = (pts: [number, number][], seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const tube = (pts: THREE.Vector3[], r: number, m: THREE.Material, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 10), m);

// ---------------- toys (rounded, painted, solid)
export const toyBike = (col: string, s = 1) => {
  const g = new THREE.Group(); const fr = std({ color: col, roughness: 0.45 }), tyre = std({ color: "#1e1c1c" }), chrome = std({ color: "#d8d4cc", metalness: 0.5, roughness: 0.35 });
  const R = 0.3 * s, wb = 0.95 * s;
  for (const x of [-wb / 2, wb / 2]) { const t = mesh(new THREE.TorusGeometry(R, 0.035 * s, 10, 32), tyre); t.position.set(x, R + 0.035 * s, 0); g.add(t);
    const rim = mesh(new THREE.TorusGeometry(R * 0.86, 0.012 * s, 6, 28), chrome); rim.position.copy(t.position); g.add(rim);
    for (let i = 0; i < 8; i++) { const sp = mesh(new THREE.CylinderGeometry(0.005 * s, 0.005 * s, R * 1.7, 4), chrome, false); sp.position.copy(t.position); sp.rotation.z = (i / 8) * Math.PI; g.add(sp); }
    const hub = mesh(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.08 * s, 10), chrome); hub.rotation.x = Math.PI / 2; hub.position.copy(t.position); g.add(hub); }
  const y0 = R + 0.035 * s, B = V(-0.05 * s, y0, 0), S = V(-0.18 * s, y0 + 0.52 * s, 0), H = V(0.32 * s, y0 + 0.55 * s, 0);
  for (const [a, b] of [[V(-wb / 2, y0, 0), B], [B, S], [S, V(-wb / 2, y0, 0)], [B, H], [S, H], [H, V(wb / 2, y0, 0)]] as THREE.Vector3[][]) g.add(tube([a, b], 0.028 * s, fr, 2));
  const seat = mesh(roundedBox(0.24 * s, 0.06 * s, 0.12 * s, 0.03 * s, 3), std({ color: "#3a2a22" })); seat.position.copy(S).add(V(0, 0.06 * s, 0)); g.add(seat);
  const bar = tube([H.clone().add(V(-0.04 * s, 0.12 * s, -0.24 * s)), H.clone().add(V(0, 0.12 * s, 0)), H.clone().add(V(-0.04 * s, 0.12 * s, 0.24 * s))], 0.018 * s, chrome, 8); g.add(bar);
  for (const z of [-0.24, 0.24]) { const gr = mesh(new THREE.CylinderGeometry(0.026 * s, 0.026 * s, 0.1 * s, 8), std({ color: "#f2f0ea" })); gr.rotation.x = Math.PI / 2; gr.position.copy(H).add(V(-0.04 * s, 0.12 * s, z * s)); g.add(gr); }
  g.add(tube([H, H.clone().add(V(0, 0.12 * s, 0))], 0.02 * s, chrome, 2));
  const bell = mesh(new THREE.SphereGeometry(0.035 * s, 10, 8), chrome); bell.position.copy(H).add(V(0.02 * s, 0.15 * s, 0.14 * s)); g.add(bell);
  return g;
};
export const toyDoll = (dress: string, hair: string, s = 1) => {
  const g = new THREE.Group(); const skin = std({ color: "#f6c8a4" });
  const d = mesh(lathe([[0, 0], [0.12, 0], [0.1, 0.06], [0.06, 0.2], [0.035, 0.24], [0, 0.24]]), std({ color: dress })); d.scale.setScalar(s); g.add(d);
  const h = mesh(new THREE.SphereGeometry(0.07, 16, 12), skin); h.position.y = 0.3 * s; h.scale.setScalar(s); g.add(h);
  const hr = mesh(new THREE.SphereGeometry(0.075, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), std({ color: hair })); hr.position.y = 0.31 * s; hr.rotation.x = -0.3; hr.scale.setScalar(s); g.add(hr);
  for (const sd of [-1, 1]) { const pg = mesh(new THREE.SphereGeometry(0.03, 8, 6), std({ color: hair })); pg.position.set(sd * 0.07 * s, 0.27 * s, -0.01 * s); pg.scale.set(s, 1.6 * s, s); g.add(pg);
    const e = mesh(new THREE.SphereGeometry(0.009, 6, 6), std({ color: "#1a1414" })); e.position.set(sd * 0.024 * s, 0.31 * s, 0.065 * s); g.add(e);
    const arm = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 6), skin); arm.position.set(sd * 0.06 * s, 0.17 * s, 0); arm.rotation.z = sd * 0.5; arm.scale.setScalar(s); g.add(arm); }
  const ch = mesh(new THREE.SphereGeometry(0.012, 6, 6), std({ color: "#f08a8a" })); ch.position.set(0, 0.29 * s, 0.07 * s); g.add(ch);
  return g;
};
export const toyTeddy = (col: string, s = 1) => {
  const g = new THREE.Group(); const f = std({ color: col, roughness: 1 }), lt = std({ color: new THREE.Color(col).lerp(new THREE.Color("#f4e2c4"), 0.5) });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const o = mesh(geo, m); o.position.set(x * s, y * s, z * s); o.scale.set(sx * s, sy * s, sz * s); g.add(o); return o; };
  add(new THREE.SphereGeometry(0.11, 16, 12), f, 0, 0.12, 0, 1, 1.15, 0.9); add(new THREE.SphereGeometry(0.06, 12, 10), lt, 0, 0.11, 0.07, 1, 1.1, 0.5);
  add(new THREE.SphereGeometry(0.085, 16, 12), f, 0, 0.3, 0.01); add(new THREE.SphereGeometry(0.035, 10, 8), lt, 0, 0.285, 0.08);
  add(new THREE.SphereGeometry(0.012, 6, 6), std({ color: "#1a1212" }), 0, 0.3, 0.11);
  for (const sd of [-1, 1]) { add(new THREE.SphereGeometry(0.032, 10, 8), f, sd * 0.065, 0.37, 0); add(new THREE.SphereGeometry(0.011, 6, 6), std({ color: "#1a1212" }), sd * 0.03, 0.32, 0.075);
    add(new THREE.SphereGeometry(0.04, 10, 8), f, sd * 0.11, 0.15, 0.02, 1, 1.4, 1); add(new THREE.SphereGeometry(0.045, 10, 8), f, sd * 0.06, 0.03, 0.05, 1, 0.8, 1.3); }
  const bow = add(new THREE.TorusGeometry(0.02, 0.01, 6, 12), std({ color: "#c83a3a" }), 0, 0.23, 0.07); void bow;
  return g;
};
export const toyTrain = (s = 1) => {
  const g = new THREE.Group(); const cols = ["#c8402e", "#2e6ab0", "#e8b83a", "#3a8a4a"];
  for (let c = 0; c < 3; c++) { const car = new THREE.Group(); car.position.x = -c * 0.3 * s; g.add(car); const m = std({ color: cols[c], roughness: 0.5 });
    const b = mesh(roundedBox(0.26 * s, 0.12 * s, 0.14 * s, 0.025 * s, 3), m); b.position.y = 0.1 * s; car.add(b);
    if (c === 0) { const boil = mesh(new THREE.CylinderGeometry(0.055 * s, 0.055 * s, 0.16 * s, 14), std({ color: "#2a2a2e" })); boil.rotation.z = Math.PI / 2; boil.position.set(0.04 * s, 0.2 * s, 0); car.add(boil);
      const cab = mesh(roundedBox(0.1 * s, 0.14 * s, 0.14 * s, 0.02 * s, 3), m); cab.position.set(-0.08 * s, 0.25 * s, 0); car.add(cab);
      const stack = mesh(new THREE.CylinderGeometry(0.03 * s, 0.022 * s, 0.08 * s, 10), std({ color: "#2a2a2e" })); stack.position.set(0.1 * s, 0.28 * s, 0); car.add(stack); }
    for (const x of [-0.08, 0.08]) for (const z of [-0.075, 0.075]) { const w = mesh(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.025 * s, 14), std({ color: "#e8e2d4" })); w.rotation.x = Math.PI / 2; w.position.set(x * s, 0.04 * s, z * s); car.add(w); } }
  return g;
};
export const parcel = (T: Tex, w: number, h: number, d: number) => {
  const g = new THREE.Group(); const b = mesh(roundedBox(w, h, d, Math.min(w, h, d) * 0.08, 3), std({ map: T.paper, color: "#e8c9a0" })); b.position.y = h / 2; g.add(b);
  const str = std({ color: "#efe6d4", roughness: 1 });
  const s1 = mesh(new THREE.BoxGeometry(w + 0.012, h + 0.012, 0.012), str); s1.position.y = h / 2; g.add(s1); const s2 = mesh(new THREE.BoxGeometry(0.012, h + 0.012, d + 0.012), str); s2.position.y = h / 2; g.add(s2);
  const bow = mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), str); bow.position.y = h + 0.02; bow.rotation.x = Math.PI / 2 - 0.4; g.add(bow);
  return g;
};
const toyBall = (c1: string, s = 0.1) => { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(s, 18, 14), std({ color: c1, roughness: 0.4 })); b.position.y = s; g.add(b);
  const st = mesh(new THREE.TorusGeometry(s * 1.005, s * 0.18, 6, 24), std({ color: "#f4efe4" })); st.position.y = s; st.rotation.x = 0.4; g.add(st); return g; };
const toyDrum = () => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 20), std({ color: "#c8402e" })); b.position.y = 0.07; g.add(b);
  for (const y of [0.005, 0.135]) { const r = mesh(new THREE.TorusGeometry(0.112, 0.012, 6, 20), std({ color: "#e8c45a" })); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const top = mesh(new THREE.CircleGeometry(0.105, 20), std({ color: "#f2ead8" })); top.rotation.x = -Math.PI / 2; top.position.y = 0.141; g.add(top); return g; };
const toyBoat = () => { const g = new THREE.Group(); const h = mesh(roundedBox(0.3, 0.08, 0.1, 0.035, 3), std({ color: "#2e6ab0" })); h.position.y = 0.05; g.add(h);
  const m = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), std({ color: "#7a5030" })); m.position.y = 0.24; g.add(m);
  const sg = new THREE.Shape(); sg.moveTo(0, 0); sg.lineTo(0.12, 0); sg.lineTo(0, 0.24); sg.closePath(); const sl = mesh(new THREE.ShapeGeometry(sg), std({ color: "#f4efe4", side: THREE.DoubleSide })); sl.position.set(0.005, 0.11, 0); g.add(sl); return g; };
const toyHorse = () => { const g = new THREE.Group(); const w = std({ color: "#c89060", map: null }), dk = std({ color: "#6a3a20" });
  const rk = mesh(new THREE.TorusGeometry(0.32, 0.018, 6, 30, Math.PI * 0.6), dk); rk.rotation.z = Math.PI * 1.2; rk.position.y = 0.34; g.add(rk);
  const body = mesh(roundedBox(0.34, 0.14, 0.1, 0.06, 3), w); body.position.y = 0.32; g.add(body);
  const nk = mesh(roundedBox(0.08, 0.2, 0.08, 0.035, 3), w); nk.position.set(0.17, 0.43, 0); nk.rotation.z = -0.4; g.add(nk);
  const hd = mesh(roundedBox(0.16, 0.08, 0.08, 0.035, 3), w); hd.position.set(0.24, 0.52, 0); g.add(hd);
  const mane = mesh(roundedBox(0.04, 0.2, 0.03, 0.015, 2), dk); mane.position.set(0.14, 0.46, 0); mane.rotation.z = -0.4; g.add(mane);
  for (const x of [-0.12, 0.12]) for (const z of [-0.04, 0.04]) { const l = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 6), w); l.position.set(x, 0.2, z); g.add(l); } return g; };

// ---------------- the ledger: two cream pages, names + wishes; the newest line is written live
const ENTRIES: [string, string][] = [["Tommy B.", "red bicycle"], ["Sara M.", "doll, yellow hair"], ["Ben R.", "wooden train"], ["Lucy K.", "teddy bear"], ["Max P.", "a kite"], ["Ellie W.", "drum"], ["Sam T.", "sailboat"],
  ["Nora J.", "doll w/ blue dress"], ["Owen D.", "rocking horse"], ["Ruby S.", "red ball"], ["Leo F.", "bike bell"], ["Ivy C.", "music box"]];
export const NEW_ENTRY: [string, string] = ["Danny H.", "a puppy?"];
export const makeLedger = () => {
  const c = document.createElement("canvas"); c.width = 1400; c.height = 900; const x = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const draw = (k: number) => {   // k = 0..1 how much of the newest line is written
    x.fillStyle = "#3a2214"; x.fillRect(0, 0, 1400, 900);
    for (const [px, ww] of [[30, 660], [710, 660]]) { const g = x.createLinearGradient(px, 0, px + ww, 0); g.addColorStop(0, px < 700 ? "#e9dcbc" : "#d8c8a4"); g.addColorStop(0.5, "#f4ead2"); g.addColorStop(1, px < 700 ? "#d8c8a4" : "#e9dcbc");
      x.fillStyle = g; x.fillRect(px, 24, ww, 852); x.strokeStyle = "rgba(120,140,170,0.45)"; x.lineWidth = 2; for (let y = 120; y < 860; y += 58) { x.beginPath(); x.moveTo(px + 20, y); x.lineTo(px + ww - 20, y); x.stroke(); }
      x.strokeStyle = "rgba(190,80,70,0.5)"; x.beginPath(); x.moveTo(px + 230, 40); x.lineTo(px + 230, 860); x.stroke(); }
    x.fillStyle = "#2a2018"; x.font = "bold 46px 'WwHand', cursive"; x.fillText("WISHES", 300, 90); x.fillText("1965", 980, 90);
    x.font = "44px 'WwHand', cursive"; x.fillStyle = "#1e2a44";
    ENTRIES.forEach(([n, w], i) => { const px = i < 6 ? 50 : 730, y = 166 + (i % 6) * 116; x.fillText(n, px, y); x.fillText(w, px + 250, y); x.fillText(["Elm St.", "Mill Ln.", "Bakery Row", "Oak St.", "Hill Rd.", "Pond Ln."][i % 6], px + 250, y + 52); });
    // the newest line, revealed left to right as the pencil moves
    const y = 166 + 6 * 116 - 58 * 0 + 0; void y;
    const ny = 166 + 6 * 116; if (ny < 870) { x.save(); x.beginPath(); x.rect(730, ny - 60, 640 * k, 120); x.clip(); x.fillText(NEW_ENTRY[0], 730, ny); x.fillText(NEW_ENTRY[1], 980, ny); x.restore(); }
    tex.needsUpdate = true;
  };
  // the open book: two slightly curved pages on a leather cover
  const g = new THREE.Group(); const W = 0.62, D = 0.4;
  const cover = mesh(roundedBox(W + 0.04, 0.03, D + 0.04, 0.012, 3), std({ color: "#5a2e1c" })); cover.position.y = 0.015; g.add(cover);
  const pg = new THREE.PlaneGeometry(W, D, 24, 4); { const p = pg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (W / 2); p.setZ(i, 0.022 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u) - 0.5, 2) * 4)) * (Math.abs(u) > 0.04 ? 1 : 0.3)); } pg.computeVertexNormals(); }
  const pages = mesh(pg, std({ map: tex, roughness: 0.9 }), false); pages.rotation.x = -Math.PI / 2; pages.position.y = 0.035; g.add(pages);
  draw(0);
  return { g, draw, W, D };
};

// ---------------- the room
export const makeRoom = (T: Tex) => {
  const g = new THREE.Group(); g.position.copy(ROOM); const lights: THREE.PointLight[] = [];
  const planks = std({ map: T.planks, side: THREE.BackSide, color: "#e0b890" }); (planks.map as THREE.Texture).repeat.set(5, 1);
  const wall = mesh(new THREE.CylinderGeometry(ROOM_R, ROOM_R, ROOM_H, 48, 1, true), planks, false); wall.position.y = ROOM_H / 2; g.add(wall);
  const flM = std({ map: T.planks.clone(), color: "#c89a70" }); (flM.map as THREE.Texture).repeat.set(3, 3); (flM.map as THREE.Texture).needsUpdate = true;
  const fl = mesh(new THREE.CircleGeometry(ROOM_R, 48), flM, false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const ceil = mesh(new THREE.CircleGeometry(ROOM_R, 48), std({ map: T.wood, color: "#8a6040", side: THREE.DoubleSide }), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = ROOM_H; g.add(ceil);
  const beamM = std({ map: T.wood, color: "#7a5030" });
  for (let i = -2; i <= 2; i++) { const b = mesh(roundedBox(0.2, 0.22, 2 * Math.sqrt(ROOM_R * ROOM_R - i * i * 1.69), 0.04, 3), beamM); b.position.set(i * 1.3, ROOM_H - 0.11, 0); g.add(b); }
  // a rug
  const rugT = signTex(512, 512, (x, w, h) => { x.fillStyle = "#8a2e24"; x.beginPath(); x.ellipse(w / 2, h / 2, w / 2 - 4, h / 2 - 4, 0, 0, 7); x.fill(); x.strokeStyle = "#e8b86a"; x.lineWidth = 14; for (const k of [0.44, 0.34, 0.2]) { x.beginPath(); x.ellipse(w / 2, h / 2, w * k, h * k, 0, 0, 7); x.stroke(); } x.strokeStyle = "#2e4a6a"; x.lineWidth = 10; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.39, h * 0.39, 0, 0, 7); x.stroke(); });
  const rug = mesh(new THREE.CircleGeometry(1.6, 40), std({ map: rugT, transparent: true, alphaTest: 0.5 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(0.1, 0.006, 0.3); rug.scale.set(1.3, 1, 1); g.add(rug);
  // the round wooden door the boy comes through (on the +z wall), hinged so it can swing open
  const doorHinge = new THREE.Group(); doorHinge.position.set(-0.5, 0, ROOM_R - 0.06); g.add(doorHinge);
  { const sh = new THREE.Shape(); sh.absarc(0, 0, 0.5, 0, Math.PI * 2, false); const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    { const p = dg.attributes.position as THREE.BufferAttribute, uv = dg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) + 0.5); }
    const d = mesh(dg, std({ map: T.planks, color: "#b07a4a" })); d.position.set(0.5, 0.56, -0.035); doorHinge.add(d);
    const ring = mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 16), std({ color: "#2a2622", metalness: 0.3 })); ring.position.set(0.85, 0.56, -0.08); doorHinge.add(ring);
    const fr = mesh(new THREE.TorusGeometry(0.53, 0.06, 10, 40), beamM); fr.position.set(0, 0.56, ROOM_R - 0.03); g.add(fr); }
  // the desk + chair + ledger + lamp + pencil pot, the toymaker sits behind it facing the door
  const DESK = V(-0.25, 0, -0.55);
  const desk = new THREE.Group(); desk.position.copy(DESK); g.add(desk); const dw = std({ map: T.wood, color: "#9a6a44" });
  const top = mesh(roundedBox(1.5, 0.07, 0.8, 0.03, 3), dw); top.position.y = 0.78; desk.add(top);
  const front = mesh(roundedBox(1.42, 0.6, 0.05, 0.02, 3), std({ map: T.planks, color: "#a87a50" })); front.position.set(0, 0.45, 0.36); desk.add(front);
  for (const x of [-0.68, 0.68]) for (const z of [-0.34, 0.34]) { const l = mesh(roundedBox(0.08, 0.76, 0.08, 0.025, 3), dw); l.position.set(x, 0.38, z); desk.add(l); }
  for (const x of [-0.4, 0.4]) { const dr = mesh(roundedBox(0.5, 0.18, 0.02, 0.01, 2), std({ map: T.planks, color: "#b88a5a" })); dr.position.set(x, 0.62, 0.39); desk.add(dr); const kb = mesh(new THREE.SphereGeometry(0.025, 8, 6), std({ color: "#d4a24e", metalness: 0.4 })); kb.position.set(x, 0.62, 0.41); desk.add(kb); }
  const ledger = makeLedger(); ledger.g.position.set(0.05, 0.815, 0.0); ledger.g.rotation.y = Math.PI; desk.add(ledger.g);   // text faces the toymaker (he sits at -z)
  const lampG = new THREE.Group(); lampG.position.set(0.55, 0.815, -0.2); desk.add(lampG);
  { const brass = std({ color: "#c8964a", metalness: 0.45, roughness: 0.4 }); const base = mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 18), brass); lampG.add(base);
    const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), brass); st.position.y = 0.18; lampG.add(st);
    const shade = mesh(lathe([[0.04, 0.12], [0.15, 0.0], [0.14, -0.01], [0.035, 0.11]], 24), std({ color: "#3e6a4a", side: THREE.DoubleSide, roughness: 0.5 })); shade.position.y = 0.34; lampG.add(shade);
    const bulb = mesh(new THREE.SphereGeometry(0.04, 10, 8), std({ color: "#fff2c8", emissive: "#ffc060", emissiveIntensity: 3 })); bulb.position.y = 0.36; lampG.add(bulb);
    const gl = glow("#ffc070", 0.9, 0.85); gl.position.y = 0.33; lampG.add(gl); const L = new THREE.PointLight("#ffbe70", 3.2, 4.5, 1.4); L.position.y = 0.3; lampG.add(L); lights.push(L); }
  const pot = mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 14), std({ color: "#3a5a8a" })); pot.position.set(-0.6, 0.875, -0.2); desk.add(pot);
  for (let i = 0; i < 5; i++) { const p = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), std({ color: i % 2 ? "#e8b83a" : "#d84a3a" })); p.position.set(-0.6 + (rnd(i) - 0.5) * 0.05, 0.94, -0.2 + (rnd(i + 3) - 0.5) * 0.05); p.rotation.z = (rnd(i + 7) - 0.5) * 0.4; desk.add(p); }
  const ink = mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 12), std({ color: "#1e2430", roughness: 0.3 })); ink.position.set(0.48, 0.845, 0.18); desk.add(ink);
  const stack = parcel(T, 0.28, 0.12, 0.2); stack.position.set(-0.52, 0.815, 0.18); stack.rotation.y = 0.3; desk.add(stack);
  const chair = new THREE.Group(); chair.position.set(DESK.x - 0.05, 0, DESK.z - 0.62); g.add(chair);
  { const seat = mesh(roundedBox(0.5, 0.06, 0.46, 0.03, 3), dw); seat.position.y = 0.47; chair.add(seat); const bk = mesh(roundedBox(0.5, 0.6, 0.05, 0.03, 3), dw); bk.position.set(0, 0.8, -0.22); chair.add(bk);
    for (const x of [-0.21, 0.21]) for (const z of [-0.19, 0.19]) { const l = mesh(roundedBox(0.05, 0.47, 0.05, 0.02, 2), dw); l.position.set(x, 0.235, z); chair.add(l); } }
  // the brass LISTENING PIPE: down from the ceiling (from the well) to a flared horn at the toymaker's ear (screen-left)
  const brass = std({ color: "#d4a24e", metalness: 0.5, roughness: 0.35, emissive: "#4a2a08", emissiveIntensity: 0.4 });
  const EAR = V(DESK.x - 0.2, 1.31, DESK.z - 0.55);     // horn mouth position (room-local), set to the ear in the scene
  const pipe = new THREE.Group(); g.add(pipe);
  const pipePts = [V(-1.25, ROOM_H + 0.1, 1.1), V(-1.25, ROOM_H - 0.4, 1.0), V(-1.15, 2.2, 0.0), V(-0.95, 1.55, -0.95), EAR.clone().add(V(-0.3, 0.02, 0))];
  pipe.add(tube(pipePts, 0.045, brass, 60));
  for (let i = 1; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 18), brass); const c = new THREE.CatmullRomCurve3(pipePts); const p = c.getPoint(i / 4), tg = c.getTangent(i / 4); r.position.copy(p); r.quaternion.setFromUnitVectors(V(0, 0, 1), tg); pipe.add(r); }
  const horn = mesh(lathe([[0.05, 0], [0.06, 0.08], [0.09, 0.16], [0.16, 0.24], [0.2, 0.26], [0.19, 0.27], [0.15, 0.25], [0.08, 0.17], [0.045, 0.08], [0.04, 0]], 28), std({ color: "#d4a24e", metalness: 0.5, roughness: 0.35, emissive: "#4a2a08", emissiveIntensity: 0.4, side: THREE.DoubleSide }));
  horn.position.copy(EAR).add(V(-0.3, 0.02, 0)); horn.rotation.z = -Math.PI / 2; pipe.add(horn);
  const ceilHole = mesh(new THREE.TorusGeometry(0.08, 0.03, 8, 18), brass); ceilHole.rotation.x = Math.PI / 2; ceilHole.position.set(-1.25, ROOM_H - 0.01, 1.1); g.add(ceilHole);
  // shelves of toys along the back wall (three units on the arc)
  const shelfM = std({ map: T.wood, color: "#8a5a36" });
  const units: THREE.Group[] = [];
  [-0.62, 0, 0.62].forEach((a, ui) => { const u = new THREE.Group(); const ang = -Math.PI / 2 + a; u.position.set(Math.cos(ang) * (ROOM_R - 0.32), 0, Math.sin(ang) * (ROOM_R - 0.32)); u.rotation.y = -ang - Math.PI / 2; g.add(u); units.push(u);
    const W = 1.75; for (const x of [-W / 2, W / 2]) { const s = mesh(roundedBox(0.06, 2.5, 0.42, 0.02, 2), shelfM); s.position.set(x, 1.25, 0); u.add(s); }
    const bk = mesh(new THREE.PlaneGeometry(W, 2.5), std({ map: T.planks, color: "#7a5236" })); bk.position.set(0, 1.25, -0.2); u.add(bk);
    for (let k = 0; k < 4; k++) { const y = 0.35 + k * 0.6; const s = mesh(roundedBox(W, 0.04, 0.42, 0.015, 2), shelfM); s.position.set(0, y, 0); u.add(s);
      // toys on this shelf
      let x = -W / 2 + 0.15; let n = 0;
      while (x < W / 2 - 0.2 && n < 8) { const r = rnd(ui * 97 + k * 13 + n * 7); let t: THREE.Object3D; let w = 0.25;
        if (r < 0.2) { t = toyDoll(["#d8405a", "#3e6ab0", "#f0a0b8", "#5aa060"][n % 4], ["#e8c45a", "#7a4524", "#2a1a12"][n % 3], 0.8); w = 0.2; }
        else if (r < 0.38) { t = toyTeddy(["#a86a3a", "#c8904a", "#8a5a34"][n % 3], 0.75); w = 0.24; }
        else if (r < 0.52) { t = toyTrain(0.7); t.position.x = 0.2; w = 0.62; }
        else if (r < 0.64) { t = toyBall(["#d84a3a", "#3e6ab0", "#e8b83a"][n % 3], 0.075); w = 0.18; }
        else if (r < 0.74) { t = toyDrum(); w = 0.25; }
        else if (r < 0.84) { t = toyBoat(); w = 0.32; t.position.x = 0.12; }
        else if (r < 0.92) { t = parcel(T, 0.22, 0.16, 0.18); w = 0.26; }
        else { t = toyHorse(); t.scale.setScalar(0.7); w = 0.4; t.position.x = 0.1; }
        const h = new THREE.Group(); h.add(t); h.position.set(x + w / 2 - 0.1, y + 0.02, 0.02); h.rotation.y = (rnd(n + k) - 0.5) * 0.5; u.add(h); x += w + 0.04; n++; } }
    // little warm bulbs along the top of each unit
    const gl = glow("#ffc070", 0.5, 0.7); gl.position.set(0, 2.45, 0.15); u.add(gl); });
  // full-size bikes and dolls ready to deliver, leaning by the shelves; brown paper rolls + string on a rack (screen-left)
  const bike = toyBike("#c8302a", 1.0); bike.position.set(1.55, 0, -1.6); bike.rotation.y = -0.9; g.add(bike);
  const bike2 = toyBike("#2e6ab0", 0.92); bike2.position.set(1.95, 0, -0.9); bike2.rotation.y = -1.25; g.add(bike2);
  const tag = mesh(new THREE.PlaneGeometry(0.12, 0.07), std({ map: signTex(240, 140, (x, w, h) => { x.fillStyle = "#f2e6c8"; x.fillRect(0, 0, w, h); x.fillStyle = "#1e2a44"; x.font = "bold 54px 'WwHand', cursive"; x.fillText("Tommy", 20, 90); }), side: THREE.DoubleSide }));
  tag.position.set(1.62, 0.95, -1.4); tag.rotation.y = -0.6; g.add(tag);
  const rack = new THREE.Group(); rack.position.set(-2.3, 0, -0.9); rack.rotation.y = 1.15; g.add(rack);
  for (const x of [-0.55, 0.55]) { const p = mesh(roundedBox(0.06, 1.3, 0.06, 0.02, 2), shelfM); p.position.set(x, 0.65, 0); rack.add(p); }
  [0.35, 0.75, 1.15].forEach((y, i) => { const roll = mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.0, 20), std({ map: T.paper, color: "#e8c9a0" })); roll.rotation.z = Math.PI / 2; roll.position.set(0, y, 0); rack.add(roll);
    if (i === 0) { const sheet = mesh(new THREE.PlaneGeometry(0.95, 0.5), std({ map: T.paper, color: "#e8c9a0", side: THREE.DoubleSide })); sheet.position.set(0, y - 0.2, 0.13); sheet.rotation.x = -0.15; rack.add(sheet); } });
  for (let i = 0; i < 3; i++) { const sp = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), std({ color: "#efe6d4" })); sp.position.set(-0.3 + i * 0.3, 1.36, 0); rack.add(sp); }
  // stacks of wrapped parcels on the floor
  [[-1.6, -1.9, 0.5, 0.3, 0.4], [-1.25, -2.2, 0.35, 0.25, 0.3], [-1.7, -1.5, 0.3, 0.5, 0.3], [0.9, -2.4, 0.4, 0.35, 0.35], [-2.2, 0.6, 0.5, 0.35, 0.35]].forEach(([x, z, w, h, d], i) => { const p = parcel(T, w, h, d); p.position.set(x, 0, z); p.rotation.y = rnd(i) * 1.5; g.add(p); });
  { const tb = toyTeddy("#b07a44", 2.0); tb.position.set(0.95, 0.35, -2.4); g.add(tb); }
  // the little stair (screen-right) up to the door with TOY SHOP painted on it
  const stair = new THREE.Group(); stair.position.set(2.15, 0, 0.9); stair.rotation.y = -Math.PI / 2 + 0.55; g.add(stair);
  for (let i = 0; i < 6; i++) { const s = mesh(roundedBox(0.9, 0.08, 0.32, 0.02, 2), dw); s.position.set(0, 0.2 + i * 0.22, -i * 0.28); stair.add(s); const r = mesh(roundedBox(0.9, 0.2, 0.04, 0.01, 2), shelfM); r.position.set(0, 0.1 + i * 0.22, -i * 0.28 + 0.15); stair.add(r); }
  for (const x of [-0.45, 0.45]) { const sg = new THREE.Shape(); sg.moveTo(0.15, 0); sg.lineTo(-1.6, 1.3); sg.lineTo(-1.6, 1.5); sg.lineTo(0.15, 0.2); sg.closePath(); const st = mesh(new THREE.ExtrudeGeometry(sg, { depth: 0.05, bevelEnabled: false }), shelfM); st.rotation.y = Math.PI / 2; st.position.set(x, 0, 0); stair.add(st); }
  const landing = mesh(roundedBox(0.9, 0.08, 0.8, 0.02, 2), dw); landing.position.set(0, 1.5, -1.95); stair.add(landing);
  const topDoor = new THREE.Group(); topDoor.position.set(0, 1.54, -2.33); stair.add(topDoor);
  { const dT = signTex(400, 760, (x, w, h) => { x.fillStyle = "#2e5a40"; x.fillRect(0, 0, w, h); x.strokeStyle = "#1e3a2a"; x.lineWidth = 10; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); }
      x.fillStyle = "#f2e2b0"; x.beginPath(); x.ellipse(w / 2, h * 0.3, 160, 80, 0, 0, 7); x.fill(); x.strokeStyle = "#c8962a"; x.lineWidth = 8; x.stroke();
      x.fillStyle = "#b8302a"; x.font = "bold 88px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("TOY", w / 2, h * 0.27); x.fillText("SHOP", w / 2, h * 0.38); });
    const d = mesh(roundedBox(0.8, 1.6, 0.06, 0.03, 3), std({ map: dT })); d.position.y = 0.8; topDoor.add(d);
    const fr = mesh(roundedBox(0.96, 1.72, 0.04, 0.02, 2), beamM); fr.position.set(0, 0.84, -0.04); topDoor.add(fr);
    const kb = mesh(new THREE.SphereGeometry(0.035, 8, 6), std({ color: "#d4a24e", metalness: 0.4 })); kb.position.set(0.3, 0.8, 0.05); topDoor.add(kb);
    const cr = glow("#ffd890", 0.6, 0.5); cr.position.set(0, 0.0, 0.1); topDoor.add(cr); }
  // a hanging lantern + warm room light
  const lan = new THREE.Group(); lan.position.set(0.3, ROOM_H - 0.6, 0.4); g.add(lan);
  { const ch = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 4), std({ color: "#2a2622" })); ch.position.y = 0.35; lan.add(ch);
    const gs = mesh(lathe([[0, -0.15], [0.12, -0.12], [0.14, 0.05], [0.08, 0.14], [0, 0.14]], 6), std({ color: "#ffe2a8", emissive: "#ffb050", emissiveIntensity: 2.4 })); lan.add(gs);
    const gl = glow("#ffbe6a", 1.6, 0.8); lan.add(gl); const L = new THREE.PointLight("#ffb868", 6, 7, 1.3); lan.add(L); lights.push(L); }
  // soft warm fill so the room reads as glowing, never dark
  const fill = new THREE.PointLight("#ffcf98", 3, 8, 1.2); fill.position.set(0, 2.2, 2.0); g.add(fill); lights.push(fill);
  const shelfL = new THREE.PointLight("#ffc080", 3, 5, 1.3); shelfL.position.set(0, 2.4, -2.2); g.add(shelfL); lights.push(shelfL);
  return { g, lights, ledger, desk, DESK, EAR, horn, doorHinge, topDoor, lampG };
};
