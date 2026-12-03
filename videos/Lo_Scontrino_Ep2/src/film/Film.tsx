// THE FILM "Lo scontrino – Ep. 2: Il tuo migliore amico" (72.53 s, 1440 x 2560, voice = audio/voice/voice.wav).
// Each shot is its own little world (set + lights + cast + camera path). Shots overlap by ~0.3-0.5 s and are blended
// with a soft dissolve (incoming shot rendered to a texture, mixed over the outgoing one), then one bloom pass.
// The receipt pours out of an old jacket's pocket and lies on your room's floor: lines print as the narrator reads them.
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
import { dress, BOY_LOOK } from "../cast/cast_defs";
import { castLook } from "../cast/uniforms";
import { loadModels, Models, V, std, rbox } from "../sets";
import { buildRoom, buildCar, AX } from "./sets3";
import { makeReceipt, lineById, Receipt, floorPath } from "./receipt2";
import * as X from "./extras";

type V3 = THREE.Vector3;
type P2 = [number, number];
export const FPS = 30, DURATION_S = 72.53, FRAMES = Math.round(DURATION_S * FPS);   // 2176
const CAST = 1.25;

// ---------------- cast ----------------
/** YOU today = MAIN: cream tee under a slate-blue hoodie, dark jeans, white sneakers */
const YOU: Outfit = dress(castLook("main", "adult"), { jacket: "#ebe4d6", hoodie: "#5a7488", jeans: "#2f4058", trousers: undefined, pants: "#2f4058", boots: "#ece8e0", plain: true });
/** HIM today = SECOND, black hair: white tee under a mustard hoodie (his colour in every age), jeans */
const FRA: Outfit = dress(castLook("second", "adult", "black"), { jacket: "#f2eee4", hoodie: "#d39a2c", jeans: "#3a4a66", trousers: undefined, pants: "#3a4a66", boots: "#7a4a30", plain: true });
const YOU_TEEN: Outfit = dress(castLook("main", "teen"), { jacket: "#ebe4d6", hoodie: "#3a4250", jeans: "#2e3f60", trousers: undefined, pants: "#2e3f60", boots: "#f0ece4", plain: true });
const FRA_TEEN: Outfit = dress(castLook("second", "teen", "black"), { jacket: "#f2eee4", hoodie: "#d39a2c", jeans: "#3a4a66", trousers: undefined, pants: "#3a4a66", boots: "#f0ece4", plain: true });
/** the two of you in third grade: you = BOY (yellow tee, like Ep. 1), him = BOY with black hair, mustard tee */
const YOU_KID: Outfit = dress(BOY_LOOK, { jacket: "#f0c44c", jeans: "#3e5f8f", trousers: undefined, pants: "#3e5f8f", boots: "#e8e2d4", plain: true });
const FRA_KID: Outfit = dress({ ...BOY_LOOK, hair: "#2a1a12" }, { jacket: "#d39a2c", jeans: "#3a4a66", trousers: undefined, pants: "#3a4a66", boots: "#e8e2d4", plain: true });
void YOU_TEEN; void FRA_TEEN; void YOU_KID; void FRA_KID;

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
// ---------------- the chat with "Fra" (his name in your phone) ----------------
type Msg = { me: boolean; text?: string; voice?: number; time: string; unplayed?: boolean };
const voiceBubble = (g: CanvasRenderingContext2D, x: number, y: number, w: number, me: boolean, secs: number, time: string, prog: number, playing: boolean, dot: boolean) => {
  g.fillStyle = me ? "#cfe6c4" : "#ffffff"; rr(g, x, y, w, 96, 20); g.fill();
  // play / pause button
  g.fillStyle = "#5a6a78"; if (playing) { g.fillRect(x + 26, y + 28, 11, 38); g.fillRect(x + 44, y + 28, 11, 38); } else { g.beginPath(); g.moveTo(x + 26, y + 26); g.lineTo(x + 58, y + 47); g.lineTo(x + 26, y + 68); g.closePath(); g.fill(); }
  // waveform: bars, the played part darker; the blue dot = never listened
  const n = 26, bx = x + 82, bw = w - 190;
  for (let i = 0; i < n; i++) { const h = 10 + 26 * Math.abs(Math.sin(i * 1.7 + secs)) * (0.5 + 0.5 * Math.abs(Math.sin(i * 0.6))); const px = bx + (i / n) * bw;
    g.fillStyle = i / n < prog ? "#3e8fd8" : "#a8b4bc"; rr(g, px, y + 48 - h / 2, 5, h, 2.5); g.fill(); }
  g.fillStyle = "#3e8fd8"; g.beginPath(); g.arc(bx + prog * bw, y + 48, 9, 0, 7); g.fill();
  g.fillStyle = "#7a7a80"; g.font = `24px ${FONT}`; g.textAlign = "left"; g.fillText(`0:${String(secs).padStart(2, "0")}`, bx, y + 86);
  g.textAlign = "right"; g.fillText(time + (me ? "  ✓✓" : ""), x + w - 16, y + 86);
  // avatar on the right of his voice message, with the blue mic dot when unplayed
  if (!me) { g.fillStyle = "#e0b070"; g.beginPath(); g.arc(x + w - 52, y + 40, 26, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.font = `bold 28px ${FONT}`; g.textAlign = "center"; g.fillText("F", x + w - 52, y + 50);
    if (dot) { g.fillStyle = "#2f8ae8"; g.beginPath(); g.arc(x + w - 30, y + 62, 11, 0, 7); g.fill(); } }
};
/** the chat screen: `scroll` 0..1 moves from older messages to the bottom; `play` -1 = not started, 0..1 = playing; rec = recording 0..1 */
const drawFra = (g: CanvasRenderingContext2D, scroll: number, play: number, rec: number, tap: number) => {
  const w = 480, h = 1000; g.fillStyle = "#ece5dc"; g.fillRect(0, 0, w, h);
  const msgs: Msg[] = [
    { me: false, voice: 7 * 60 + 12, time: "01:12" }, { me: true, text: "ahahah sei un mito", time: "01:31" }, { me: false, text: "Stasera?", time: "19:02" }, { me: true, text: "Stasera non posso", time: "20:45" },
    { me: false, text: "Ci vediamo quando torni?", time: "18:10" }, { me: true, text: "certo!", time: "23:58" }, { me: false, text: "Auguri vecchio!! 🎉", time: "00:00" }, { me: true, text: "grazie fra", time: "11:40" },
    { me: false, text: "Ci vediamo quando torni?", time: "17:22" }, { me: true, text: "certo!", time: "22:14" }, { me: false, voice: 7, time: "21:37", unplayed: true },
  ];
  const H = (m: Msg) => (m.voice !== undefined ? 96 : 76) + 26;
  const total = msgs.reduce((a, m) => a + H(m), 0) + 60, view = h - 230, off = Math.max(0, total - view) * scroll;
  let y = 150 - off;
  msgs.forEach((m, i) => {
    if (i === msgs.length - 1) { g.fillStyle = "#e1f0f8"; rr(g, w / 2 - 90, y - 4, 180, 40, 14); g.fill(); g.fillStyle = "#5a6a78"; g.font = `22px ${FONT}`; g.textAlign = "center"; g.fillText("8 MESI FA", w / 2, y + 24); y += 52; }
    if (m.voice !== undefined) {
      const bw = m.voice > 60 ? 380 : 330, x = m.me ? w - 20 - bw : 20, last = i === msgs.length - 1;
      voiceBubble(g, x, y, bw, m.me, m.voice > 60 ? 12 : m.voice, m.voice > 60 ? "01:12" : m.time, last ? Math.max(0, play) : 1, last && play >= 0 && play < 1, last && play < 0);
      if (m.voice > 60) { g.fillStyle = "#7a7a80"; g.font = `24px ${FONT}`; g.textAlign = "left"; g.fillText("7:12", x + 82, y + 86); }
      if (last && tap > 0 && tap < 1) { g.strokeStyle = `rgba(62,143,216,${0.6 * (1 - tap)})`; g.lineWidth = 6; g.beginPath(); g.arc(x + 42, y + 47, 20 + 50 * tap, 0, 7); g.stroke(); }
    } else {
      g.font = `32px ${FONT}`; const tw = g.measureText(m.text!).width, bw = tw + 130, x = m.me ? w - 20 - bw : 20;
      g.fillStyle = m.me ? "#cfe6c4" : "#ffffff"; rr(g, x, y, bw, 76, 18); g.fill();
      g.fillStyle = "#2a2a30"; g.textAlign = "left"; g.fillText(m.text!, x + 20, y + 48);
      g.font = `20px ${FONT}`; g.fillStyle = "#7a7a80"; g.textAlign = "right"; g.fillText(m.time + (m.me ? " ✓✓" : ""), x + bw - 12, y + 68);
    }
    y += H(m);
  });
  // header bar (drawn last, over scrolled messages)
  g.fillStyle = "#3e6f8e"; g.fillRect(0, 0, w, 120); g.fillStyle = "#e0b070"; g.beginPath(); g.arc(60, 66, 32, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.font = `bold 30px ${FONT}`; g.textAlign = "center"; g.fillText("F", 60, 77);
  g.textAlign = "left"; g.font = `bold 38px ${FONT}`; g.fillText("Fra", 110, 64); g.font = `24px ${FONT}`; g.fillText("online", 110, 98);
  // bottom bar: text field + mic (recording: red dot, timer, live waveform)
  g.fillStyle = "#ece5dc"; g.fillRect(0, h - 100, w, 100);
  if (rec > 0) { g.fillStyle = "#f8f6f2"; rr(g, 20, h - 90, w - 130, 64, 32); g.fill(); g.fillStyle = "#e0443a"; g.beginPath(); g.arc(52, h - 58, 10, 0, 7); g.fill();
    g.fillStyle = "#2a2a30"; g.font = `26px ${FONT}`; g.textAlign = "left"; g.fillText(`0:0${Math.min(9, Math.floor(rec * 3))}`, 72, h - 49);
    for (let i = 0; i < 16; i++) { const hh = 6 + 22 * Math.abs(Math.sin(i * 2.3 + rec * 40)); g.fillStyle = "#5a6a78"; rr(g, 150 + i * 13, h - 58 - hh / 2, 6, hh, 3); g.fill(); }
  } else { g.fillStyle = "#f8f6f2"; rr(g, 20, h - 90, w - 130, 64, 32); g.fill(); g.fillStyle = "#9a9aa0"; g.font = `28px ${FONT}`; g.textAlign = "left"; g.fillText("Messaggio", 50, h - 48); }
  const r = rec > 0 ? 44 : 32; g.fillStyle = rec > 0 ? "#2f9a5a" : "#3e8f68"; g.beginPath(); g.arc(w - 58, h - 58, r, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; rr(g, w - 66, h - 80, 16, 30, 8); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.beginPath(); g.arc(w - 58, h - 62, 14, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.beginPath(); g.moveTo(w - 58, h - 48); g.lineTo(w - 58, h - 40); g.stroke();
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
  hand(side: "l" | "r", dz = 0.04) { this.a.mesh.updateMatrixWorld(true); return this.a.hand(side, dz); }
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

// ---------------- the receipt (printing schedule, from audio/voice/lines.json) ----------------
const PRINT: [string, number][] = [["head", 3.62], ["compiti", 5.54], ["dorme", 8.36], ["pizza", 12.14], ["vocali", 15.77], ["cambia", 20.19], ["macchina", 21.89], ["meritava", 26.17], ["storia", 30.13],
  ["diradano", 34.91], ["stasera", 36.63], ["auguri", 39.98], ["torni", 44.02], ["pagato", 49.94], ["quattro", 54.34], ["motorino", 57.14], ["totale", 60.86], ["nonpagato", 63.9]];
const y0 = (id: string) => lineById(id).y0;
/** metres printed: the header is there from the start; each line prints in 0.7 s when the narrator reaches it.
 *  The unpaid item prints very slowly (script: "l'ultima riga si stampa lentissima"). */
const revealAt = (t: number) => {
  let r = y0("head");
  for (let i = 0; i < PRINT.length; i++) { const [id, ti] = PRINT[i]; if (t < ti) break; const a = y0(id), b = i + 1 < PRINT.length ? y0(PRINT[i + 1][0]) : lineById("end").y0; const dur = id === "nonpagato" ? 3.2 : 0.7; r = a + (b - a) * clamp01((t - ti) / dur); }
  return r;
};
const sMid = (id: string) => { const l = lineById(id); return (l.y0 + l.y1) / 2; };
/** the camera reading the receipt: on the room side (+dir) of the line, looking back toward the wardrobe and down */
const rcam = (R: Receipt, t: number, s: number, dist: number, elevDeg: number, across = 0, side = 0, f = 44): CK => {
  const L = R.at(s, across), d = R.dir(s), e = (elevDeg * Math.PI) / 180, sv = new THREE.Vector3().crossVectors(d, V(0, 1, 0)).normalize();
  return ck(t, L.clone().addScaledVector(d, dist * Math.cos(e)).addScaledVector(sv, side).add(V(0, dist * Math.sin(e), 0)), L, f);
};
const counterTick = (t: number) => ss(69.4, 69.85, t);

/** your room at night with the receipt lying on the floor from the wardrobe toward the bed */
const nightRoom = (M: Models) => {
  const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone(); w.bloom = 0.6;
  const R = makeReceipt(); w.root.add(R.group); const top = room.spots.paperTop;
  R.setPath((s) => floorPath(s).add(top));
  return { w, room, R };
};

// ---------------- the shots ----------------
type Shot = { id: string; t0: number; t1: number; make: (M: Models) => { w: World; frame: (t: number) => void } };

const SHOTS: Shot[] = [
  // S1 0-3.6 YOUR ROOM (night): the old jacket in your hand, a never-ending receipt pours out of its pocket onto the floor
  { id: "s1_giubbotto", t0: 0, t1: 3.6, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone().add(V(0.4, 0.4, 0.8)); w.bloom = 0.6;
    const you = w.act(YOU, 5), R = makeReceipt(); w.root.add(R.group);
    const pos = room.spots.front.clone(), L = R.lengthM;
    const K = [ck(0, V(AX - 0.2, 1.1, 4.7), V(AX - 0.95, 0.95, 1.0), 44), ck(1.6, V(AX - 0.4, 1.05, 4.25), V(AX - 0.95, 0.9, 1.0), 44), ck(3.6, V(AX - 0.7, 1.4, 3.6), V(AX - 0.9, 0.45, 1.6), 46)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const pull = Math.floor(t / 0.22) % 2, kneel = ss(2.5, 3.2, t);
      you.go(t, { pos, heading: V(0.35, 0, 1), o: { mode: "stand", expr: t < 1.4 ? "puzzled" : "awe", crouch: kneel * 0.7, extra: X.jacketIn("l", "#5b7ea8", "#41618a"), xk: "oj" },
        reach: [{ side: "l", pt: pos.clone().add(V(-0.3, 1.32 - kneel * 0.3, 0.12)) }, { side: "r", pt: pos.clone().add(V(0.32 + pull * 0.06, 1.3 + pull * 0.1 - kneel * 0.3, 0.14)) }] });
      // the strip: last part out first (s = L on the floor nearest the camera) -> up to your right hand -> into the pocket
      const toCam = w.cam.position.clone().sub(pos).setY(0).normalize().multiplyScalar(0.12);
      const Hr = pos.clone().add(V(0.32 + pull * 0.06, 1.3 + pull * 0.1 - kneel * 0.3, 0.14)).add(toCam), Hl = pos.clone().add(V(-0.3, 1.32 - kneel * 0.3, 0.12)).add(toCam), Pk = Hl.clone().add(V(0.06, -0.33, 0.04));
      const F0 = V(Hr.x + 0.06, 0.003, Hr.z + 0.16), dir = V(0.12, 0, 1).normalize(), a = Hr.distanceTo(F0), b = Pk.distanceTo(Hr), view = w.cam.getWorldDirection(new THREE.Vector3());
      const out = a + b + 0.25 + 0.6 * ss(0, 2.6, t);   // already pulled up to the hand and onto the floor at frame 0; more spills out
      const path = (s: number) => {
        const u = L - s;   // 0 at the loose end on the floor .. out at the pocket
        if (u > out) return Pk.clone();
        const fl = Math.max(0.05, out - a - b);
        if (u < fl) { const k = fl - u; return F0.clone().addScaledVector(dir, k).add(V(0.04 * Math.sin(k * 6), 0, 0)); }
        if (u < fl + a) return F0.clone().lerp(Hr, (u - fl) / a);
        return Hr.clone().lerp(Pk, Math.min(1, (u - fl - a) / b));
      };
      // the strip always turns its face to the camera: across = tangent x view direction
      R.setPath(path, (s) => { const tg = path(Math.min(L, s + 0.006)).sub(path(Math.max(0, s - 0.006))); const c = new THREE.Vector3().crossVectors(tg, view); return c.lengthSq() > 1e-8 ? c.normalize() : V(1, 0, 0); });
      R.update(1, revealAt(t), 0, 0);
    } };
  } },
  // S2 3.3-5.8 the receipt on the floor: zoom on the header, MIGLIORE AMICO, dal banco di terza elementare, CASSA 2
  { id: "s2_intestato", t0: 3.3, t1: 5.8, make: (M) => {
    const { w, R } = nightRoom(M);
    const sH = sMid("head");
    const K = [rcam(R, 3.3, sMid("cassa") + 0.05, 0.7, 62, 0, 0.12), rcam(R, 4.4, sH + 0.03, 0.46, 66, 0, 0.03), rcam(R, 5.8, sMid("compiti"), 0.42, 66, 0, -0.02)];
    return { w, frame: (t) => { w.shoot(camAt(K, t)); R.update(1, revealAt(t), 0, 0); } };
  } },
  // S8 21.7-26.2 THE CAR under your house, night: the two of you talking in his car; the dashboard clock turns 03:00
  { id: "s8_macchina", t0: 21.7, t1: 26.2, make: (M) => {
    const w = new World("night"), car = buildCar(M); w.root.add(car.root); w.fixedKey = car.lampPos.clone().add(V(1.2, -2.6, 2.2)); w.bloom = 0.75;
    const CS = CAST * 0.85, you = w.act(YOU, 5, CS), fra = w.act(FRA, 8, CS), C = car.carPos;
    const seatU = Math.round(0.9 / (SU * CS));   // hips ~0.46 m above the car floor: the big cartoon heads clear the dash
    const K = [ck(21.7, C.clone().add(V(-3.8, 2.0, 7.4)), C.clone().add(V(0, 1.3, 0)), 46), ck(23.2, C.clone().add(V(-0.5, 2.0, 4.6)), C.clone().add(V(0, 1.75, -0.3)), 42),
      ck(24.5, C.clone().add(V(-0.15, 1.98, 4.2)), C.clone().add(V(0, 1.75, -0.3)), 42), ck(25.3, car.clock.pos.clone().add(V(0.05, 0.24, -0.34)), car.clock.pos.clone().add(V(0, 0.03, 0.1)), 50), ck(26.2, car.clock.pos.clone().add(V(0.03, 0.21, -0.29)), car.clock.pos.clone().add(V(0, 0.03, 0.1)), 50)];
    let shown = "";
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const txt = t < 24.9 ? "02:59" : "03:00"; if (txt !== shown) { car.clock.draw(txt); shown = txt; }
      const beat = Math.floor((t - 21.7) / 0.7);
      const yExpr: Expr = ["laugh", "smile", "smile_closed", "laugh", "smile", "smile_closed", "laugh"][beat % 7] as Expr, fExpr: Expr = ["smile", "laugh", "smile", "smile_closed", "laugh", "sly", "smile"][beat % 7] as Expr;
      you.go(t, { pos: car.seats.passenger.clone(), lift: car.seats.seatY, heading: V(0.5, 0, 1), o: { mode: "sit", seat: seatU, expr: yExpr, headTilt: beat % 2 ? 4 : -2, xk: "" } });
      fra.go(t, { pos: car.seats.driver.clone(), lift: car.seats.seatY, heading: V(-0.5, 0, 1), o: { mode: "sit", seat: seatU, expr: fExpr, headTilt: beat % 3 ? -3 : 3, xk: "" },
        reach: beat % 2 ? [{ side: "r", pt: C.clone().add(V(0.42, 1.05, 0.52).multiplyScalar(1.5)) }] : undefined });
    } };
  } },
  // S21 67.0-70.6 your phone on the receipt: the chat with Fra, scroll to the very bottom, a 0:07 voice message with the blue dot; play
  { id: "s21_vocale", t0: 67.0, t1: 70.6, make: (M) => {
    const { w, R } = nightRoom(M);
    const ph = makePhone(), p = R.at(sMid("durata") + 0.02, 0.0, 0.004).add(V(0.17, 0, 0)); ph.grp.position.copy(p); ph.grp.rotation.y = 0.1; w.root.add(ph.grp);
    const K = [ck(67.0, p.clone().add(V(0.015, 0.25, 0.08)), p.clone().add(V(0, 0, -0.004)), 40), ck(70.6, p.clone().add(V(0.01, 0.2, 0.065)), p.clone().add(V(0, 0, -0.004)), 40)];
    let key = "";
    return { w, frame: (t) => {
      w.shoot(camAt(K, t)); R.update(1, revealAt(t), 0, counterTick(t));
      const scroll = Math.round(ss(67.0, 68.0, t) * 30) / 30, tap = t > 68.3 && t < 68.8 ? Math.round((t - 68.3) / 0.5 * 10) / 10 : 0, play = t < 68.4 ? -1 : Math.round(clamp01((t - 67.41) / 2.2) * 40) / 40;
      const k = `${scroll}|${play}|${tap}`; if (k !== key) { drawFra(ph.sc.g, scroll, play, 0, tap); ph.sc.t.needsUpdate = true; key = k; }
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
