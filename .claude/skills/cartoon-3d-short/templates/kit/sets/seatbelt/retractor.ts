// Seatbelt - the RETRACTOR cutaway (hero prop): steel U-frame, spool with the grey webbing wound on it, toothed ratchet
// wheel, inertia sensor (steel ball in a cup + lever/pawl), torsion bar through the spool, pyrotechnic pretensioner
// (gas-generator canister + curved tube of steel balls around a pinion gear). Spool axis = x. Units: metres x ~12.
import * as THREE from "three";
import * as X from "./tex";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sh = <T extends THREE.Mesh>(m: T) => { m.castShadow = true; m.receiveShadow = true; return m; };
export const R = { spoolL: 1.12, core: 0.16, roll: 0.34, flange: 0.42, ratX: -0.72, ratR: 0.44, cupY: -0.82, cupZ: 0.02, ball: 0.075, preX: 0.73, gearR: 0.15, tubeR: 0.28, tubeW: 0.055 };

/** env for shiny metal: a warm studio (soft boxes + window) so steel has real reflections */
export const studioEnv = (gl: THREE.WebGLRenderer) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#9a948a"); gr.addColorStop(0.5, "#5e5850"); gr.addColorStop(1, "#2c2824"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const box = (x: number, y: number, w: number, h: number, a: number) => { const b = g.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.7); b.addColorStop(0, `rgba(255,246,228,${a})`); b.addColorStop(1, "rgba(255,240,220,0)"); g.fillStyle = b; g.fillRect(x - w, y - h, w * 3, h * 3); g.fillStyle = `rgba(255,250,238,${a})`; g.fillRect(x, y, w, h); };
  box(180, 90, 160, 110, 1); box(620, 70, 220, 80, 0.85); box(880, 220, 90, 160, 0.6); g.fillStyle = "rgba(255,200,120,0.5)"; g.fillRect(420, 300, 200, 30);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(gl); const e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
};

const gearShape = (rOut: number, rRoot: number, teeth: number, saw: boolean, hole: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, a1 = ((i + 1) / teeth) * Math.PI * 2, d = a1 - a0;
    const pts: [number, number][] = saw ? [[a0, rRoot], [a0 + d * 0.08, rOut], [a0 + d * 0.3, rOut], [a1, rRoot]] : [[a0, rRoot], [a0 + d * 0.18, rOut], [a0 + d * 0.5, rOut], [a0 + d * 0.68, rRoot]];
    pts.forEach(([a, r], k) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); });
  }
  s.closePath(); if (hole > 0) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); }
  return s;
};
const rrect = (w: number, h: number, r: number) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const ext = (s: THREE.Shape, depth: number, bevel = 0.008) => { const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return g; };

/** a glowing part: every material of it gets the same animated warm-gold emissive */
export type Part = { mats: THREE.MeshStandardMaterial[]; root: THREE.Object3D; set: (k: number) => void };
const part = (root: THREE.Object3D, mats: THREE.MeshStandardMaterial[]): Part => ({ root, mats, set: (k) => mats.forEach((m) => { m.emissiveIntensity = k * (m.userData.gk ?? 0.45); }) });

