// THE FILM "Lo scontrino – Ep. 1: Tua madre" (66.25 s, 1440 x 2560, voice = audio/voice/voice.wav).
// Each shot is its own little world (set + lights + cast + camera path). Shots overlap by ~0.3-0.5 s and are blended
// with a soft dissolve (incoming shot rendered to a texture, mixed over the outgoing one), then one bloom pass.
// The receipt lives on the night hall floor: lines print as the narrator reads them; the camera flies into each memory.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, TextureEffect, BlendFunction } from "postprocessing";
import { AliveActor, quant } from "../cast/alive";
import { LabLight, LAB_TICK, SU } from "../cast/labchar";
import { NOINK } from "../cast/ink";
import { softDot } from "../cast/labpaint";
import type { FrontOpts, Rig, ArmSpec, Outfit, Expr } from "../cast/toon";
import { dress, BOY_LOOK, SECOND_LOOK } from "../cast/cast_defs";
import { castLook } from "../cast/uniforms";
import { loadModels, buildHall, buildKitchen, Models, KX, V, std, rbox, put } from "../sets";
import { buildBedroom, buildStage, BX, SX } from "./sets2";
import { makeReceipt, lineById, LAYOUT, Receipt } from "./receiptLong";
import * as X from "./extras";

type V3 = THREE.Vector3;
type P2 = [number, number];
export const FPS = 30, DURATION_S = 66.25, FRAMES = Math.round(DURATION_S * FPS);   // 1988
const CAST = 1.25;

// ---------------- cast ----------------
/** MAMMA (young) = FEMALE: cream top, terracotta cardigan, jeans (approved look test) */
const MAMMA: Outfit = dress(castLook("female", "adult"), { jacket: "#f1e8d6", hoodie: "#b8603f", jeans: "#4a628a", trousers: undefined, pants: "#4a628a", boots: "#7a4a30", plain: true });
/** MAMMA older (grey hair): cream top under a sage cardigan, grey trousers */
const MAMMA_OLD: Outfit = dress(castLook("female", "older"), { jacket: "#efe6d6", hoodie: "#8fa58a", trousers: undefined, pants: "#5a5a6a", boots: "#6a4a3a", plain: true });
/** YOU as a boy = BOY: yellow tee, jeans */
const KID: Outfit = dress(BOY_LOOK, { jacket: "#f0c44c", jeans: "#3e5f8f", trousers: undefined, pants: "#3e5f8f", boots: "#e8e2d4", plain: true });
/** YOU at 15 = MAIN teen: dark hoodie over a light tee */
const TEEN: Outfit = dress(castLook("main", "teen"), { jacket: "#e8e2d4", hoodie: "#3a4250", jeans: "#2e3f60", trousers: undefined, pants: "#2e3f60", boots: "#f0ece4", plain: true });
/** YOU today = MAIN in pyjamas (light blue top, darker blue bottoms, brown slippers) */
const ADULT: Outfit = dress(castLook("main", "adult"), { jacket: "#9db6d6", trousers: "#5a6f94", pants: "#5a6f94", boots: "#7a5a48", plain: true });
/** PAPÀ = SECOND: pale blue shirt, grey trousers */
const PAPA: Outfit = dress(SECOND_LOOK, { jacket: "#c9d6e2", trousers: "#4a4a52", pants: "#4a4a52", boots: "#4a3020", plain: true });
/** a parent in the audience */
export const PARENT: Outfit = dress(castLook("second", "adult", "blonde"), { jacket: "#7a9a6a", trousers: "#3a3c44", pants: "#3a3c44", boots: "#3a2a20", plain: true });

// ---------------- small maths ----------------
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, t: number) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const on = (t: number, a: number, b: number) => t >= a && t < b;
const dirTo = (from: V3, to: V3) => new THREE.Vector3(to.x - from.x, 0, to.z - from.z).normalize();
const turn = (a: V3, b: V3, k: number) => { const A = Math.atan2(a.x, a.z); let B = Math.atan2(b.x, b.z); while (B - A > Math.PI) B -= 2 * Math.PI; while (B - A < -Math.PI) B += 2 * Math.PI; const c = A + (B - A) * k; return V(Math.sin(c), 0, Math.cos(c)); };

/** camera path: keys at times, cubic Hermite with Catmull-Rom tangents in TIME (smooth speed through the keys) */
type CK = { t: number; p: V3; l: V3; f: number };
const ck = (t: number, p: V3, l: V3, f = 50): CK => ({ t, p, l, f });
const camAt = (K: CK[], t: number) => {
  if (t <= K[0].t) return K[0]; if (t >= K[K.length - 1].t) return K[K.length - 1];
  let i = 0; while (t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], dt = b.t - a.t, s = (t - a.t) / dt;
  const tan = (j: number, get: (k: CK) => V3) => {
    const n = K.length;
    const still = (x: number, y: number) => get(K[x]).distanceTo(get(K[y])) < 0.1;
    if ((j > 0 && still(j - 1, j)) || (j < n - 1 && still(j, j + 1))) return new THREE.Vector3();
    if (j === 0) return get(K[1]).clone().sub(get(K[0])).divideScalar(K[1].t - K[0].t).multiplyScalar(0.5);
    if (j === n - 1) return get(K[n - 1]).clone().sub(get(K[n - 2])).divideScalar(K[n - 1].t - K[n - 2].t).multiplyScalar(0.5);
    return get(K[j + 1]).clone().sub(get(K[j - 1])).divideScalar(K[j + 1].t - K[j - 1].t);
  };
  const s2 = s * s, s3 = s2 * s, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const H = (get: (k: CK) => V3) => get(a).clone().multiplyScalar(h00).addScaledVector(tan(i, get), h10 * dt).addScaledVector(get(b), h01).addScaledVector(tan(i + 1, get), h11 * dt);
  return { t, p: H((k) => k.p), l: H((k) => k.l), f: lerp(a.f, b.f, s2 * (3 - 2 * s)) };
};

/** walking along a polyline between t0 and t1 (eased start / stop), with the stride phase from the distance walked */
const walk = (t: number, t0: number, t1: number, pts: P2[], stride = 1.25) => {
  const seg: number[] = [0]; for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = seg[seg.length - 1];
  const at = (d: number) => { for (let i = 1; i < pts.length; i++) if (d <= seg[i] || i === pts.length - 1) { const k = clamp01((d - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1])); return V(lerp(pts[i - 1][0], pts[i][0], k), 0, lerp(pts[i - 1][1], pts[i][1], k)); } return V(pts[0][0], 0, pts[0][1]); };
  const dAt = (tt: number) => { const k = clamp01((tt - t0) / (t1 - t0)); return L * (k < 0.15 ? (k * k) / 0.3 : k > 0.85 ? 1 - ((1 - k) * (1 - k)) / 0.3 : (k - 0.075) / 0.85); };
  const d = dAt(t), pos = at(d), vel = at(dAt(t + 0.03)).sub(at(dAt(t - 0.03))).divideScalar(0.06);
  return { pos, vel, phase: quant((d / stride) % 1, 1 / 12), moving: vel.length() > 0.15, dir: vel.lengthSq() > 1e-6 ? vel.clone().normalize() : dirTo(at(Math.max(0, d - 0.05)), at(Math.min(L, d + 0.05))) };
};