export const makeRetractor = (env: THREE.Texture) => {
  const g = new THREE.Group();
  const B = X.brushed(0.78), Bz = X.brushed(0.7, 10);
  const steel = (tone = "#d6d7d8", rough = 0.3, map: X.PBR = B) => new THREE.MeshStandardMaterial({ color: tone, metalness: 1, roughness: rough, map: map.map, roughnessMap: map.roughnessMap, normalMap: map.normalMap, normalScale: new THREE.Vector2(0.3, 0.3), envMap: env, envMapIntensity: 1.2, emissive: "#ffae3a", emissiveIntensity: 0 });
  const zinc = steel("#dedbd2", 0.3, B);   // zinc-plated frame (faint gold cast, like real retractor frames)
  const plastic = new THREE.MeshStandardMaterial({ color: "#3a3a3c", roughness: 0.55, envMap: env, envMapIntensity: 0.5, map: X.grain([40, 40, 42]).map });
  const plasticCut = new THREE.MeshStandardMaterial({ color: "#5a5a5c", roughness: 0.8 });

  // ---- housing (black plastic shell, cut open: we see its back half + the cut rim) and the steel U-frame
  const housing = new THREE.Group(); g.add(housing);
  { const back = sh(new THREE.Mesh(ext(rrect(2.1, 2.0, 0.22), 0.08, 0.02), plastic)); back.position.set(0.02, -0.18, -0.68); housing.add(back);
    for (const s of [-1, 1]) { const wall = sh(new THREE.Mesh(ext(rrect(0.08, 2.0, 0.03), 0.62, 0.012), plastic)); wall.position.set(s * 1.05, -0.18, -0.36); housing.add(wall);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.085, 2.0, 0.012), plasticCut); rim.position.set(s * 1.05, -0.18, -0.05); housing.add(rim); }
    const floor = sh(new THREE.Mesh(ext(rrect(2.1, 0.08, 0.03), 0.62, 0.012), plastic)); floor.position.set(0.02, -1.15, -0.36); housing.add(floor); }
  const frame = new THREE.Group(); g.add(frame);
  { const bp = new THREE.Shape(); bp.copy?.(rrect(1.42, 1.34, 0.08)); const bps = rrect(1.42, 1.34, 0.08); for (const [hx, hy] of [[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.5], [0.5, -0.5]]) { const h = new THREE.Path(); h.absarc(hx, hy, 0.05, 0, Math.PI * 2, true); bps.holes.push(h); }
    const back = sh(new THREE.Mesh(ext(bps, 0.045), zinc)); back.position.set(0, -0.12, -0.55); frame.add(back);
    for (const [hx, hy] of [[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.5], [0.5, -0.5]]) { const bolt = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 6), steel("#bfc0c2", 0.25))); bolt.rotation.x = Math.PI / 2; bolt.position.set(hx, hy - 0.12, -0.5); frame.add(bolt);
      const wsh = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 24), steel("#c8c8c8", 0.35))); wsh.rotation.x = Math.PI / 2; wsh.position.set(hx, hy - 0.12, -0.525); frame.add(wsh); }
    for (const s of [-1, 1]) { const sp = rrect(0.67, 1.2, 0.1); const h = new THREE.Path(); h.absarc(-0.215, 0.12, 0.1, 0, Math.PI * 2, true); sp.holes.push(h);
      const geo = ext(sp, 0.045); geo.rotateY(Math.PI / 2); const side = sh(new THREE.Mesh(geo, zinc)); side.position.set(s * 0.62, -0.12, -0.215); frame.add(side); } }

  // ---- spool (rotates about x): core, flanges with holes, the wound webbing roll, the belt leaving it upward
  const spool = new THREE.Group(); g.add(spool);
  const W = X.webbing([150, 151, 153], 0.5); W.map.wrapS = W.map.wrapT = THREE.RepeatWrapping;
  const rollMap = W.map.clone(); rollMap.needsUpdate = true; rollMap.repeat.set(1, 5); rollMap.rotation = Math.PI / 2; rollMap.center.set(0.5, 0.5);
  const rollM = new THREE.MeshStandardMaterial({ color: "#8e9094", map: X.fbmTex(), roughness: 0.85, emissive: "#ffae3a", emissiveIntensity: 0, side: THREE.DoubleSide });
  const ringTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#77797c"; x.fillRect(0, 0, 256, 256);
    for (let r = 48; r < 128; r += 3.2) { x.strokeStyle = (r | 0) % 2 ? "#5a5c60" : "#8c8e92"; x.lineWidth = 1.6; x.beginPath(); x.arc(128, 128, r, 0, Math.PI * 2); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const coreM = steel("#c9cacc", 0.28), flM = steel("#d8d8d6", 0.26);
  const roll = sh(new THREE.Mesh(new THREE.CylinderGeometry(R.roll, R.roll, R.spoolL - 0.08, 64, 1, true), rollM)); roll.rotation.z = Math.PI / 2; spool.add(roll);
  const rollEnds: THREE.Mesh[] = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.RingGeometry(R.core, R.roll, 64), new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffae3a", emissiveIntensity: 0 })); e.rotation.y = Math.PI / 2; e.position.x = s * (R.spoolL / 2 - 0.041); spool.add(e); rollEnds.push(e); }
  const core = sh(new THREE.Mesh(new THREE.CylinderGeometry(R.core, R.core, R.spoolL, 48, 1, true), coreM)); core.rotation.z = Math.PI / 2; spool.add(core);
  const flanges: THREE.Mesh[] = [];
  for (const s of [-1, 1]) { const fs = new THREE.Shape(); fs.absarc(0, 0, R.flange, 0, Math.PI * 2, false); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.045, 0, Math.PI * 2, true); fs.holes.push(h); }
    const h0 = new THREE.Path(); h0.absarc(0, 0, 0.075, 0, Math.PI * 2, true); fs.holes.push(h0);
    const geo = ext(fs, 0.03, 0.006); geo.rotateY(Math.PI / 2); const f = sh(new THREE.Mesh(geo, flM)); f.position.x = s * (R.spoolL / 2 + 0.0); spool.add(f); flanges.push(f); }
  // belt leaving the roll (tangent at the front, going up out of the housing) - not part of the spool rotation
  const beltMap = W.map.clone(); beltMap.needsUpdate = true; beltMap.repeat.set(1, 4);
  const beltM = new THREE.MeshStandardMaterial({ map: beltMap, normalMap: W.normalMap, normalScale: new THREE.Vector2(0.25, 0.25), roughness: 0.88, side: THREE.DoubleSide, emissive: "#ffae3a", emissiveIntensity: 0 });
  const belt = sh(new THREE.Mesh(new THREE.PlaneGeometry(R.spoolL - 0.1, 3.0, 1, 1), beltM)); belt.position.set(0, 1.5, -R.roll); g.add(belt);

  // ---- torsion bar (through the spool's middle; ridged so a twist reads as a spiral)
  const barGeo = new THREE.CylinderGeometry(0.075, 0.075, 1.56, 48, 60, false); barGeo.rotateZ(Math.PI / 2);
  const barBase = (barGeo.attributes.position.array as Float32Array).slice();
  { const p = barGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(y, z); if (r < 1e-4) continue; const a = Math.atan2(z, y), rr = r * (1 + 0.16 * Math.cos(a * 6)); p.setXYZ(i, x, Math.cos(a) * rr, Math.sin(a) * rr); }
    barBase.set(p.array as Float32Array); barGeo.computeVertexNormals(); }
  const barM = steel("#e2e2e4", 0.22); barM.userData.gk = 0.25; const bar = sh(new THREE.Mesh(barGeo, barM)); g.add(bar);
  let lastTw = -999;
  const setTwist = (tw: number) => { tw = Math.round(tw * 60) / 60; if (tw === lastTw) return; lastTw = tw; const p = barGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = barBase[i * 3], y = barBase[i * 3 + 1], z = barBase[i * 3 + 2], a = tw * (x + 0.78) / 1.56, c = Math.cos(a), s = Math.sin(a); p.setXYZ(i, x, y * c - z * s, y * s + z * c); }
    p.needsUpdate = true; barGeo.computeVertexNormals(); };

  // ---- ratchet wheel (on the spool, left end) + the inertia sensor (cup, steel ball, lever/pawl)
  const ratM = steel("#dcdcdc", 0.24);
  const ratGeo = ext(gearShape(R.ratR, R.ratR - 0.07, 18, true, 0.08), 0.05, 0.005); ratGeo.rotateY(Math.PI / 2);
  const ratchet = sh(new THREE.Mesh(ratGeo, ratM)); ratchet.position.x = R.ratX; spool.add(ratchet);
  const hubM = steel("#b8b9bb", 0.3); const hub = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 6), hubM)); hub.rotation.z = Math.PI / 2; hub.position.x = R.ratX - 0.05; spool.add(hub);
  const sensor = new THREE.Group(); sensor.position.set(R.ratX, R.cupY, R.cupZ); g.add(sensor);
  const cupM = new THREE.MeshStandardMaterial({ color: "#2a2a2c", roughness: 0.45, envMap: env, envMapIntensity: 0.8, emissive: "#ffae3a", emissiveIntensity: 0 });
  { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 0.42; pts.push(new THREE.Vector2(Math.sin(a) * 0.16 + 0.004, 0.16 - Math.cos(a) * 0.16)); } pts.push(new THREE.Vector2(0.15, 0.07), new THREE.Vector2(0.17, 0.07), new THREE.Vector2(0.17, -0.06), new THREE.Vector2(0.001, -0.06));
    const cup = sh(new THREE.Mesh(new THREE.LatheGeometry(pts, 40), cupM)); cup.position.y = -0.0; sensor.add(cup);
    const blk = sh(new THREE.Mesh(ext(rrect(0.46, 0.14, 0.03), 0.3, 0.01), plastic)); blk.position.set(0, -0.12, -0.05); blk.rotation.y = Math.PI / 2; sensor.add(blk); }
  const ballM = new THREE.MeshStandardMaterial({ color: "#f0f0f2", metalness: 1, roughness: 0.06, envMap: env, envMapIntensity: 1.6, emissive: "#ffae3a", emissiveIntensity: 0 });
  const ball = sh(new THREE.Mesh(new THREE.SphereGeometry(R.ball, 40, 28), ballM)); sensor.add(ball);
  const ballAt = (k: number) => { const a = k * 0.62, rr = 0.16 - R.ball; return V(0, 0.16 - Math.cos(a) * rr + 0.0, Math.sin(a) * rr); };   // rolls forward (+z) up the cup wall
  // lever: pivots at the back (-z), a cap rests on the ball, a hooked tip at the front rises into the teeth
  const lever = new THREE.Group(); lever.position.set(0, 0.2, -0.26); sensor.add(lever);
  const levM = steel("#d0d0d2", 0.26);
  { const s = new THREE.Shape(); s.moveTo(-0.03, -0.02); s.lineTo(0.3, -0.02); s.quadraticCurveTo(0.34, -0.02, 0.35, 0.02); s.lineTo(0.37, 0.15); s.lineTo(0.33, 0.17); s.lineTo(0.29, 0.03); s.lineTo(-0.03, 0.03); s.quadraticCurveTo(-0.06, 0.005, -0.03, -0.02);
    const geo = ext(s, 0.035, 0.005); geo.rotateY(-Math.PI / 2); const arm = sh(new THREE.Mesh(geo, levM)); lever.add(arm);
    const pin = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 16), steel("#a8a8aa", 0.3))); pin.rotation.z = Math.PI / 2; lever.add(pin);
    const capG = new THREE.SphereGeometry(0.06, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); capG.rotateX(Math.PI); const cap = sh(new THREE.Mesh(capG, levM)); cap.position.set(0, 0.0, 0.26); lever.add(cap); }

  // ---- pretensioner (right end): pinion gear on the spool, half-cut curved tube with steel balls, gas canister
  const pre = new THREE.Group(); pre.position.x = R.preX; g.add(pre);
  const gearM = steel("#d4d4d6", 0.26);
  const gearGeo = ext(gearShape(R.gearR, R.gearR - 0.04, 12, false, 0.05), 0.07, 0.004); gearGeo.rotateY(Math.PI / 2);
  const gear = sh(new THREE.Mesh(gearGeo, gearM)); spool.add(gear); gear.position.x = R.preX;
  // tube path: from the canister (lower front) up and around the gear
  const A0 = -0.55 * Math.PI, A1 = 1.25 * Math.PI;
  const pathPt = (s: number) => { // s 0..1 along the whole path (lead-in straight + arc)
    const lead = 0.22, P0 = V(0, -R.tubeR - 0.3, 0.42), P1 = V(0, Math.sin(A0) * R.tubeR, Math.cos(A0) * R.tubeR);
    if (s < lead) return P0.clone().lerp(P1, s / lead);
    const a = A0 + ((s - lead) / (1 - lead)) * (A1 - A0); return V(0, Math.sin(a) * R.tubeR, Math.cos(a) * R.tubeR);
  };
  const tubeM = steel("#e6e2d6", 0.24, B); tubeM.side = THREE.DoubleSide; tubeM.envMapIntensity = 1.6;
  { const N = 140, M = 18, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) { const s = i / N, p = pathPt(s), d = pathPt(Math.min(1, s + 0.004)).sub(pathPt(Math.max(0, s - 0.004))).normalize(), ax = V(1, 0, 0), nrm = d.clone().cross(ax).normalize();
      for (let j = 0; j <= M; j++) { const th = Math.PI + (j / M) * Math.PI, q = p.clone().addScaledVector(nrm, Math.cos(th) * R.tubeW).addScaledVector(ax, Math.sin(th) * R.tubeW); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    pre.add(sh(new THREE.Mesh(geo, tubeM))); }
  const ballsM = new THREE.MeshStandardMaterial({ color: "#ececee", metalness: 1, roughness: 0.08, envMap: env, envMapIntensity: 1.5, emissive: "#ffae3a", emissiveIntensity: 0 });
  const NB = 14, BS = (R.tubeW * 1.8) / 1;   // ball spacing (arc length) ~ diameter
  const balls = Array.from({ length: NB }, () => { const m = sh(new THREE.Mesh(new THREE.SphereGeometry(R.tubeW * 0.9, 24, 16), ballsM)); pre.add(m); return m; });
  // path length table for arc-length placement
  const LUT: number[] = [0]; { let prev = pathPt(0); for (let i = 1; i <= 400; i++) { const p = pathPt(i / 400); LUT.push(LUT[i - 1] + p.distanceTo(prev)); prev = p; } }
  const atLen = (l: number) => { const L = LUT[400]; l = Math.max(0, Math.min(L, l)); let i = 1; while (i < 400 && LUT[i] < l) i++; const k = (l - LUT[i - 1]) / (LUT[i] - LUT[i - 1] || 1); return pathPt((i - 1 + k) / 400); };
  const setBalls = (travel: number) => balls.forEach((b, i) => { b.position.copy(atLen(0.06 + (NB - 1 - i) * BS + travel)); b.visible = 0.06 + (NB - 1 - i) * BS + travel < LUT[400] - 0.02; });
  // canister: the gas generator (crimped steel can + connector with two wires), at the start of the tube
  const can = new THREE.Group(); const P0 = pathPt(0), Pd = pathPt(0.02).sub(P0).normalize(); can.position.copy(P0).addScaledVector(Pd, -0.17); can.quaternion.setFromUnitVectors(V(0, 1, 0), Pd); pre.add(can);
  const canM = steel("#bdbab0", 0.3, Bz);
  { can.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.3, 40), canM)));
    const crimp = sh(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 10, 40), canM)); crimp.rotation.x = Math.PI / 2; crimp.position.y = 0.13; can.add(crimp);
    const conn = sh(new THREE.Mesh(ext(rrect(0.14, 0.1, 0.02), 0.1, 0.008), new THREE.MeshStandardMaterial({ color: "#e0c040", roughness: 0.5 }))); conn.position.y = -0.2; conn.rotation.x = Math.PI / 2; can.add(conn);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 0.03, -0.24, 0), V(s * 0.05, -0.4, 0.06), V(s * 0.12, -0.55, 0.0)]), 16, 0.012, 8), new THREE.MeshStandardMaterial({ color: s < 0 ? "#c02a20" : "#2a2a2a", roughness: 0.5 })); can.add(w); } }
  const canParts = [canM];

  // ---- effects: sparkles (gold), ignition core, sparks, gas jet, smoke curl
  const star = X.starTex(), glow = X.glowTex("rgba(255,250,230,1)", "rgba(255,170,60,0.6)"), smokeT = X.puffTex("120,112,104", 3), gasT = X.glowTex("rgba(255,236,190,0.9)", "rgba(255,140,40,0.5)");
  const sparkles = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; g.add(s); return s; });
  const coreG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); coreG.visible = false; pre.add(coreG);
  const sparks = Array.from({ length: 110 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), new THREE.MeshBasicMaterial({ color: "#ffd890", toneMapped: false, transparent: true })); m.visible = false; pre.add(m); return m; });
  const jets = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gasT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; pre.add(s); return s; });
  const smokes = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, rotation: i })); s.visible = false; pre.add(s); return s; });
  const boom = new THREE.PointLight("#ffa040", 0, 6, 1.2); pre.add(boom);
  const shimmer = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: X.puffTex("255,236,210", 20 + i), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; pre.add(s); return s; });
  const core2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); core2.visible = false; pre.add(core2);
  const spoolSpark = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), new THREE.MeshBasicMaterial({ color: "#ffd070", toneMapped: false, transparent: true })); m.visible = false; g.add(m); return m; });

  const parts = {
    ball: part(ball, [ballM]), lever: part(lever, [levM]), ratchet: part(ratchet, [ratM, hubM]), spool: part(spool, [coreM, flM, rollM, beltM, ...rollEnds.map((e) => e.material as THREE.MeshStandardMaterial)]),
    bar: part(bar, [barM]), pre: part(pre, [ballsM, gearM, ...canParts]), belt: part(belt, [beltM]),
  };
  /** cut the spool open lengthwise (front half removed) so the torsion bar shows; k = 0 closed, 1 cut */
  const cutPlane = new THREE.Plane(V(0, 0, -1), 0.0);
  const setCut = (on: boolean) => { for (const m of [rollM, coreM, ...rollEnds.map((e) => e.material as THREE.MeshStandardMaterial)]) { m.clippingPlanes = on ? [cutPlane] : null; m.side = THREE.DoubleSide; m.needsUpdate = true; }
    flanges.forEach((f) => ((f.material as THREE.Material).clippingPlanes = on ? [cutPlane] : null)); };
  // ---- slack: the belt as a flexible ribbon (width along x) that can sag in loops off the spool and whip back taut
  const slackM = beltM.clone(); slackM.map = beltMap.clone(); slackM.map.needsUpdate = true; slackM.emissive.set("#ffb040");
  const SN = 72, slackGeo = new THREE.BufferGeometry(); slackGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(SN * 2 * 3), 3));
  { const uv: number[] = [], idx: number[] = []; for (let i = 0; i < SN; i++) { uv.push(0, i / (SN - 1) * 4, 1, i / (SN - 1) * 4); if (i < SN - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } slackGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); slackGeo.setIndex(idx); }
  const slackBelt = sh(new THREE.Mesh(slackGeo, slackM)); slackBelt.frustumCulled = false; slackBelt.visible = false; g.add(slackBelt);
  const setSlack = (k: number) => {   // k 0 = taut straight up (like the plain belt), 1 = two loose loops sagging toward us
    const z0 = -R.roll, P = [[0, z0], [0.35, z0 + 0.15 * k], [0.62, z0 + 0.62 * k], [0.95, z0 + 0.78 * k], [1.2, z0 + 0.42 * k], [1.42, z0 + 0.1 * k], [1.7, z0 + 0.5 * k], [2.05, z0 + 0.28 * k], [2.4, z0], [3.0, z0]].map(([y, z]) => new THREE.Vector3(0, y - (k * 0.18 * Math.sin(Math.min(1, y / 2.4) * Math.PI)), z));
    const c = new THREE.CatmullRomCurve3(P, false, "centripetal"), pa = slackGeo.attributes.position as THREE.BufferAttribute, w = (R.spoolL - 0.1) / 2;
    for (let i = 0; i < SN; i++) { const q = c.getPointAt(i / (SN - 1)); pa.setXYZ(i * 2, -w, q.y, q.z); pa.setXYZ(i * 2 + 1, w, q.y, q.z); }
    pa.needsUpdate = true; slackGeo.computeVertexNormals();
  };
  // ---- stopwatch (glowing, over the mechanism): "0.015 s"
  const swC = document.createElement("canvas"); swC.width = 512; swC.height = 512; const swT = new THREE.CanvasTexture(swC); swT.colorSpace = THREE.SRGBColorSpace;
  const stopwatch = new THREE.Sprite(new THREE.SpriteMaterial({ map: swT, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); stopwatch.renderOrder = 20; stopwatch.visible = false; g.add(stopwatch);
  let swLast = "";
  const setStopwatch = (v: number, sweep: number) => { const txt = v.toFixed(3) + " s"; if (txt + sweep.toFixed(2) === swLast) return; swLast = txt + sweep.toFixed(2); const x = swC.getContext("2d")!; x.clearRect(0, 0, 512, 512);
    const gl = x.createRadialGradient(256, 280, 120, 256, 280, 250); gl.addColorStop(0, "rgba(255,190,90,0.55)"); gl.addColorStop(1, "rgba(255,170,60,0)"); x.fillStyle = gl; x.fillRect(0, 0, 512, 512);
    x.fillStyle = "#2b2c30"; x.fillRect(226, 40, 60, 40); x.beginPath(); x.arc(256, 36, 22, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(256, 280, 190, 0, Math.PI * 2); x.fillStyle = "#1c1d21"; x.fill(); x.lineWidth = 18; x.strokeStyle = "#e8c070"; x.stroke();
    x.beginPath(); x.arc(256, 280, 160, 0, Math.PI * 2); x.fillStyle = "#fbf6ea"; x.fill();
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; x.strokeStyle = i % 5 ? "#9a948a" : "#3a3630"; x.lineWidth = i % 5 ? 3 : 6; x.beginPath(); x.moveTo(256 + Math.sin(a) * 148, 280 - Math.cos(a) * 148); x.lineTo(256 + Math.sin(a) * (i % 5 ? 136 : 124), 280 - Math.cos(a) * (i % 5 ? 136 : 124)); x.stroke(); }
    const a = sweep * Math.PI * 2; x.strokeStyle = "#e0402a"; x.lineWidth = 7; x.beginPath(); x.moveTo(256, 280); x.lineTo(256 + Math.sin(a) * 130, 280 - Math.cos(a) * 130); x.stroke(); x.beginPath(); x.arc(256, 280, 12, 0, Math.PI * 2); x.fillStyle = "#e0402a"; x.fill();
    x.fillStyle = "#1c1d21"; x.fillRect(110, 316, 292, 74); x.font = "bold 50px monospace"; x.textAlign = "center"; x.fillStyle = "#ffcf6a"; x.fillText(txt, 256, 372);
    swT.needsUpdate = true; };
  return { g, spool, roll, rollMap, beltMap, belt, slackBelt, slackM, setSlack, stopwatch, setStopwatch, bar, setTwist, ratchet, sensor, ball, ballAt, lever, pre, gear, balls, setBalls, can, LUT, atLen, sparkles, core: coreG, core2, shimmer, canM, sparks, jets, smokes, boom, spoolSpark, parts, setCut, cutPlane, housing, frame };
};
export type Retractor = ReturnType<typeof makeRetractor>;