// ---------------- rigs drawn on the card ----------------
/** tree branches: both arms up and out, swaying with k (-1..1) */
const branches = (k: number) => (g: Rig): ArmSpec => ({
  l: [[g.shL[0] - 0.3 * g.HH, g.shL[1] - 0.12 * g.HH], [g.shL[0] - 0.55 * g.HH, g.shL[1] - (0.62 + 0.08 * k) * g.HH]],
  r: [[g.shR[0] + 0.3 * g.HH, g.shR[1] - 0.12 * g.HH], [g.shR[0] + 0.55 * g.HH, g.shR[1] - (0.62 - 0.08 * k) * g.HH]], lf: false, rf: false,
});
const merge = (...rs: ((g: Rig) => ArmSpec)[]) => (g: Rig): ArmSpec => Object.assign({}, ...rs.map((r) => r(g)));

// ---------------- props drawn as textures ----------------
const canvasTex = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return { c, g: c.getContext("2d")!, t }; };
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** a phone lying flat (screen up, its top toward -z); screen drawn by `draw(g, w, h)` */
const makePhone = () => {
  const grp = new THREE.Group(), W = 0.075, Hh = 0.155;
  grp.add(rbox(W, 0.009, Hh, std("#26262c", { roughness: 0.4 }), 0.008));
  const sc = canvasTex(480, 1000);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.007, Hh - 0.012), new THREE.MeshBasicMaterial({ map: sc.t, toneMapped: true }));
  scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0052; grp.add(scr);
  grp.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
  return { grp, sc };
};
const FONT = "DejaVu Sans";
/** chat with "Tesoro": blue sent bubbles, grey double ticks (never read) */
const drawChat = (g: CanvasRenderingContext2D, n: number) => {
  const w = 480, h = 1000; g.fillStyle = "#ece5dc"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#3e6f8e"; g.fillRect(0, 0, w, 120); g.fillStyle = "#f2d6b8"; g.beginPath(); g.arc(60, 66, 32, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.font = `bold 38px ${FONT}`; g.textAlign = "left"; g.fillText("Tesoro", 110, 64); g.font = `24px ${FONT}`; g.fillText("ultimo accesso: ieri", 110, 98);
  const msgs: [string, string][] = [["Sei arrivato?", "22:58"], ["Tutto bene?", "23:31"], ["Sei arrivato?", "23:57"], ["Sei arrivato?", "00:24"]];
  let y = 170;
  for (let i = 0; i < Math.min(n, msgs.length); i++) {
    const [m, tm] = msgs[i]; g.font = `34px ${FONT}`; const tw = g.measureText(m).width, bw = tw + 150, x = w - 24 - bw;
    g.fillStyle = "#cfe6c4"; rr(g, x, y, bw, 76, 18); g.fill();
    g.fillStyle = "#2a2a30"; g.textAlign = "left"; g.fillText(m, x + 20, y + 49);
    g.font = `22px ${FONT}`; g.fillStyle = "#7a7a80"; g.textAlign = "right"; g.fillText(tm + "  ✓✓", x + bw - 14, y + 66);
    y += 104;
  }
  g.fillStyle = "#f8f6f2"; rr(g, 20, h - 90, w - 40, 64, 32); g.fill(); g.fillStyle = "#9a9aa0"; g.font = `28px ${FONT}`; g.textAlign = "left"; g.fillText("Messaggio", 50, h - 48);
};
/** incoming call from "Mamma" */
const drawCall = (g: CanvasRenderingContext2D, pulse: number) => {
  const w = 480, h = 1000, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2f4f6e"); gr.addColorStop(1, "#1d2c3e"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = `26px ${FONT}`; g.fillText("Chiamata in arrivo…", w / 2, 150);
  g.strokeStyle = `rgba(255,255,255,${0.45 * (1 - pulse)})`; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 330, 96 + 50 * pulse, 0, 7); g.stroke();
  g.fillStyle = "#e8b48a"; g.beginPath(); g.arc(w / 2, 330, 92, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.font = `bold 96px ${FONT}`; g.fillText("M", w / 2, 364);
  g.font = `bold 64px ${FONT}`; g.fillText("Mamma", w / 2, 540);
  for (const [x, c] of [[130, "#d8443a"], [350, "#3fae5a"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(x, 840, 52, 0, 7); g.fill(); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.lineCap = "round";
  for (const x of [130, 350]) { g.beginPath(); g.arc(x, 846, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
};

// ---------------- worlds ----------------
type Kind = "night" | "day" | "stage";
type Reach = { side: "l" | "r"; pt: V3; k?: number };
type Go = { pos: V3; vel?: V3; heading?: V3; view?: "front" | "back"; o: FrontOpts; reach?: Reach[]; lift?: number };
class Act {
  a: AliveActor; c: THREE.Mesh; L: LabLight[]; s: number; w: World;
  constructor(w: World, o: Outfit, seed: number, s: number) {
    this.w = w; this.s = s; this.L = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
    this.a = new AliveActor(w.root, o, this.L, seed); const u = this.a.mat.uniforms; u.uWrap.value = 0.45; u.uSpec.value = 0.05; u.uRim.value.set(0.14, 0.12, 0.09);
    this.c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: w.dot, color: "#000000", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    this.c.rotation.x = -Math.PI / 2; this.c.layers.set(NOINK); w.root.add(this.c);
  }
  hide() { this.a.mesh.visible = false; this.c.visible = false; }
  /** a world point -> design units on this card (as placed for this frame) */
  onCard(pos: V3, pt: V3): P2 {
    const cam = this.w.cam, m = this.a.mesh; m.scale.setScalar(this.s); this.a.placeAt(pos, cam); m.updateMatrixWorld();
    const n = V(0, 0, 1).applyQuaternion(m.quaternion), c = cam.position, dir = pt.clone().sub(c), tt = n.dot(m.position.clone().sub(c)) / n.dot(dir), hit = c.clone().addScaledVector(dir, tt);
    const loc = m.worldToLocal(hit); return [Math.round((loc.x / SU + 300) / 6) * 6, Math.round((975 - loc.y / SU) / 6) * 6];
  }
  go(t: number, st: Go) {
    this.a.mesh.visible = true; this.c.visible = true;
    const o: FrontOpts = { ...st.o }, P = st.pos.clone(); if (st.lift) P.y += st.lift;
    if (st.reach?.length) {
      const specs = st.reach.map((r) => { const pt = this.onCard(P, r.pt); return { f: X.armTo(r.side, pt[0], pt[1], r.k ?? 1.6, true), key: r.side + pt.join(",") }; });
      const base = o.rig; o.rig = merge(...(base ? [base] : []), ...specs.map((s) => s.f)); o.xk = (o.xk ?? "") + "|" + specs.map((s) => s.key).join("|");
    }
    this.a.update(this.w.cam, t, { pos: P, vel: st.vel, heading: st.heading, view: st.view, scale: this.s, key: this.w.keyPos.clone().sub(P).normalize() }, o);
    this.c.position.set(P.x, P.y + 0.012, P.z + 0.02); this.c.scale.setScalar(this.s * 1.1);
    const k = this.L[0]; k.pos.copy(this.w.keyPos); k.col.set(this.w.kind === "night" ? "#ffc888" : "#fff0dc").multiplyScalar(0.95);
    const u = this.a.mat.uniforms; u.lc.value.forEach((v: V3, i: number) => v.set(this.L[i].col.r, this.L[i].col.g, this.L[i].col.b));
    u.lp.value.forEach((v: V3, i: number) => v.copy(this.L[i].pos)); u.lr.value[0] = 30; u.uAmb.value.set(0.36, 0.33, 0.30); u.uHazeK.value = 0;
  }
  /** world position of a hand of the CURRENT drawing */
  hand(side: "l" | "r") { return this.a.hand(side, 0.04); }
}

class World {
  scene = new THREE.Scene(); root = new THREE.Group(); cam = new THREE.PerspectiveCamera(50, 1440 / 2560, 0.02, 200);
  kind: Kind; sun: THREE.DirectionalLight; sunDir: V3; keyPos = V(0, 2, 2); fixedKey?: V3; dot: THREE.Texture; bloom: number;
  constructor(kind: Kind, sunDir = V(0.15, 0.7, -0.7)) {
    this.kind = kind; this.sunDir = sunDir.clone().normalize(); this.dot = softDot();
    const night = kind === "night";
    this.scene.add(this.root); this.scene.background = new THREE.Color(night ? "#1c1714" : "#cfe0ee");
    this.root.add(new THREE.HemisphereLight(night ? "#ffe2c4" : "#fff4e6", night ? "#3a2e28" : "#b49a7c", night ? 0.55 : kind === "stage" ? 1.0 : 1.15));
    this.root.add(new THREE.AmbientLight("#fff2e2", night ? 0.12 : 0.3));
    const sun = new THREE.DirectionalLight(kind === "stage" ? "#ffe8c8" : "#fff0d8", night ? 0 : kind === "stage" ? 1.7 : 2.1); sun.castShadow = !night; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 40; this.root.add(sun); this.root.add(sun.target); this.sun = sun;
    this.cam.layers.enable(NOINK);
    this.bloom = night ? 0.85 : kind === "stage" ? 0.45 : 0.35;
  }
  act(o: Outfit, seed: number, s = CAST) { return new Act(this, o, seed, s); }
  /** place the camera and aim the sun / key light */
  shoot(c: CK) {
    const cam = this.cam; cam.fov = c.f; cam.aspect = 1440 / 2560; cam.near = 0.02; cam.far = 200; cam.position.copy(c.p); cam.up.set(0, 1, 0); cam.lookAt(c.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (this.kind !== "night") { this.sun.target.position.copy(c.l); this.sun.position.copy(c.l).addScaledVector(this.sunDir, 14); this.sun.target.updateMatrixWorld(); }
    this.keyPos.copy(this.fixedKey ?? c.l.clone().addScaledVector(this.sunDir, 3).add(V(0, 1, 0)));
  }
  dispose() {
    this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
      for (const mt of mats) { for (const v of Object.values(mt)) if (v instanceof THREE.Texture) v.dispose(); mt.dispose(); } });
  }
}

// ---------------- the receipt (printing schedule) ----------------
const PRINT: [string, number][] = [["panini", 5.22], ["giacca", 9.07], ["calzini", 12.87], ["firme", 16.32], ["cambia", 20.95], ["febbre", 22.69], ["recite", 25.84],
  ["stobene", 31.72], ["porta", 36.87], ["perdonata", 39.52], ["arrivato", 41.34], ["pagato", 48.55], ["sonno", 48.99], ["pittura", 50.49], ["vacanza", 53.56], ["totale", 57.15], ["nonpagato", 59.71]];
const y0 = (id: string) => lineById(id).y0;
const revealAt = (t: number) => {
  let r = y0("panini");
  for (let i = 0; i < PRINT.length; i++) { const [id, ti] = PRINT[i]; if (t < ti) break; const a = y0(id), b = i + 1 < PRINT.length ? y0(PRINT[i + 1][0]) : LAYOUT.lengthM; r = a + (b - a) * clamp01((t - ti) / 0.7); }
  return r;
};
const sMid = (id: string) => { const l = lineById(id); return (l.y0 + l.y1) / 2; };
/** the camera reading the receipt: on the hall side (+dir) of the line, looking back toward the door and down */
const rcam = (R: Receipt, t: number, s: number, dist: number, elevDeg: number, across = 0, side = 0, f = 44): CK => {
  const L = R.at(s, across), d = R.dir(s), e = (elevDeg * Math.PI) / 180, sv = new THREE.Vector3().crossVectors(d, V(0, 1, 0)).normalize();
  return ck(t, L.clone().addScaledVector(d, dist * Math.cos(e)).addScaledVector(sv, side).add(V(0, dist * Math.sin(e), 0)), L, f);
};

/** the bedroom at night for the fever + the sleeping vigil: Mamma's chair at the end of the bed (side-on to camera), a duvet */
const nightBedroom = (M: Models) => {
  const w = new World("night"), bed = buildBedroom(M, "night"); w.root.add(bed.root); const S = bed.spots; w.fixedKey = bed.lamp.position.clone();
  const old = bed.root.children.find((o) => Math.abs(o.position.x - S.chair.x) < 1e-3 && Math.abs(o.position.z - (S.chair.z - 0.08)) < 1e-3); if (old) old.visible = false;
  w.root.add(put(M, "furn/chair_A_wood", BX + 0.28, 0, 1.02, { s: [0.55, 0.42, 0.55], ry: -Math.PI / 2, tint: "#e0c8a8" }));
  const duvet = rbox(1.12, 0.08, 0.52, std("#a8c8de", { roughness: 0.95 }), 0.04); duvet.position.set(BX - 0.9, 0.4, 0.8); duvet.castShadow = true; w.root.add(duvet);
  return { w, S, kidPos: V(BX - 0.85, 0.33, 0.66), momPos: V(BX + 0.28, 0, 1.16), seat: Math.round(S.chairSeat / (SU * CAST)) };
};
/** the night hall with the receipt (present day): shared by S1, S6, S12, S15 */
const nightHall = (M: Models) => {
  const w = new World("night"); const hall = buildHall(M, "night"); w.root.add(hall.root);
  const porch = new THREE.PointLight("#ffc47e", 0.35, 1.2, 2); porch.position.set(0, 0.05, 0.1); w.root.add(porch);
  hall.gapPool.visible = false; w.bloom = 0.45; porch.visible = false;
  const R = makeReceipt(); w.root.add(R.group); w.fixedKey = hall.lamp.position.clone();
  const jacket = hall.root.children.find((o) => Math.abs(o.position.x + 1.2) < 1e-3 && Math.abs(o.position.y - 1.42) < 1e-3)!;
  return { w, hall, R, jacket, porch };
};
const counterTick = (t: number) => ss(64.35, 64.8, t);

// ---------------- the shots ----------------
type Shot = { id: string; t0: number; t1: number; make: (M: Models) => { w: World; frame: (t: number) => void } };

const SHOTS: Shot[] = [
  // S1 0-6.6: the receipt slides in under the glowing door; pull back to YOU (pyjamas) crouching to it; down onto MAMMA; into "Panini"
  { id: "s1_door", t0: 0, t1: 6.6, make: (M) => {
    const { w, R, hall, porch } = nightHall(M), you = w.act(ADULT, 5);
    const sH = sMid("head"), sP = sMid("panini");
    const K = [ck(0, V(0.22, 0.62, 1.45), V(0, 0.0, 0.3), 50), ck(1.5, V(0.24, 0.6, 1.2), V(0, 0.0, 0.25), 50), ck(2.8, V(0.75, 1.42, 5.0), V(0.28, 0.82, 0.75), 50),
      ck(3.5, V(0.68, 1.36, 4.6), V(0.26, 0.74, 0.7), 50), ck(3.95, V(0.25, 0.9, 1.5), V(0.04, 0.1, 0.3), 47), rcam(R, 4.5, sH, 0.5, 70), rcam(R, 5.4, sP - 0.01, 0.5, 66), rcam(R, 6.6, sP, 0.32, 70)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      R.update(lerp(0.55, 1, 1 - Math.pow(1 - clamp01(t / 2.6), 2)), revealAt(t), 2, 0);
      hall.gapPool.visible = porch.visible = t < 3.6; (hall.gapPool.material as THREE.MeshBasicMaterial).opacity = 0.28 * (1 - ss(2.6, 3.6, t)); w.bloom = t < 3.6 ? 0.85 : 0.45;
      const pos = V(0.55, 0, 1.15), crouch = ss(2.4, 2.9, t), toPaper = dirTo(pos, R.at(0.95));
      you.go(t, { pos, heading: toPaper, o: { mode: "stand", expr: t < 2.6 ? "puzzled" : "awe", crouch: crouch * 0.9, xk: "" }, reach: t > 2.95 ? [{ side: "l", pt: R.at(1.0, 0, 0.05) }] : undefined });
    } };
  } },
  // S2 6.2-9.4 KITCHEN (day): Mamma spreads the sandwiches; the kid comes for his lunch bag and goes
  { id: "s2_panini", t0: 6.2, t1: 9.4, make: (M) => {
    const w = new World("day", V(-0.2, 0.75, -0.62)), kit = buildKitchen(M, "day"); w.root.add(kit.root); const S = kit.spots, T = S.table;
    const mom = w.act(MAMMA, 3), kid = w.act(KID, 9, CAST * 0.74);
    const K = [ck(6.2, V(KX - 0.12, 1.25, 7.7), V(KX - 0.1, 0.95, 2.0), 51), ck(9.4, V(KX - 0.1, 1.2, 7.0), V(KX - 0.08, 0.93, 2.0), 50)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const spread = Math.floor(t / 0.35) % 2, board = S.board.clone().add(V(spread ? -0.07 : 0.04, 0.02, 0));
      const giving = on(t, 7.75, 8.45), kidPos = V(T.x + 0.38, 0, T.z + 0.72);
      mom.go(t, { pos: S.mom, heading: giving ? dirTo(S.mom, kidPos) : V(0.5, 0, 1), o: { mode: "stand", expr: "smile", extra: giving ? X.bagR : X.knifeL, xk: giving ? "bag" : "kn" },
        reach: giving ? [{ side: "r", pt: V(T.x - 0.1, 0.95, T.z + 0.66) }] : [{ side: "l", pt: board }] });
      if (t < 8.6) {
        const m = walk(t, 6.6, 7.6, [[KX + 1.7, 3.3], [kidPos.x, kidPos.z]], 0.95);
        const grab = t > 8.1;
        kid.go(t, { pos: m.pos, vel: m.vel, heading: dirTo(kidPos, S.mom), o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr: "smile", extra: grab ? X.bagStraps : X.straps, xk: grab ? "bbp" : "bp" },
          reach: on(t, 7.85, 8.45) ? [{ side: "l", pt: V(T.x - 0.08, 0.95, T.z + 0.66) }] : undefined });
      } else {
        const m = walk(t, 8.6, 9.25, [[kidPos.x, kidPos.z], [KX + 1.05, 2.95]], 0.95);
        kid.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading: V(-0.2, 0, 1), o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr: "smile_closed", extra: X.bagStraps, xk: "bbp", wave: m.moving ? undefined : Math.sin(t * 14) } });
      }
    } };
  } },
  // S3 9.0-12.8 HALL (day, door open): the kid at the door; Mamma holds out the red jacket; he rolls his eyes, takes it, runs
  { id: "s3_giacca", t0: 9.0, t1: 12.8, make: (M) => {
    const w = new World("day"), hall = buildHall(M, "day"); w.root.add(hall.root); hall.door.rotation.y = -1.72;
    const mom = w.act(MAMMA, 3), kid = w.act(KID, 9, CAST * 0.74);
    const K = [ck(9.0, V(-0.25, 1.25, 7.0), V(-0.2, 1.0, 1.0), 47), ck(12.8, V(-0.15, 1.2, 6.3), V(-0.12, 0.98, 0.8), 47)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const mm = walk(t, 9.2, 10.2, [[-1.05, 2.3], [-0.6, 1.25]], 1.2), handed = t > 11.15;
      mom.go(t, { pos: mm.pos, vel: mm.moving ? mm.vel : undefined, heading: V(0.6, 0, 0.8), o: { mode: mm.moving ? "stroll" : "stand", phase: mm.phase, expr: handed ? "smile_closed" : "smile",
        extra: handed ? undefined : X.jacketR(), xk: handed ? "" : "jk", wave: handed && t > 11.6 ? Math.sin(t * 12) : undefined },
        reach: !handed && t > 9.9 ? [{ side: "r", pt: V(-0.2, 0.98, 1.1) }] : undefined });
      if (t < 11.3) {
        const km = walk(t, 9.0, 9.9, [[0.5, 1.6], [0.22, 0.62]], 0.95), turnK = ss(10.15, 10.55, t);
        kid.go(t, { pos: km.pos, vel: km.moving ? km.vel : undefined, heading: turn(V(0, 0, -1), dirTo(km.pos, mm.pos), turnK), o: { mode: km.moving ? "stroll" : "stand", phase: km.phase, expr: turnK > 0.5 ? "sly" : "smile",
          extra: handed ? X.jacketIn("l") : X.straps, xk: handed ? "kj" : "bp" }, reach: on(t, 10.8, 11.3) ? [{ side: "l", pt: V(-0.3, 0.92, 1.15) }] : undefined });
      } else {
        const km = walk(t, 11.3, 12.6, [[0.22, 0.62], [0.12, -0.3]], 0.95);
        kid.go(t, { pos: km.pos, vel: km.moving ? km.vel : undefined, heading: V(0, 0, -1), o: { mode: km.moving ? "stroll" : "stand", phase: km.phase, expr: "smile", extra: X.jacketIn("l"), xk: "kj" } });
      }
    } };
  } },
  // S4 12.6-16.4 BEDROOM (day): Mamma fishes an odd sock from under the bed, looks at it, tosses it into the basket
  { id: "s4_calzini", t0: 12.6, t1: 16.4, make: (M) => {
    const w = new World("day", V(0.35, 0.7, -0.62)), bed = buildBedroom(M, "day"); w.root.add(bed.root); const S = bed.spots;
    const mom = w.act(MAMMA, 3), fly = bed.underSock.clone(); w.root.add(fly);
    const K = [ck(12.6, V(BX - 0.1, 1.22, 6.4), V(BX - 0.15, 0.82, 1.0), 48), ck(16.4, V(BX - 0.15, 1.12, 5.8), V(BX - 0.2, 0.8, 1.0), 48)];
    const spot = V(BX - 0.3, 0, 1.55);
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const m = walk(t, 12.6, 13.4, [[BX + 0.6, 2.7], [spot.x, spot.z]], 1.2), got = t > 14.05;
      bed.underSock.visible = !got; fly.visible = false;
      const crouch = ss(13.4, 13.8, t) * (1 - ss(14.2, 14.6, t));
      let reach: Reach[] | undefined, extra = got ? X.sockIn("l") : undefined, xk = got ? "sk" : "", expr: Expr = "smile", heading = V(-0.4, 0, 0.9), hands: FrontOpts["hands"];
      if (on(t, 13.5, 14.2)) reach = [{ side: "l", pt: S.under.clone().add(V(0, 0.05, 0)) }];
      if (on(t, 14.3, 15.2)) { reach = [{ side: "l", pt: spot.clone().add(V(-0.6, 1.3, 0.1)) }]; expr = "sly"; }
      if (on(t, 15.2, 15.55)) { heading = dirTo(spot, S.basket); reach = [{ side: "l", pt: spot.clone().add(V(0.5, 1.4, 0.1)) }]; }
      if (t >= 15.55) { extra = undefined; xk = ""; expr = "smile_closed"; heading = V(0.3, 0, 1); if (t > 15.9) hands = "hips"; }
      mom.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading, o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr, crouch, extra, xk, hands }, reach: hands ? undefined : reach });
      if (on(t, 15.5, 16.0)) { const k = clamp01((t - 15.5) / 0.45), a = spot.clone().add(V(0.35, 1.45, 0.1)), b = S.basket.clone().add(V(0, 0.3, 0));
        fly.visible = true; fly.position.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + 0.5 * Math.sin(Math.PI * k), lerp(a.z, b.z, k)); fly.rotation.set(k * 6, k * 3, 0); }
    } };
  } },
  // S5 16.2-20.8 KITCHEN (evening): the kid hands over the diary; Mamma spots the fake signature, glances at Papà, covers for him
  { id: "s5_firme", t0: 16.2, t1: 20.8, make: (M) => {
    const w = new World("night"), kit = buildKitchen(M, "eve"); w.root.add(kit.root); const S = kit.spots, T = S.table; w.fixedKey = kit.pendant.position.clone();
    const mom = w.act(MAMMA, 3), kid = w.act(KID, 9, CAST * 0.74), papa = w.act(PAPA, 11);
    const K = [ck(16.2, V(KX + 0.02, 1.25, 7.9), V(KX + 0.02, 0.95, 2.2), 50), ck(20.8, V(KX + 0.0, 1.2, 7.3), V(KX + 0.0, 0.93, 2.2), 50)];
    const kidSpot = V(KX - 0.02, 0, 2.78), papaPos = V(T.x + 0.7, 0, T.z + 0.32);
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const hasDiary = on(t, 17.45, 20.2), closed = t > 19.75;
      let mh = dirTo(S.mom, kidSpot), mexpr: Expr = "smile";
      if (on(t, 17.45, 18.55)) { mh = V(0.2, 0, 1); mexpr = "firm"; }
      if (on(t, 18.55, 19.25)) { mh = dirTo(S.mom, kidSpot); mexpr = "sly"; }
      if (on(t, 19.25, 19.75)) { mh = V(1, 0, 0.6); mexpr = "sly"; }
      if (t >= 19.75) { mh = dirTo(S.mom, kidSpot); mexpr = "smile_closed"; }
      mom.go(t, { pos: S.mom, heading: mh, o: { mode: "stand", expr: mexpr, rig: hasDiary ? X.holdRig(0.5, 0.7) : undefined, extra: hasDiary ? (closed ? X.diaryClosed : X.diary) : undefined, xk: hasDiary ? (closed ? "dc" : "do") : "" },
        reach: t >= 20.2 ? undefined : undefined });
      const km = walk(t, 16.2, 17.0, [[KX + 1.1, 3.5], [kidSpot.x, kidSpot.z]], 0.95), kidHas = t < 17.45 || t > 20.2;
      kid.go(t, { pos: km.pos, vel: km.moving ? km.vel : undefined, heading: V(-1, 0, 0.8), o: { mode: km.moving ? "stroll" : "stand", phase: km.phase, expr: t < 17.45 ? "smile" : t < 20.2 ? "worried" : "smile_closed",
        tilt: on(t, 17.6, 19.7) ? Math.round(Math.sin(t * 7) * 3) : 0, rig: kidHas ? X.holdRig(0.5, 0.7) : undefined, extra: kidHas ? X.diaryClosed : X.straps, xk: kidHas ? "dc" : "bp" } });
      const hide = on(t, 19.25, 19.9);
      papa.go(t, { pos: papaPos, heading: V(-1, 0, 0.15), o: { mode: "sit", seat: Math.round(0.5 / (SU * CAST)), expr: hide ? "whistle" : "neutral", rig: X.holdRig(hide ? 0.25 : 0.5, 0.75), extra: X.newspaper, xk: "np" + (hide ? 1 : 0) } });
    } };
  } },
  // S6 20.6-22.9 back on the receipt: the first part is printed; the paper changes
  { id: "s6_cambia", t0: 20.6, t1: 22.9, make: (M) => {
    const { w, R } = nightHall(M);
    const K = [rcam(R, 20.6, sMid("firme"), 0.5, 60, 0, 0.04), rcam(R, 22.9, sMid("febbre") + 0.02, 0.46, 64, 0, -0.03)];
    return { w, frame: (t) => { w.shoot(camAt(K, t)); R.update(1, revealAt(t), 2, 0); } };
  } },
  // S7 22.6-25.9 BEDROOM (night): the kid with a fever; Mamma beside him all night
  { id: "s7_febbre", t0: 22.6, t1: 25.9, make: (M) => {
    const { w, kidPos, momPos, seat } = nightBedroom(M);
    const kid = w.act(KID, 9, CAST * 0.74), mom = w.act(MAMMA, 3);
    const K = [ck(22.6, V(BX - 0.3, 1.22, 5.3), V(BX - 0.3, 0.75, 0.85), 48), ck(25.9, V(BX - 0.32, 1.15, 4.8), V(BX - 0.32, 0.72, 0.85), 48)];
    const head = kidPos.clone().add(V(0.02, 0.95, 0));
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const asleep = t > 25.0;
      kid.go(t, { pos: kidPos, heading: V(0.3, 0, 1), o: { mode: "sit", expr: asleep ? "neutral" : "worried", blink: asleep ? 1 : 0.45, headTilt: asleep ? -8 : 0, extra: t > 23.9 ? X.foreheadCloth : undefined, xk: t > 23.9 ? "fc" : "" } });
      let reach: Reach[] | undefined, extra = t < 23.9 ? X.clothL : undefined, mexpr: Expr = "worried";
      if (on(t, 23.0, 23.9)) reach = [{ side: "l", pt: head.clone().add(V(0, 0.08, 0)) }];
      if (on(t, 24.2, 25.2)) reach = [{ side: "l", pt: head.clone().add(V(Math.floor(t / 0.3) % 2 ? 0.05 : -0.02, 0.0, 0)) }];
      if (t > 25.2) { mexpr = "smile_closed"; reach = [{ side: "l", pt: V(BX - 0.45, 0.48, 1.0) }]; }
      mom.go(t, { pos: momPos, heading: V(-1, 0, 0.3), o: { mode: "sit", seat, expr: mexpr, extra, xk: extra ? "cl" : "" }, reach });
    } };
  } },
  // S8a 25.6-28.6 SCHOOL PLAY: you are the tree
  { id: "s8_albero", t0: 25.6, t1: 28.6, make: (M) => {
    const w = new World("stage", V(0.15, 0.75, 0.65)), st = buildStage(M); w.root.add(st.root);
    const spot = new THREE.SpotLight("#ffe2b0", 6, 9, 0.5, 0.6, 1.2); spot.position.set(SX + 0.3, 3.6, 3.2); spot.target.position.copy(st.spots.stage); w.root.add(spot, spot.target);
    const kid = w.act(KID, 9, CAST * 0.74);
    const K = [ck(25.6, V(SX + 0.85, 1.38, 3.25), V(SX + 0.3, 1.32, 0.9), 54), ck(28.6, V(SX + 0.55, 1.32, 2.85), V(SX + 0.3, 1.3, 0.9), 54)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const sway = Math.round(Math.sin(t * 4.2) * 2) / 2;
      kid.go(t, { pos: st.spots.stage.clone().setY(0), lift: st.spots.stageY, heading: V(0, 0, 1), o: { mode: "stand", expr: t < 26.9 ? "focus" : "smile_closed", tilt: sway * 3, rig: branches(sway), extra: X.treeCostume, xk: "tree" + sway } });
    } };
  } },
  // S8b 28.3-31.6 the front row: Mamma jumps up and claps the hardest
  { id: "s8_applausi", t0: 28.3, t1: 31.6, make: (M) => {
    const w = new World("stage", V(-0.15, 0.75, -0.65)), st = buildStage(M); w.root.add(st.root);
    const hallWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.2), std("#e8dcc0", { roughness: 0.95 })); hallWall.position.set(SX, 2.1, 8.9); hallWall.rotation.y = Math.PI; w.root.add(hallWall);
    for (const x of [-2.4, 2.4]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), std("#bcd8ec", { emissive: new THREE.Color("#bcd8ec"), emissiveIntensity: 0.4 })); win.position.set(SX + x, 2.0, 8.88); win.rotation.y = Math.PI; w.root.add(win); }
    const mom = w.act(MAMMA, 3);
    const K = [ck(28.3, V(SX - 0.5, 1.5, 0.45), V(SX - 0.5, 1.02, 3.4), 54), ck(31.6, V(SX - 0.5, 1.45, 0.8), V(SX - 0.5, 1.02, 3.4), 54)];
    const seat = st.spots.row[2], momPos = V(seat.x, 0, seat.z - 0.16), seatU = Math.round(0.36 / (SU * CAST));
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const up = ss(28.65, 29.0, t), clapping = t > 28.95, gap = Math.floor(t / 0.13) % 2 ? 0 : 0.5;
      mom.go(t, { pos: momPos, heading: V(0, 0, -1), view: "front", o: up < 0.5 ? { mode: "sit", seat: seatU, expr: "smile", xk: "" } : { mode: "stand", expr: "smile_closed", crouch: (1 - up) * 2, rig: clapping ? X.clapRig(gap) : undefined, xk: clapping ? "cl" + gap : "" } });
    } };
  } },
  // S9 31.4-36.8 KITCHEN (night), older Mamma on the phone: "Sto bene, tranquillo"
  { id: "s9_stobene", t0: 31.4, t1: 36.8, make: (M) => {
    const w = new World("night"), kit = buildKitchen(M, "night"); w.root.add(kit.root); const S = kit.spots, T = S.table; w.fixedKey = kit.pendant.position.clone();
    w.root.add(put(M, "furn/chair_A_wood", T.x - 0.98, 0, T.z + 0.1, { s: 0.6, ry: Math.PI / 2, tint: "#e0c8a8" }));
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 20), std("#f4f0e6", { roughness: 0.4 })); cup.position.set(T.x - 0.35, 0.72 + 0.045, T.z + 0.18); w.root.add(cup);
    const box = rbox(0.14, 0.08, 0.1, std("#8fb8d0"), 0.01); box.position.set(T.x - 0.12, 0.76, T.z + 0.05); w.root.add(box);
    const mom = w.act(MAMMA_OLD, 4, CAST * 0.98), pos = V(T.x - 0.98, 0, T.z + 0.42);
    const K = [ck(31.4, V(KX - 0.25, 1.25, 6.2), V(KX - 0.55, 0.9, 2.3), 48), ck(36.8, V(KX - 0.32, 1.18, 5.4), V(KX - 0.6, 0.88, 2.3), 48)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      let o: FrontOpts = { mode: "sit", seat: Math.round(0.5 / (SU * CAST * 0.98)), expr: "smile_closed", rig: X.earRig, extra: X.phoneEar, xk: "ph" }, reach: Reach[] | undefined;
      if (on(t, 31.4, 32.4)) o.headTilt = Math.floor(t / 0.4) % 2 ? 4 : -2;
      if (on(t, 32.4, 33.4)) { o.expr = "smile"; reach = [{ side: "l", pt: cup.position.clone().add(V(Math.floor(t / 0.25) % 2 ? 0.03 : -0.03, 0.06, 0)) }]; }
      if (on(t, 33.4, 34.5)) { o.expr = "smile_closed"; o.headTilt = Math.floor(t / 0.4) % 2 ? 4 : -2; }
      if (on(t, 34.5, 35.4)) { o.expr = "smile_closed"; o.headTilt = 5; }
      if (t >= 35.4) { o = { ...o, expr: "worried", rig: X.lookRig, extra: X.phoneHeld, xk: "phh", tilt: t > 36.1 ? -3 : 0 }; }
      mom.go(t, { pos, heading: V(1, 0, 0.35), o, reach });
    } };
  } },
  // S10 36.6-41.2 HALL (evening): at fifteen you slam the door in her face; she comes back with biscuits; forgiven
  { id: "s10_porta", t0: 36.6, t1: 41.2, make: (M) => {
    const w = new World("night"), hall = buildHall(M, "eve"); w.root.add(hall.root); w.fixedKey = hall.lamp.position.clone();
    const teen = w.act(TEEN, 7, CAST * 0.92), mom = w.act(MAMMA, 3);
    const K = [ck(36.6, V(-0.15, 1.38, 7.0), V(-1.15, 1.02, 3.45), 54), ck(41.2, V(-0.15, 1.34, 6.7), V(-1.0, 1.02, 3.6), 54)];
    const momStop = V(-0.72, 0, 4.25), knock = V(-1.78, 1.15, 3.5), toCam = V(0.35, 0, 1);
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      hall.sideDoor.rotation.y = t < 37.95 ? 1.3 : t < 39.35 ? 1.3 * (1 - ss(37.95, 38.12, t)) : 0.55 * ss(39.35, 39.7, t);
      if (t < 37.95) { const m = walk(t, 36.6, 37.95, [[-0.15, 4.7], [-1.3, 3.45], [-2.4, 3.4]], 1.15);
        teen.go(t, { pos: m.pos, vel: m.vel, o: { mode: "stroll", phase: m.phase, expr: "angry", xk: "" } }); }
      else if (t > 39.4) { const tp = V(-1.62, 0, 3.38);
        teen.go(t, { pos: tp, heading: V(0.7, 0, 1), o: { mode: "stand", expr: t < 40.3 ? "worried" : "smile_closed", xk: "" }, reach: on(t, 40.05, 40.7) ? [{ side: "r", pt: V(-0.75, 0.95, 3.95) }] : undefined }); }
      else teen.hide();
      const m = t < 39.4 ? walk(t, 36.9, 38.05, [[1.0, 5.1], [momStop.x, momStop.z]], 1.2) : walk(t, 39.4, 39.9, [[momStop.x, momStop.z], [-0.5, 3.95]], 1.2);
      let h = m.moving ? undefined : toCam, expr: Expr = "smile", reach: Reach[] | undefined, rig: FrontOpts["rig"] = X.holdRig(0.62, 0.75), extra: FrontOpts["extra"] = X.cookies, xk = "ck";
      if (t > 37.6) expr = "worried";
      if (on(t, 38.95, 39.4)) { rig = undefined; extra = X.cookies; reach = [{ side: "l", pt: knock.clone().add(V(0, Math.floor(t / 0.15) % 2 ? 0.04 : 0, 0)) }]; xk = "ck1"; }
      if (t > 39.7) { expr = "smile_closed"; h = V(-0.6, 0, 1); rig = X.holdRig(0.5, 0.75); xk = "ck2"; }
      mom.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading: h, o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr, rig, extra, xk }, reach });
    } };
  } },
  // S11 41.0-46.6 KITCHEN (night): "Sei arrivato?" x214, grey ticks; older Mamma waits by the phone
  { id: "s11_arrivato", t0: 41.0, t1: 46.6, make: (M) => {
    const w = new World("night"), kit = buildKitchen(M, "night"); w.root.add(kit.root); const S = kit.spots, T = S.table; w.fixedKey = kit.pendant.position.clone();
    w.root.add(put(M, "furn/chair_A_wood", T.x - 0.98, 0, T.z + 0.1, { s: 0.6, ry: Math.PI / 2, tint: "#e0c8a8" }));
    const ph = makePhone(), phPos = V(T.x - 0.42, 0.725, T.z + 0.34); ph.grp.position.copy(phPos); ph.grp.rotation.y = -0.12; w.root.add(ph.grp);
    const mom = w.act(MAMMA_OLD, 4, CAST * 0.98), pos = V(T.x - 0.98, 0, T.z + 0.42);
    const K = [ck(41.0, phPos.clone().add(V(0.01, 0.27, 0.11)), phPos.clone().add(V(0, 0, -0.005)), 40), ck(42.5, phPos.clone().add(V(0.01, 0.245, 0.1)), phPos.clone().add(V(0, 0, -0.005)), 40),
      ck(44.0, V(KX - 0.5, 1.25, 6.0), V(KX - 0.72, 0.88, 2.3), 48), ck(46.6, V(KX - 0.55, 1.2, 5.4), V(KX - 0.78, 0.88, 2.3), 48)];
    let drawn = -1;
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const n = t < 41.8 ? 3 : 4; if (n !== drawn) { drawChat(ph.sc.g, n); ph.sc.t.needsUpdate = true; drawn = n; }
      const holding = on(t, 44.3, 45.5); ph.grp.visible = !holding;
      let o: FrontOpts = { mode: "sit", seat: Math.round(0.5 / (SU * CAST * 0.98)), expr: "worried", xk: "" }, reach: Reach[] | undefined, heading = V(1, 0, 0.35);
      if (t < 44.3) { o.blink = Math.floor(t * 0.7) % 2 ? 0 : undefined; reach = t > 43.4 ? [{ side: "r", pt: phPos.clone() }] : undefined; }
      if (holding) o = { ...o, rig: X.lookRig, extra: X.phoneHeld, xk: "phh", headTilt: Math.floor(t / 0.35) % 2 ? 3 : 0 };
      if (on(t, 45.5, 46.0)) heading = V(-0.2, 0, 1);
      if (t >= 46.0) reach = [{ side: "l", pt: pos.clone().add(V(-0.05, 1.45, 0.08)) }];
      if (t < 42.6) mom.hide(); else mom.go(t, { pos, heading, o, reach });   // her card would cut across the phone close-up
    } };
  } },
  // S12 46.3-49.2 the receipt's right column: no euro anywhere; "PAGATO CON: sonno"
  { id: "s12_prezzi", t0: 46.3, t1: 49.2, make: (M) => {
    const { w, R } = nightHall(M);
    const K = [rcam(R, 46.3, sMid("panini") + 0.02, 0.44, 56, 0.25, 0.05), rcam(R, 47.8, sMid("porta"), 0.44, 56, 0.25, 0.05), rcam(R, 49.2, sMid("sonno"), 0.46, 60, 0, 0)];
    return { w, frame: (t) => { w.shoot(camAt(K, t)); R.update(1, revealAt(t), 2, 0); } };
  } },
  // S13 48.9-50.5 BEDROOM (night): Mamma asleep in the chair
  { id: "s13_sonno", t0: 48.9, t1: 50.5, make: (M) => {
    const { w, kidPos, momPos, seat } = nightBedroom(M);
    const kid = w.act(KID, 9, CAST * 0.74), mom = w.act(MAMMA, 3);
    const K = [ck(48.9, V(BX - 0.25, 1.18, 5.1), V(BX - 0.3, 0.72, 0.85), 48), ck(50.5, V(BX - 0.3, 1.12, 4.7), V(BX - 0.3, 0.7, 0.85), 48)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      kid.go(t, { pos: kidPos, heading: V(0.3, 0, 1), o: { mode: "sit", expr: "smile_closed", headTilt: -8, xk: "" } });
      mom.go(t, { pos: momPos, heading: V(-1, 0, 0.3), o: { mode: "sit", seat, expr: "smile_closed", headTilt: t < 49.7 ? 10 : 18, tilt: t < 49.7 ? 2 : 4, xk: "" } });
    } };
  } },
  // S14 50.3-56.6 KITCHEN (day): the unfinished painting; then the calendar, summer crossed out again
  { id: "s14_pittura", t0: 50.3, t1: 56.6, make: (M) => {
    const w = new World("day", V(-0.2, 0.75, -0.62)), kit = buildKitchen(M, "day"); w.root.add(kit.root); const S = kit.spots, E = S.easel, C = S.calendar;
    const mom = w.act(MAMMA, 3);
    // the X drawn on the calendar stroke by stroke
    const xc = canvasTex(512, 720), xm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.56), new THREE.MeshStandardMaterial({ map: xc.t, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false }));
    xm.position.set(C.x + 0.014, C.y, C.z); xm.rotation.y = Math.PI / 2; w.root.add(xm);
    const SEG: [P2, P2][] = [[[40, 340], [470, 690]], [[470, 340], [40, 690]]];
    const penAt = (k: number): [P2, V3] => { const i = k < 0.5 ? 0 : 1, kk = clamp01(k < 0.5 ? k * 2 : k * 2 - 1), [a, b] = SEG[i], p: P2 = [lerp(a[0], b[0], kk), lerp(a[1], b[1], kk)];
      return [p, V(C.x + 0.02, C.y + 0.28 - (p[1] / 720) * 0.56, C.z + 0.2 - (p[0] / 512) * 0.4)]; };
    let drawnK = -1;
    const easelSpot = V(E.x + 1.0, 0, E.z + 0.65), calSpot = V(C.x + 0.68, 0, C.z - 0.7), jar = V(E.x + 0.55, 0.5, E.z + 0.25);
    const K = [ck(50.3, V(KX - 0.95, 1.32, 5.4), V(KX - 1.62, 1.0, 1.6), 56), ck(52.6, V(KX - 1.0, 1.3, 5.2), V(KX - 1.66, 1.0, 1.7), 56),
      ck(54.0, V(KX - 0.15, 1.42, 5.0), V(KX - 1.95, 1.22, 2.75), 58), ck(56.6, V(KX - 0.25, 1.4, 4.7), V(KX - 2.0, 1.22, 2.75), 58)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const k = ss(54.25, 55.25, t), kq = Math.round(k * 24) / 24;
      if (kq !== drawnK) { const g = xc.g; g.clearRect(0, 0, 512, 720); g.strokeStyle = "#c8322a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath();
        for (let i = 0; i < 2; i++) { const kk = clamp01(kq * 2 - i); if (kk <= 0) continue; const [a, b] = SEG[i]; g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], kk), lerp(a[1], b[1], kk)); }
        g.stroke(); xc.t.needsUpdate = true; drawnK = kq; }
      if (t < 53.0) {
        const m = walk(t, 50.3, 51.2, [[KX - 0.4, 3.3], [easelSpot.x, easelSpot.z]], 1.2);
        let reach: Reach[] | undefined, extra: FrontOpts["extra"], xk = "", expr: Expr = "smile", heading = turn(dirTo(easelSpot, E), V(0.3, 0, 1), ss(51.2, 51.5, t) * (1 - ss(51.9, 52.2, t)) * 0.0 + 0.55);
        if (on(t, 51.6, 52.1)) reach = [{ side: "l", pt: jar }];
        if (on(t, 52.1, 53.0)) { extra = X.brushL; xk = "br"; expr = "smile_closed"; reach = [{ side: "l", pt: E.clone().add(V(0.2, 1.1, 0.25)) }]; }
        mom.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading, o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr, extra, xk }, reach });
      } else {
        const m = walk(t, 53.0, 54.1, [[easelSpot.x, easelSpot.z], [calSpot.x + 0.25, calSpot.z + 0.2], [calSpot.x, calSpot.z]], 1.2);
        const [, pen] = penAt(k), crossing = on(t, 54.1, 55.35);
        mom.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading: t > 55.6 ? V(0.7, 0, 1) : V(0.9, 0, 1), o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr: crossing ? "firm" : t > 55.6 ? "smile_closed" : "smile",
          extra: t > 54.0 && t < 55.5 ? X.markerR : undefined, xk: t > 54.0 && t < 55.5 ? "mk" : "" }, reach: crossing ? [{ side: "l", pt: pen }] : undefined });
      }
    } };
  } },
  // S15 56.4-66.25 back on the receipt: TOTALE 0,00 ... ARTICOLO NON PAGATO; you take the jacket; Mamma calls; 6.212 -> 6.213
  { id: "s15_giacca", t0: 56.4, t1: DURATION_S + 0.5, make: (M) => {
    const { w, R, jacket } = nightHall(M), you = w.act(ADULT, 5);
    const ph = makePhone(), phPos = V(1.02, 0.785, 0.47); ph.grp.position.copy(phPos); ph.grp.rotation.y = 0.15; w.root.add(ph.grp);
    const sT = sMid("totale"), sN = sMid("nonpagato"), sG = sMid("giacca") + 0.008;
    const K = [rcam(R, 56.4, sT - 0.03, 0.5, 62), rcam(R, 58.2, sT, 0.4, 64), rcam(R, 59.7, sN + 0.01, 0.46, 62), rcam(R, 60.6, sN + 0.03, 0.42, 64),
      ck(61.5, V(-0.1, 1.55, 5.2), V(-0.8, 1.25, 1.0), 54), ck(62.2, V(-0.15, 1.5, 4.9), V(-0.85, 1.25, 0.9), 54),
      ck(62.85, phPos.clone().add(V(-0.08, 0.31, 0.26)), phPos.clone().add(V(0, 0, -0.01)), 42), ck(63.6, phPos.clone().add(V(-0.07, 0.28, 0.23)), phPos.clone().add(V(0, 0, -0.01)), 42),
      rcam(R, 64.3, sG, 0.42, 64, 0), rcam(R, DURATION_S + 0.5, sG, 0.37, 66, 0)];
    let drawn = -1;
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      R.update(1, revealAt(t), 2, counterTick(t));
      const ring = t > 62.45 && t < 64.0, pulse = ring ? Math.round(((t - 62.45) % 0.8) / 0.8 * 8) / 8 : -1;
      if (pulse !== drawn) { if (pulse < 0) { const g = ph.sc.g; g.fillStyle = "#101014"; g.fillRect(0, 0, 480, 1000); } else drawCall(ph.sc.g, pulse); ph.sc.t.needsUpdate = true; drawn = pulse; }
      ph.grp.position.set(phPos.x + (ring ? (Math.floor(t * 30) % 2 ? 0.0015 : -0.0015) : 0), phPos.y, phPos.z);
      const took = t > 62.15; jacket.visible = !took;
      if (t < 60.5) { you.hide(); return; }
      const m = walk(t, 60.75, 61.75, [[0.95, 2.1], [-0.82, 0.95]], 1.25);
      you.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading: took ? V(0.6, 0, 1) : V(-0.3, 0, -1), o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr: took ? "smile_closed" : "smile",
        extra: took ? X.jacketIn("l", "#2f4a78", "#243a60") : undefined, xk: took ? "nj" : "" }, reach: on(t, 61.75, 62.15) ? [{ side: "l", pt: V(-1.2, 1.62, 0.12) }] : undefined });
    } };
  } },
];

// ---------------- rendering ----------------
const useModels = () => {
  const [res, setRes] = useState<Models | null>(null);
  const [h] = useState(() => delayRender("models", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { loadModels((f) => staticFile(f)).then((m) => document.fonts.ready.then(() => { setRes(m); continueRender(h); }))
    .catch((e) => { console.error("load failed", String(e)); continueRender(h); }); }, [h]);
  return res;
};
const built = new Map<string, { w: World; frame: (t: number) => void }>();
const getShot = (M: Models, s: Shot) => {
  let b = built.get(s.id);
  if (b) { built.delete(s.id); built.set(s.id, b); return b; }
  while (built.size >= 3) { const [k, old] = built.entries().next().value as [string, { w: World }]; built.delete(k); old.w.dispose(); }
  b = s.make(M); built.set(s.id, b); return b;
};
/** which shots are on screen at t, and the mix of the incoming one */
export const shotsAt = (t: number) => {
  const act = SHOTS.filter((s) => t >= s.t0 && t < s.t1);
  const A = act[0] ?? SHOTS[SHOTS.length - 1], B = act[1];
  return { A, B, k: B ? ss(B.t0, A.t1, t) : 0 };
};

const Inner: React.FC<{ M: Models }> = ({ M }) => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const { gl, size, camera } = useThree();
  const P = useMemo(() => {
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    const rp = new RenderPass(new THREE.Scene(), camera); composer.addPass(rp);
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    const tex = new TextureEffect({ texture: rt.texture, blendFunction: BlendFunction.NORMAL }); composer.addPass(new EffectPass(camera, tex));
    const bloom = new BloomEffect({ luminanceThreshold: 0.82, luminanceSmoothing: 0.25, intensity: 0.85, mipmapBlur: true, radius: 0.62 }); composer.addPass(new EffectPass(camera, bloom));
    return { composer, rp, rt, tex, bloom };
  }, [gl, camera]);
  useEffect(() => { P.composer.setSize(size.width, size.height); const v = gl.getDrawingBufferSize(new THREE.Vector2()); P.rt.setSize(v.x, v.y); }, [P, size, gl]);
  LAB_TICK.n = frame + 2;
  const { A, B, k } = shotsAt(t);
  const WA = getShot(M, A); WA.frame(t);
  const WB = B && k > 0.001 ? getShot(M, B) : null; if (WB) WB.frame(t);
  useFrame(() => {
    const v = gl.getDrawingBufferSize(new THREE.Vector2()); if (P.rt.width !== v.x || P.rt.height !== v.y) P.rt.setSize(v.x, v.y);
    if (WB) { gl.setRenderTarget(P.rt); gl.clear(); gl.render(WB.w.scene, WB.w.cam); gl.setRenderTarget(null); }
    P.rp.mainScene = WA.w.scene; P.rp.mainCamera = WA.w.cam;
    P.tex.blendMode.opacity.value = WB ? k : 0;
    P.bloom.intensity = WB ? lerp(WA.w.bloom, WB.w.bloom, k) : WA.w.bloom;
    P.composer.render();
  }, 1);
  return null;
};

export const Film: React.FC = () => {
  const M = useModels(); const { width, height } = useVideoConfig();
  if (!M) return null;
  return (
    <AbsoluteFill style={{ background: "#1c1714" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, depth: true }} camera={{ fov: 45, near: 0.02, far: 200 }}>
        <Inner M={M} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
