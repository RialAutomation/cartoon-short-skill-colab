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
import { loadModels, Models, V, std, rbox, put, buildHall, buildKitchen, KX } from "../sets";
import { buildRoom, buildCar, AX, CX } from "./sets3";
import { buildClassroom, notebook, pizzaBox, partyDecor, wallClock, makeScooter, studyCorner, suitcase } from "./sets4";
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
/** Mamma (Ep. 1, young): cream top, terracotta cardigan, jeans */
const MAMMA: Outfit = dress(castLook("female", "adult"), { jacket: "#f1e8d6", hoodie: "#b8603f", jeans: "#4a628a", trousers: undefined, pants: "#4a628a", boots: "#7a4a30", plain: true });
/** two friends at his 18th party */
const GUEST1: Outfit = dress(castLook("female", "teen", "blonde"), { jacket: "#e87ab0", jeans: "#2e3f60", trousers: undefined, pants: "#2e3f60", boots: "#f0ece4", plain: true });
const GUEST2: Outfit = dress(castLook("second", "teen", "auburn"), { jacket: "#4aa86a", jeans: "#3a3c44", trousers: undefined, pants: "#3a3c44", boots: "#3a2a20", plain: true });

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

/** a plain chat: header name, a list of bubbles (me = right/green), optional typing text in the field + send ripple */
const drawChat2 = (g: CanvasRenderingContext2D, name: string, msgs: { me: boolean; text: string; time: string; date?: string }[], scroll: number, typing = "", tap = 0) => {
  const w = 480, h = 1000; g.fillStyle = "#ece5dc"; g.fillRect(0, 0, w, h);
  const H = (m: { date?: string }) => 102 + (m.date ? 52 : 0), total = msgs.reduce((a, m) => a + H(m), 0) + 40, view = h - 230, off = Math.max(0, total - view) * scroll;
  let y = 150 - off;
  for (const m of msgs) {
    if (m.date) { g.fillStyle = "#e1f0f8"; rr(g, w / 2 - 100, y - 4, 200, 40, 14); g.fill(); g.fillStyle = "#5a6a78"; g.font = `22px ${FONT}`; g.textAlign = "center"; g.fillText(m.date, w / 2, y + 24); y += 52; }
    g.font = `32px ${FONT}`; const tw = g.measureText(m.text).width, bw = tw + 130, x = m.me ? w - 20 - bw : 20;
    g.fillStyle = m.me ? "#cfe6c4" : "#ffffff"; rr(g, x, y, bw, 76, 18); g.fill(); g.fillStyle = "#2a2a30"; g.textAlign = "left"; g.fillText(m.text, x + 20, y + 48);
    g.font = `20px ${FONT}`; g.fillStyle = "#7a7a80"; g.textAlign = "right"; g.fillText(m.time + (m.me ? " ✓✓" : ""), x + bw - 12, y + 68); y += 102;
  }
  g.fillStyle = "#3e6f8e"; g.fillRect(0, 0, w, 120); g.fillStyle = "#e0b070"; g.beginPath(); g.arc(60, 66, 32, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.font = `bold 30px ${FONT}`; g.textAlign = "center"; g.fillText(name[0], 60, 77); g.textAlign = "left"; g.font = `bold 38px ${FONT}`; g.fillText(name, 110, 64); g.font = `24px ${FONT}`; g.fillText("online", 110, 98);
  g.fillStyle = "#ece5dc"; g.fillRect(0, h - 100, w, 100); g.fillStyle = "#f8f6f2"; rr(g, 20, h - 90, w - 130, 64, 32); g.fill();
  if (typing) { g.fillStyle = "#2a2a30"; g.font = `28px ${FONT}`; g.textAlign = "left"; g.fillText(typing + "|", 46, h - 48); } else { g.fillStyle = "#9a9aa0"; g.font = `28px ${FONT}`; g.textAlign = "left"; g.fillText("Messaggio", 50, h - 48); }
  g.fillStyle = "#3e8f68"; g.beginPath(); g.arc(w - 58, h - 58, 32, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w - 70, h - 74); g.lineTo(w - 40, h - 58); g.lineTo(w - 70, h - 42); g.closePath(); g.fill();
  if (tap > 0 && tap < 1) { g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - tap)})`; g.lineWidth = 6; g.beginPath(); g.arc(w - 58, h - 58, 32 + 40 * tap, 0, 7); g.stroke(); }
};
/** the lock screen at midnight: 00:00, and his birthday wishes piling up, one per year */
const drawLock = (g: CanvasRenderingContext2D, n: number) => {
  const w = 480, h = 1000, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1e2c4e"); gr.addColorStop(1, "#3a2c4a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = `26px ${FONT}`; g.fillText("martedì 12 marzo", w / 2, 120); g.font = `bold 124px ${FONT}`; g.fillText("00:00", w / 2, 250);
  const N = Math.min(14, n);
  for (let i = 0; i < Math.min(N, 6); i++) { const k = N - 1 - i, y = 320 + i * 104;
    g.fillStyle = "rgba(255,255,255,0.88)"; rr(g, 24, y, w - 48, 92, 22); g.fill();
    g.fillStyle = "#e0b070"; g.beginPath(); g.arc(66, y + 46, 24, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.font = `bold 24px ${FONT}`; g.fillText("F", 66, y + 55);
    g.textAlign = "left"; g.fillStyle = "#2a2a30"; g.font = `bold 26px ${FONT}`; g.fillText("Fra", 102, y + 38); g.font = `26px ${FONT}`; g.fillText("Auguri vecchio!! 🎉", 102, y + 74);
    g.fillStyle = "#7a7a80"; g.font = `22px ${FONT}`; g.textAlign = "right"; g.fillText(`00:00 · ${2012 + k}`, w - 44, y + 38); g.textAlign = "center"; }
  if (N > 6) { g.fillStyle = "rgba(255,255,255,0.7)"; g.font = `24px ${FONT}`; g.fillText(`+ ${N - 6} notifiche`, w / 2, 960); }
};
/** his phone: your own voice message, 7:12 long, being listened to the end */
const drawSeven = (g: CanvasRenderingContext2D, prog: number) => {
  const w = 480, h = 1000; g.fillStyle = "#ece5dc"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#3e6f8e"; g.fillRect(0, 0, w, 120); g.fillStyle = "#9ab0d8"; g.beginPath(); g.arc(60, 66, 32, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.font = `bold 30px ${FONT}`; g.textAlign = "center"; g.fillText("T", 60, 77); g.textAlign = "left"; g.font = `bold 38px ${FONT}`; g.fillText("Tu", 110, 64); g.font = `24px ${FONT}`; g.fillText("sta registrando un audio…", 110, 98);
  for (let i = 0; i < 3; i++) { const y = 200 + i * 150; voiceBubble(g, 20, y, 400, false, 12, ["00:41", "01:02", "01:12"][i], i < 2 ? 1 : prog, i === 2 && prog < 1, false);
    g.fillStyle = "#f2f0ea"; g.fillRect(100, y + 70, 60, 26); g.fillStyle = "#7a7a80"; g.font = `24px ${FONT}`; g.textAlign = "left"; g.fillText(["7:12", "6:48", "7:03"][i], 102, y + 86); }
  g.fillStyle = "#2a2a30"; g.font = `bold 30px ${FONT}`; g.textAlign = "center"; g.fillText(`${Math.floor(prog * 7)}:${String(Math.floor((prog * 432) % 60)).padStart(2, "0")} / 7:12`, w / 2, 720);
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
  scene = new THREE.Scene(); root = new THREE.Group(); cam = new THREE.PerspectiveCamera(50, 1440 / 2560, 0.05, 80);
  kind: Kind; sunSet = false; sun: THREE.DirectionalLight; sunDir: V3; keyPos = V(0, 2, 2); fixedKey?: V3; dot: THREE.Texture; bloom: number;
  constructor(kind: Kind, sunDir = V(0.15, 0.7, -0.7)) {
    this.kind = kind; this.sunDir = sunDir.clone().normalize(); this.dot = softDot();
    const night = kind === "night";
    this.scene.add(this.root); this.scene.background = new THREE.Color(night ? "#1c1714" : "#cfe0ee");
    this.root.add(new THREE.HemisphereLight(night ? "#ffe2c4" : "#fff4e6", night ? "#3a2e28" : "#b49a7c", night ? 0.55 : kind === "stage" ? 1.0 : 1.15));
    this.root.add(new THREE.AmbientLight("#fff2e2", night ? 0.12 : 0.3));
    const sun = new THREE.DirectionalLight(kind === "stage" ? "#ffe8c8" : "#fff0d8", night ? 0 : kind === "stage" ? 1.7 : 2.1); sun.castShadow = !night; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 0.5; sc.far = 40; this.root.add(sun); this.root.add(sun.target); this.sun = sun;
    this.cam.layers.enable(NOINK);
    this.bloom = night ? 0.85 : kind === "stage" ? 0.45 : 0.35;
  }
  act(o: Outfit, seed: number, s = CAST) { return new Act(this, o, seed, s); }
  /** place the camera and aim the sun / key light */
  shoot(c: CK) {
    const cam = this.cam; cam.fov = c.f; cam.aspect = 1440 / 2560; cam.near = 0.05; cam.far = 80; cam.position.copy(c.p); cam.up.set(0, 1, 0); cam.lookAt(c.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (this.kind !== "night" && !this.sunSet) { this.sunSet = true; this.sun.target.position.copy(c.l); this.sun.position.copy(c.l).addScaledVector(this.sunDir, 14); this.sun.target.updateMatrixWorld(); }   // aimed once per shot: a fixed shadow grid does not shimmer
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
const counterTick = (t: number) => ss(69.6, 70.0, t);

/** your room at night with the receipt lying on the floor from the wardrobe toward the bed */
const nightRoom = (M: Models) => {
  const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone(); w.bloom = 0.6;
  const R = makeReceipt(); w.root.add(R.group); const top = room.spots.paperTop;
  R.setPath((s) => floorPath(s).add(top));
  return { w, room, R };
};

// ---------------- the shots ----------------
type Shot = { id: string; t0: number; t1: number; make: (M: Models) => { w: World; frame: (t: number) => void } };
const seatOf = (h: number, sc: number) => Math.round(h / (SU * sc));
const KIDS = CAST * 0.74, TEEN = CAST * 0.92;
const beatOf = (t: number, t0: number, d = 0.6) => Math.floor((t - t0) / d);
const pick = <T,>(arr: T[], i: number) => arr[((i % arr.length) + arr.length) % arr.length];
/** a phone lying somewhere, a camera close above it, its screen redrawn when `key(t)` changes */
const phoneShot = (w: World, p: V3, ry: number, K: CK[], key: (t: number) => string, draw: (g: CanvasRenderingContext2D, t: number) => void) => {
  const ph = makePhone(); ph.grp.position.copy(p); ph.grp.rotation.y = ry; w.root.add(ph.grp); let last = "";
  return (t: number) => { w.shoot(camAt(K, t)); const k = key(t); if (k !== last) { draw(ph.sc.g, t); ph.sc.t.needsUpdate = true; last = k; } };
};
const above = (p: V3, h: number, back: number, t: number, f = 40) => ck(t, p.clone().add(V(0.012, h, back)), p.clone().add(V(0, 0, -0.004)), f);
/** a receipt reading shot between two lines */
const readShot = (id: string, t0: number, t1: number, keys: [number, string, number, number, number, number?][], tick = false): Shot => ({ id, t0, t1, make: (M) => {
  const { w, R } = nightRoom(M);
  const K = keys.map(([t, line, dd, dist, elev, across]) => rcam(R, t, sMid(line) + dd, dist, elev, across ?? 0));
  return { w, frame: (t) => { w.shoot(camAt(K, t)); R.update(1, revealAt(t), 0, tick ? counterTick(t) : 0); } };
} });

const SHOTS: Shot[] = [
  // S1 0-3.6 YOUR ROOM (night): the old jacket in your hand, a never-ending receipt pours out of its pocket onto the floor
  { id: "s1_giubbotto", t0: 0, t1: 3.6, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone().add(V(0.4, 0.4, 0.8)); w.bloom = 0.6;
    const you = w.act(YOU, 5), R = makeReceipt(); w.root.add(R.group);
    const pos = room.spots.front.clone(), L = R.lengthM;
    const K = [ck(0, V(AX - 0.2, 1.1, 4.7), V(AX - 0.95, 0.95, 1.0), 44), ck(1.6, V(AX - 0.4, 1.05, 4.25), V(AX - 0.95, 0.9, 1.0), 44), ck(3.6, V(AX - 0.6, 1.55, 4.1), V(AX - 0.92, 0.6, 1.5), 46)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const pull = Math.floor(t / 0.22) % 2, kneel = ss(2.5, 3.2, t);
      you.go(t, { pos, heading: V(0.35, 0, 1), o: { mode: "stand", expr: t < 1.4 ? "puzzled" : "awe", crouch: kneel * 0.7, extra: X.jacketIn("l", "#5b7ea8", "#41618a"), xk: "oj" },
        reach: [{ side: "l", pt: pos.clone().add(V(-0.3, 1.32 - kneel * 0.3, 0.12)) }, { side: "r", pt: pos.clone().add(V(0.32 + pull * 0.06, 1.3 + pull * 0.1 - kneel * 0.3, 0.14)) }] });
      const toCam = w.cam.position.clone().sub(pos).setY(0).normalize().multiplyScalar(0.12);
      const Hr = pos.clone().add(V(0.32 + pull * 0.06, 1.3 + pull * 0.1 - kneel * 0.3, 0.14)).add(toCam), Hl = pos.clone().add(V(-0.3, 1.32 - kneel * 0.3, 0.12)).add(toCam), Pk = Hl.clone().add(V(0.06, -0.33, 0.04));
      const F0 = V(Hr.x + 0.06, 0.003, Hr.z + 0.16), dir = V(0.12, 0, 1).normalize(), a = Hr.distanceTo(F0), b = Pk.distanceTo(Hr), view = w.cam.getWorldDirection(new THREE.Vector3());
      const out = a + b + 0.25 + 0.6 * ss(0, 2.6, t);
      const path = (s: number) => {
        const u = L - s;
        if (u > out) return Pk.clone();
        const fl = Math.max(0.05, out - a - b);
        if (u < fl) { const k = fl - u; return F0.clone().addScaledVector(dir, k).add(V(0.04 * Math.sin(k * 6), 0, 0)); }
        if (u < fl + a) return F0.clone().lerp(Hr, (u - fl) / a);
        return Hr.clone().lerp(Pk, Math.min(1, (u - fl - a) / b));
      };
      R.setPath(path, (s) => { const tg = path(Math.min(L, s + 0.006)).sub(path(Math.max(0, s - 0.006))); const c = new THREE.Vector3().crossVectors(tg, view); return c.lengthSq() > 1e-8 ? c.normalize() : V(1, 0, 0); });
      R.update(1, revealAt(t), 0, 0);
    } };
  } },
  // S2 3.3-5.9 the receipt on the floor: MIGLIORE AMICO, dal banco di terza elementare, CASSA 2 -> "Compiti fatti copiare"
  readShot("s2_intestato", 3.3, 5.9, [[3.3, "cassa", 0.05, 0.7, 62, 0], [4.4, "head", 0.03, 0.46, 66, 0], [5.9, "compiti", 0.01, 0.42, 66, 0]]),
  // S3 5.6-8.4 THIRD GRADE: at your double desk he slides his exercise book over; you copy it with your pencil
  { id: "s3_compiti", t0: 5.6, t1: 8.4, make: (M) => {
    const w = new World("day", V(-0.6, 0.7, 0.3)), cl = buildClassroom(M, false); w.root.add(cl.root);
    const you = w.act(YOU_KID, 9, KIDS), fra = w.act(FRA_KID, 12, KIDS), D = cl.desk, top = cl.deskTop;
    const nbHis = notebook("his", 0.3, 0.21), nbYou = notebook("you", 0.3, 0.21); w.root.add(nbHis, nbYou); nbYou.position.set(D.x - 0.3, top + 0.008, D.z + 0.1); nbYou.rotation.y = 0.1;
    const seat = seatOf(cl.deskTop - 0.02 - 0.2, KIDS);
    const K = [ck(5.6, V(D.x - 0.25, 1.25, D.z - 1.6), V(D.x, 0.75, D.z + 0.3), 50), ck(8.4, V(D.x + 0.1, 1.15, D.z - 1.25), V(D.x, 0.72, D.z + 0.3), 50)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const slide = ss(6.0, 6.6, t); nbHis.position.set(lerp(D.x + 0.3, D.x - 0.02, slide), top + 0.008, D.z + 0.08); nbHis.rotation.y = -0.15 * (1 - slide);
      const b = beatOf(t, 6.6, 0.3), wr = t > 6.7 ? (b % 2 ? 0.04 : -0.03) : 0;
      fra.go(t, { pos: cl.seatR.clone(), heading: V(-0.4, 0, -1), o: { mode: "sit", seat, expr: t < 6.0 ? "sly" : t < 7.2 ? "smile" : "smile_closed", xk: "" },
        reach: t < 6.7 ? [{ side: "r", pt: nbHis.position.clone().add(V(0.08, 0.02, 0)) }] : t > 7.4 ? [{ side: "l", pt: you.hand("r").clone() }] : undefined });
      you.go(t, { pos: cl.seatL.clone(), heading: V(0.3, 0, -1), o: { mode: "sit", seat, expr: t < 6.6 ? "worried" : (beatOf(t, 6.6, 0.5) % 3 === 0 ? "focus" : "smile"), extra: X.pencilR, xk: "pc",
        headTilt: t > 6.7 ? (beatOf(t, 6.7, 0.5) % 2 ? 6 : -2) : 0 }, reach: t > 6.7 ? [{ side: "r", pt: nbYou.position.clone().add(V(0.05 + wr, 0.03, 0.02)) }] : undefined });
    } };
  } },
  // S4 8.1-12.1 THE HALL (evening): at fifteen he's at your front door telling Mamma "dorme da me"; you behind her with a backpack, thumbs up
  { id: "s4_dorme", t0: 8.1, t1: 12.1, make: (M) => {
    const w = new World("night"), hall = buildHall(M, "eve"); w.root.add(hall.root); w.fixedKey = hall.lamp.position.clone(); hall.door.rotation.y = -1.72;
    const mom = w.act(MAMMA, 3), fra = w.act(FRA_TEEN, 12, TEEN), you = w.act(YOU_TEEN, 7, TEEN);
    const K = [ck(8.1, V(0.4, 1.5, 5.9), V(0.1, 1.05, 1.1), 56), ck(10.1, V(0.3, 1.45, 5.5), V(0.1, 1.05, 1.1), 56), ck(12.1, V(0.2, 1.42, 5.3), V(0.1, 1.05, 1.1), 56)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const b = beatOf(t, 8.1, 0.55);
      const fm = walk(t, 8.1, 8.9, [[0.2, -0.6], [0.2, 0.5]], 1.15);
      fra.go(t, { pos: fm.pos, vel: fm.moving ? fm.vel : undefined, heading: V(-0.4, 0, 1), o: { mode: fm.moving ? "stroll" : "stand", phase: fm.phase, expr: pick(["smile", "smile_closed", "sly", "smile"] as Expr[], b), headTilt: b % 2 ? 4 : -2, xk: "" },
        reach: on(t, 9.0, 10.6) ? [{ side: "l", pt: fm.pos.clone().add(V(-0.12, 1.15, 0.12)) }] : on(t, 10.6, 11.4) ? [{ side: "r", pt: fm.pos.clone().add(V(0.32, 1.5 + (b % 2) * 0.05, 0.1)) }] : undefined });
      mom.go(t, { pos: V(-0.85, 0, 1.25), heading: V(1, 0, 0.3), o: { mode: "stand", expr: t < 10.0 ? "puzzled" : t < 10.8 ? "smile" : "smile_closed", headTilt: t > 10.0 && t < 10.9 ? (b % 2 ? 6 : -3) : 0, xk: "", hands: t > 10.9 ? "hips" : undefined } });
      you.go(t, { pos: V(0.85, 0, 2.2), heading: V(-0.5, 0, 0.6), o: { mode: "stand", expr: t > 9.6 ? "sly" : "smile", extra: X.straps, xk: "bp", blink: on(t, 10.4, 10.7) ? 1 : undefined },
        reach: t > 9.6 ? [{ side: "r", pt: V(1.18, 1.45 + (b % 2) * 0.04, 2.35) }] : undefined });
    } };
  } },
  // S5 11.9-15.8 KITCHEN (night): the pizza box with one slice left; he pushes it across to you, you take it
  { id: "s5_pizza", t0: 11.9, t1: 15.8, make: (M) => {
    const w = new World("night"), kit = buildKitchen(M, "night"); w.root.add(kit.root); w.fixedKey = kit.pendant.position.clone(); const T = kit.spots.table, top = kit.spots.tableTop;
    kit.root.traverse((o) => { if (o !== kit.root && o.parent === kit.root && o.position.y > top - 0.02 && o.position.y < top + 0.3 && Math.abs(o.position.x - T.x) < 0.6 && Math.abs(o.position.z - T.z) < 0.45) o.visible = false; });
    const pz = pizzaBox(1); w.root.add(pz.g);
    const fra = w.act(FRA_TEEN, 12, TEEN), you = w.act(YOU_TEEN, 7, TEEN), fpos = V(T.x + 0.45, 0, T.z - 0.5), ypos = V(T.x - 0.45, 0, T.z - 0.5);
    const K = [ck(11.9, V(T.x + 0.1, 1.75, T.z + 3.6), V(T.x, 0.95, T.z + 0.3), 50), ck(13.6, V(T.x - 0.05, 1.6, T.z + 3.2), V(T.x - 0.05, 0.92, T.z + 0.3), 50), ck(15.8, V(T.x - 0.2, 1.55, T.z + 3.0), V(T.x - 0.15, 0.98, T.z + 0.35), 50)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const push = ss(12.5, 13.4, t), took = t > 14.0;
      pz.g.position.set(lerp(T.x + 0.28, T.x - 0.2, push), top, T.z + 0.05); pz.g.rotation.y = 0.2 - push * 0.2; pz.slices[0].visible = !took;
      const b = beatOf(t, 11.9, 0.55);
      fra.go(t, { pos: fpos, heading: V(-0.6, 0, 1), o: { mode: "stand", expr: t < 12.4 ? "sly" : t < 14 ? "smile" : pick(["smile_closed", "laugh", "smile"] as Expr[], b), xk: "" },
        reach: on(t, 12.3, 13.5) ? [{ side: "l", pt: pz.g.position.clone().add(V(0.22, 0.05, 0.05)) }] : undefined });
      you.go(t, { pos: ypos, heading: V(0.6, 0, 1), o: { mode: "stand", expr: t < 13.4 ? "puzzled" : t < 14.2 ? "awe" : pick(["smile_closed", "laugh", "smile"] as Expr[], b), extra: took ? X.sliceIn("r") : undefined, xk: took ? "sl" : "" },
        reach: on(t, 13.6, 14.1) ? [{ side: "r", pt: pz.g.position.clone().add(V(0.0, 0.06, 0.08)) }] : took ? [{ side: "r", pt: ypos.clone().add(V(0.42, 0.9 + (b % 2) * 0.05, 0.12)) }] : undefined });
    } };
  } },
  // S6 15.5-20.1 HIS ROOM (night): your 7-minute voice message at his ear; he listens to the very end (close-up of his phone)
  { id: "s6_vocali", t0: 15.5, t1: 20.1, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone().add(V(0.3, 0.6, 1.0)); w.bloom = 0.6;
    const fra = w.act(FRA_TEEN, 12, TEEN), pos = V(AX + 1.0, 0, 2.15), phP = V(AX + 1.25, 0.505, 2.9);
    const K0 = [ck(15.5, V(AX - 0.6, 1.25, 4.6), V(AX + 0.95, 0.85, 2.15), 48), ck(17.8, V(AX - 0.3, 1.2, 4.1), V(AX + 0.95, 0.85, 2.2), 48), ck(18.4, phP.clone().add(V(-0.05, 0.3, 0.12)), phP.clone(), 40), ck(20.1, phP.clone().add(V(-0.03, 0.24, 0.1)), phP.clone(), 40)];
    const ph = makePhone(); ph.grp.position.copy(phP); ph.grp.rotation.y = 0.4; w.root.add(ph.grp); let last = -1;
    return { w, frame: (t) => {
      w.shoot(camAt(K0, t));
      const prog = Math.round(lerp(0.78, 1, ss(18.2, 19.6, t)) * 60) / 60; if (prog !== last) { drawSeven(ph.sc.g, prog); ph.sc.t.needsUpdate = true; last = prog; }
      const b = beatOf(t, 15.5, 0.6), atEar = t < 18.0;
      ph.grp.visible = !atEar;
      fra.go(t, { pos, heading: V(-1, 0, 0.6), o: { mode: "sit", seat: seatOf(0.45, TEEN), expr: atEar ? pick(["smile", "smile_closed", "sly", "laugh", "smile_closed"] as Expr[], b) : "smile_closed", headTilt: atEar ? (b % 2 ? 7 : -3) : 0,
        rig: atEar ? X.earRig : undefined, extra: atEar ? X.phoneEar : undefined, xk: atEar ? "ph" : "", blink: on(t, 17.0, 17.3) ? 1 : undefined } });
    } };
  } },
  // S7 19.8-22.0 the receipt again: "Poi la carta cambia" - a line across the paper, the light turns orange
  readShot("s7_cambia", 19.8, 22.0, [[19.8, "vocali", 0.02, 0.5, 60], [22.0, "cambia", 0.03, 0.44, 64]], false),
  // S8 21.7-26.2 THE CAR under your house, night: the two of you talking in his car; the dashboard clock turns 03:00
  { id: "s8_macchina", t0: 21.7, t1: 26.2, make: (M) => {
    const w = new World("night"), car = buildCar(M); w.root.add(car.root); w.fixedKey = car.lampPos.clone().add(V(1.2, -2.6, 2.2)); w.bloom = 0.75;
    const CS = CAST * 0.85, you = w.act(YOU, 5, CS), fra = w.act(FRA, 8, CS), C = car.carPos;
    const seatU = seatOf(0.9, CS);
    const K = [ck(21.7, C.clone().add(V(-3.8, 2.0, 7.4)), C.clone().add(V(0, 1.3, 0)), 46), ck(23.2, C.clone().add(V(-0.5, 1.9, 4.6)), C.clone().add(V(0, 1.78, -0.3)), 42),
      ck(24.4, C.clone().add(V(-0.15, 1.88, 4.2)), C.clone().add(V(0, 1.78, -0.3)), 42), ck(25.3, C.clone().add(V(0.0, 1.95, 3.6)), car.clock.pos.clone().add(V(0, 0.15, 0)), 38), ck(26.2, C.clone().add(V(0.0, 1.92, 3.3)), car.clock.pos.clone().add(V(0, 0.15, 0)), 36)];
    let shown = "";
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const txt = t < 24.95 ? "02:59" : "03:00"; if (txt !== shown) { car.clock.draw(txt); shown = txt; }
      const beat = Math.floor((t - 21.7) / 0.7);
      const yExpr: Expr = pick(["laugh", "smile", "smile_closed", "laugh", "smile", "smile_closed", "laugh"] as Expr[], beat), fExpr: Expr = pick(["smile", "laugh", "smile", "smile_closed", "laugh", "sly", "smile"] as Expr[], beat);
      you.go(t, { pos: car.seats.passenger.clone(), lift: car.seats.seatY, heading: V(0.5, 0, 1), o: { mode: "sit", seat: seatU, expr: yExpr, headTilt: beat % 2 ? 4 : -2, xk: "" } });
      fra.go(t, { pos: car.seats.driver.clone(), lift: car.seats.seatY, heading: V(-0.5, 0, 1), o: { mode: "sit", seat: seatU, expr: fExpr, headTilt: beat % 3 ? -3 : 3, xk: "" },
        reach: beat % 2 ? [{ side: "r", pt: C.clone().add(V(0.42, 1.05, 0.52).multiplyScalar(1.5)) }] : undefined });
    } };
  } },
  // S9 26.0-30.1 YOUR ROOM: sad on the edge of the bed after a break-up; he sits by you, hand on your shoulder: "non ti meritava"
  { id: "s9_meritava", t0: 26.0, t1: 30.1, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone().add(V(0.2, 0.6, 1.2)); w.bloom = 0.6;
    const you = w.act(YOU, 5), fra = w.act(FRA, 8), yp = V(AX + 1.02, 0, 1.85), fp = V(AX + 1.02, 0, 2.75), seat = seatOf(0.45, CAST);
    const K = [ck(26.0, V(AX - 1.7, 1.45, 4.0), V(AX + 0.95, 0.92, 2.35), 56), ck(28.0, V(AX - 1.55, 1.4, 3.8), V(AX + 0.95, 0.92, 2.35), 56), ck(30.1, V(AX - 1.45, 1.38, 3.7), V(AX + 0.95, 0.94, 2.35), 56)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const b = beatOf(t, 26.0, 0.6);
      you.go(t, { pos: yp, heading: V(-1, 0, 0.2), o: { mode: "sit", seat, expr: t < 28.9 ? "worried" : "smile_closed", headTilt: t < 28.4 ? -8 : t < 28.9 ? 0 : 3, xk: "" } });
      fra.go(t, { pos: fp, heading: V(-1, 0, -0.4), o: { mode: "sit", seat, expr: t < 27.0 ? "worried" : t < 29.0 ? "firm" : "smile_closed", headTilt: b % 2 ? 4 : 0, xk: "" },
        reach: t > 26.6 ? [{ side: "r", pt: yp.clone().add(V(0.0, 0.98 + (b % 2) * 0.03, 0.22)) }] : undefined });
    } };
  } },
  // S10 29.8-34.9 YOUR ROOM, the night before your exams: he quizzes you from the history book; then the calendar: yours the 18th, HIS the 19th
  { id: "s10_storia", t0: 29.8, t1: 34.9, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.bloom = 0.6;
    const st = studyCorner(M, room.root, room.X0), D = st.desk; w.fixedKey = D.clone().add(V(0.4, 1.4, 0.6));
    room.root.add(put(M, "furn/chair_A_wood", D.x + 0.5, 0, D.z, { s: 0.6, ry: -Math.PI / 2, tint: "#e0c8a8" }));
    const you = w.act(YOU_TEEN, 7, TEEN), fra = w.act(FRA_TEEN, 12, TEEN), yp = V(D.x + 0.55, 0, D.z + 0.05), fp = V(D.x + 1.4, 0, D.z - 0.35);
    const C = st.calendar;
    const K = [ck(29.8, V(D.x + 0.5, 1.45, D.z + 2.9), V(D.x + 0.75, 0.9, D.z - 0.25), 50), ck(31.9, V(D.x + 0.4, 1.4, D.z + 2.5), V(D.x + 0.75, 0.9, D.z - 0.25), 50),
      ck(32.5, C.clone().add(V(1.5, 0.15, 1.0)), C.clone().add(V(0, -0.06, 0)), 48), ck(33.1, C.clone().add(V(0.8, -0.08, 0.25)), C.clone().add(V(0, -0.06, 0)), 46), ck(34.9, C.clone().add(V(0.68, -0.07, 0.18)), C.clone().add(V(0, -0.06, 0)), 46)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const b = beatOf(t, 29.8, 0.6);
      you.go(t, { pos: yp, heading: V(-1, 0, 0.4), o: { mode: "sit", seat: seatOf(0.46, TEEN), expr: pick(["focus", "worried", "focus", "smile"] as Expr[], b), headTilt: b % 2 ? 5 : -2, xk: "" },
        reach: [{ side: "l", pt: st.book.clone().add(V(0.05, 0.02, 0.05 * (b % 2))) }] });
      fra.go(t, { pos: fp, heading: V(-0.5, 0, 1), o: { mode: "stand", expr: pick(["firm", "smile", "focus", "smile_closed"] as Expr[], b), rig: X.holdRig(0.45, 0.85), extra: X.bookOpen(), xk: "bk", headTilt: b % 2 ? 3 : -3 } });
    } };
  } },
  // S11 34.6-36.7 the receipt: "Poi le righe si diradano" - wide empty gaps between the lines
  readShot("s11_diradano", 34.6, 36.7, [[34.6, "storia", 0.02, 0.5, 60], [36.7, "stasera", -0.03, 0.55, 64]]),
  // S12 36.4-40.0 your phone: you type "Stasera non posso" to him, and send it
  { id: "s12_stasera", t0: 36.4, t1: 40.0, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone().add(V(0, 0.4, 0.8)); w.bloom = 0.6;
    const p = V(AX + 1.3, 0.505, 2.6), you = w.act(YOU, 5), yp = V(AX + 1.02, 0, 1.95);
    const msgs = [{ me: false, text: "Stasera?", time: "19:02", date: "OGGI" }, { me: false, text: "Pizza da Gino? 🍕", time: "19:03" }];
    const frame = phoneShot(w, p, 0.35, [above(p, 0.26, 0.09, 36.4), above(p, 0.22, 0.08, 38.6), above(p, 0.2, 0.075, 40.0)],
      (t) => String(Math.min(17, Math.floor(ss(36.7, 38.2, t) * 17))) + (t > 38.4 ? "s" : "") + (t > 38.25 && t < 38.6 ? Math.round((t - 38.25) * 10) : ""),
      (g, t) => { const n = Math.min(17, Math.floor(ss(36.7, 38.2, t) * 17)), sent = t > 38.4;
        drawChat2(g, "Fra", sent ? [...msgs, { me: true, text: "Stasera non posso", time: "20:45" }] : msgs, 1, sent ? "" : "Stasera non posso".slice(0, n), t > 38.25 && t < 38.6 ? (t - 38.25) / 0.35 : 0); });
    void you; void yp;
    return { w, frame };
  } },
  // S13 39.7-44.0 the phone on your nightstand at midnight, your birthday: "Fra: Auguri vecchio!!" - every year, 14 out of 14
  { id: "s13_auguri", t0: 39.7, t1: 44.0, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone(); w.bloom = 0.6;
    const p = V(AX + 1.3, 0.505, 1.75);
    const frame = phoneShot(w, p, 0.2, [above(p, 0.42, 0.2, 39.7, 42), above(p, 0.26, 0.1, 41.2), above(p, 0.22, 0.085, 44.0)],
      (t) => String(Math.round(1 + 13 * ss(40.0, 42.6, t))), (g, t) => drawLock(g, Math.round(1 + 13 * ss(40.0, 42.6, t))));
    return { w, frame };
  } },
  // S14 43.7-48.6 YOUR ROOM: you pack a suitcase (you're leaving); his message "Ci vediamo quando torni?" - "certo!", again and again
  { id: "s14_torni", t0: 43.7, t1: 48.6, make: (M) => {
    const w = new World("night"), room = buildRoom(M); w.root.add(room.root); w.fixedKey = room.lamp.position.clone().add(V(0.3, 0.6, 1.0)); w.bloom = 0.6;
    const sc = suitcase(); sc.position.set(AX + 1.5, 0.5, 2.55); sc.rotation.y = Math.PI / 2; w.root.add(sc);
    const you = w.act(YOU, 5), yp = V(AX + 0.78, 0, 1.75), p = V(AX + 1.25, 0.505, 3.15);
    const pairs: { me: boolean; text: string; time: string; date?: string }[] = [];
    ["gennaio", "marzo", "giugno", "agosto", "dicembre", "aprile"].forEach((d, i) => { pairs.push({ me: false, text: "Ci vediamo quando torni?", time: "18:1" + i, date: d.toUpperCase() }); pairs.push({ me: true, text: "certo!", time: "23:5" + i }); });
    const frame = phoneShot(w, p, 0.3, [ck(43.7, V(AX - 0.9, 1.45, 5.0), V(AX + 1.0, 0.9, 2.3), 50), ck(45.3, V(AX - 0.7, 1.4, 4.6), V(AX + 1.05, 0.85, 2.4), 50), above(p, 0.27, 0.1, 46.0), above(p, 0.23, 0.085, 48.6)],
      (t) => String(Math.round(ss(46.0, 48.2, t) * 30)), (g, t) => drawChat2(g, "Fra", pairs, 1 - ss(46.0, 48.2, t)));
    return { w, frame: (t) => { frame(t); const b = beatOf(t, 43.7, 0.5);
      you.go(t, { pos: yp, heading: V(0.3, 0, 1), o: { mode: "stand", expr: t < 45.0 ? "focus" : "smile", xk: "" },
        reach: t < 45.0 ? [{ side: "r", pt: sc.position.clone().add(V(-0.1, 0.25 + (b % 2) * 0.08, 0)) }] : [{ side: "r", pt: p.clone().add(V(0, 0.03, 0)) }] }); } };
  } },
  // S15 48.5-50.1 the price column: no euro anywhere
  readShot("s15_prezzi", 48.5, 50.1, [[48.5, "compiti", 0.0, 0.42, 56, 0.28], [50.1, "pagato", 0.0, 0.44, 58, 0.1]]),
  // S16 49.8-54.4 HIS 18th PARTY (kitchen at night): balloons, cake, dancing; your call; the clock says 23:00; he grabs his keys and leaves
  { id: "s16_festa", t0: 49.8, t1: 54.4, make: (M) => {
    const w = new World("night"), kit = buildKitchen(M, "night"); w.root.add(kit.root); w.fixedKey = kit.pendant.position.clone(); w.bloom = 0.8; const T = kit.spots.table, top = kit.spots.tableTop;
    const deco = partyDecor(kit.root, T, top, KX); for (const bl of deco.balloons) if (Math.abs(bl.position.x - (KX - 1.95)) < 0.4) bl.visible = false;
    const clkX = KX - 1.95; kit.root.children.forEach(() => 0);
    const clk = wallClock("party"); clk.draw(22, 58); clk.grp.position.set(KX - 1.95, 2.15, 0.04); w.root.add(clk.grp);
    const fra = w.act(FRA_TEEN, 12, TEEN), g1 = w.act(GUEST1, 21, TEEN), g2 = w.act(GUEST2, 23, TEEN);
    const fpos = V(T.x + 0.2, 0, T.z + 1.15);
    const K = [ck(49.8, V(T.x - 0.2, 1.5, T.z + 4.2), V(T.x + 0.1, 1.05, T.z + 0.6), 50), ck(51.6, V(T.x + 0.1, 1.45, T.z + 3.6), V(T.x + 0.2, 1.1, T.z + 0.9), 50),
      ck(52.4, clk.grp.position.clone().add(V(-0.2, -0.1, 1.2)), clk.grp.position.clone(), 40), ck(52.9, clk.grp.position.clone().add(V(-0.2, -0.12, 1.1)), clk.grp.position.clone(), 40), ck(53.5, V(T.x - 0.4, 1.5, T.z + 4.4), V(T.x + 0.8, 1.0, T.z + 1.4), 50), ck(54.4, V(T.x - 0.3, 1.45, T.z + 4.1), V(T.x + 0.9, 1.0, T.z + 1.5), 50)];
    let shown = "";
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const tm = t < 52.5 ? "22:58" : "23:00"; if (tm !== shown) { clk.draw(tm === "23:00" ? 23 : 22, tm === "23:00" ? 0 : 58); shown = tm; }
      const b = beatOf(t, 49.8, 0.35), dance = (k: number) => (k % 2 ? X.clapRig(0.4) : undefined);
      g1.go(t, { pos: V(T.x - 0.85, 0, T.z + 1.0), heading: V(0.6, 0, 1), o: { mode: "stand", expr: t < 53.2 ? pick(["laugh", "smile_closed", "grin"] as Expr[], b) : "worried", rig: t < 53.2 ? dance(b) : undefined, wave: t < 53.2 && b % 3 === 0 ? Math.sin(t * 12) : undefined, xk: "g" + (b % 2) } });
      g2.go(t, { pos: V(T.x + 1.1, 0, T.z + 0.6), heading: V(-0.6, 0, 1), o: { mode: "stand", expr: t < 53.2 ? pick(["smile_closed", "laugh", "smile"] as Expr[], b) : "puzzled", rig: t < 53.2 ? dance(b + 1) : undefined, xk: "h" + (b % 2) } });
      if (t < 51.2) fra.go(t, { pos: fpos, heading: V(0, 0, 1), o: { mode: "stand", expr: pick(["laugh", "grin", "smile_closed"] as Expr[], b), extra: X.partyHat(), xk: "hat", rig: dance(b), tilt: b % 2 ? 4 : -4 } });
      else if (t < 52.9) fra.go(t, { pos: fpos, heading: V(0.3, 0, 1), o: { mode: "stand", expr: "worried", rig: X.earRig, extra: (p, g) => { X.partyHat()(p, g); X.phoneEar(p, g); }, xk: "hatph" } });
      else { const m = walk(t, 53.3, 54.4, [[fpos.x, fpos.z], [T.x + 1.0, T.z + 1.6]], 1.2);
        fra.go(t, { pos: m.pos, vel: m.moving ? m.vel : undefined, heading: V(1, 0, 0.6), o: { mode: m.moving ? "stroll" : "stand", phase: m.phase, expr: "firm", extra: (p, g) => { X.partyHat()(p, g); X.keysR(p, g); }, xk: "hatk", wave: t < 53.6 ? Math.sin(t * 12) : undefined } }); }
    } };
  } },
  // S17 54.0-57.1 HIGH SCHOOL, history tests handed back: yours a 7 ... his a 4. He shrugs and grins at you
  { id: "s17_quattro", t0: 54.0, t1: 57.1, make: (M) => {
    const w = new World("day", V(-0.6, 0.7, 0.3)), cl = buildClassroom(M, true); w.root.add(cl.root);
    const you = w.act(YOU_TEEN, 7, TEEN), fra = w.act(FRA_TEEN, 12, TEEN), D = cl.desk, top = cl.deskTop;
    const tYou = notebook("t7", 0.24, 0.32, "7"), tHis = notebook("t4", 0.24, 0.32, "4"); w.root.add(tYou, tHis);
    tYou.position.set(D.x - 0.28, top + 0.008, D.z + 0.05); tYou.rotation.y = Math.PI + 0.08; tHis.position.set(D.x + 0.28, top + 0.008, D.z + 0.05); tHis.rotation.y = Math.PI - 0.1;
    const seat = seatOf(cl.deskTop - 0.02 - 0.25, TEEN);
    const K = [ck(54.0, tHis.position.clone().add(V(-0.05, 0.42, -0.3)), tHis.position.clone().add(V(-0.06, 0, 0)), 42), ck(55.4, tHis.position.clone().add(V(-0.02, 0.36, -0.26)), tHis.position.clone(), 42),
      ck(56.0, V(D.x, 1.35, D.z - 1.7), V(D.x, 0.95, D.z + 0.4), 50), ck(57.1, V(D.x + 0.05, 1.3, D.z - 1.55), V(D.x, 0.95, D.z + 0.4), 50)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const b = beatOf(t, 56.0, 0.45);
      you.go(t, { pos: cl.seatL.clone(), heading: V(0.6, 0, -1), o: { mode: "sit", seat, expr: t < 56.3 ? "smile" : "worried", xk: "" } });
      fra.go(t, { pos: cl.seatR.clone(), heading: V(-0.6, 0, -1), o: { mode: "sit", seat, expr: t < 56.4 ? "worried" : pick(["sly", "smile_closed", "grin"] as Expr[], b), headTilt: t > 56.4 ? (b % 2 ? 6 : -4) : 0, xk: "",
        rig: t > 56.5 ? (g: Rig) => ({ l: [[g.shL[0] - 0.2 * g.HH, g.shL[1] + 0.05 * g.HH], [g.shL[0] - 0.45 * g.HH, g.shL[1] - 0.15 * g.HH]], r: [[g.shR[0] + 0.2 * g.HH, g.shR[1] + 0.05 * g.HH], [g.shR[0] + 0.45 * g.HH, g.shR[1] - 0.15 * g.HH]] }) : undefined } });
    } };
  } },
  // S18 56.8-60.9 HIS SCOOTER (day): you're driving, he's on the back; you scrape it all along the low garden wall; the long scratch is on HIS scooter
  { id: "s18_motorino", t0: 56.8, t1: 60.9, make: (M) => {
    const w = new World("day", V(0.6, 0.75, 0.4)), st = buildCar(M, "day"); w.root.add(st.root); st.car.visible = false;
    const sc = makeScooter(); w.root.add(sc.g);
    sc.scratch.position.z = -0.226; sc.scratch.rotation.y = Math.PI;   // the wall side (his left)
    const you = w.act(YOU_TEEN, 7, TEEN), fra = w.act(FRA_TEEN, 12, TEEN);
    const PV = 0.14, xRide = CX - 3.2;
    st.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && me.geometry instanceof THREE.SphereGeometry && Math.abs(me.position.y - 0.95) < 0.01) me.visible = false; });   // no hedge in this shot (the camera looks over the wall)
    sc.scratch.position.y = 0.64;
    const K = [ck(56.8, V(CX - 5.6, 3.0, 3.8), V(CX - 3.3, 1.0, 2.6), 58), ck(58.4, V(CX - 5.6, 2.9, 0.9), V(CX - 3.35, 1.0, -0.2), 58), ck(59.6, V(CX - 5.5, 2.5, -0.3), V(CX - 3.4, 0.85, -0.9), 56), ck(60.9, V(CX - 5.4, 2.4, -0.5), V(CX - 3.4, 0.88, -0.9), 54)];
    return { w, frame: (t) => {
      w.shoot(camAt(K, t));
      const k = ss(56.8, 59.4, t), z = lerp(3.4, -1.25, k), drift = ss(57.8, 58.4, t) * 0.36, x = xRide - drift + (on(t, 58.4, 59.2) ? Math.sin(t * 60) * 0.006 : 0);
      sc.g.position.set(x, PV, z); sc.g.rotation.set(on(t, 58.3, 59.2) ? -0.05 : 0, Math.PI / 2, 0);
      for (const wh of sc.wheels) wh.rotation.z = z * 4;
      sc.scratch.visible = t > 58.6;
      const b = beatOf(t, 56.8, 0.5), scared = on(t, 58.2, 59.4), seat = seatOf(0.55, TEEN), lift = PV + 0.3;
      if (t < 59.5) {
        you.go(t, { pos: V(x, 0, z - 0.05), lift, heading: V(-1, 0, -0.6), o: { mode: "sit", seat, expr: scared ? "alarm" : "grin", rig: X.holdRig(0.5, 1.2), xk: scared ? "s" : "" } });
        fra.go(t, { pos: V(x, 0, z + 0.38), lift, heading: V(-1, 0, -0.4), o: { mode: "sit", seat, expr: scared ? "alarm" : "laugh", xk: "" } });
      } else {   // off the scooter, on the road side, looking down at the long scratch
        you.go(t, { pos: V(x + 0.85, PV - 0.14, z - 0.15), heading: V(-1, 0, 0.2), o: { mode: "stand", expr: "nervous", hands: t > 60.0 ? "mouth" : undefined, xk: "" } });
        fra.go(t, { pos: V(x + 0.9, PV - 0.14, z + 0.65), heading: V(-1, 0, -0.3), o: { mode: "stand", expr: pick(["worried", "puzzled", "worried"] as Expr[], b), headTilt: -8, xk: "" },
          reach: t > 60.1 ? [{ side: "l", pt: sc.g.position.clone().add(V(0.25, 0.5, 0)) }] : undefined });
      }
    } };
  } },
  // S19 60.6-63.5 TOTALE DA PAGARE 0,00
  readShot("s19_totale", 60.6, 63.5, [[60.6, "motorino", 0.02, 0.48, 62], [62.0, "totale", 0.0, 0.42, 64], [63.5, "totale", 0.01, 0.36, 66]]),
  // S20 63.2-67.3 silence: "Tranne una cosa" - the last line prints very slowly: ARTICOLO NON PAGATO: 1 vocale non ascoltato. Durata 0:07. Inviato 8 mesi fa
  readShot("s20_tranne", 63.2, 67.3, [[63.2, "nonpagato", -0.03, 0.5, 66], [65.3, "vocale1", 0.0, 0.42, 66], [67.3, "durata", 0.0, 0.38, 68]]),
  // S21 67.0-69.6 your phone on the receipt: scroll to the very bottom, a 0:07 voice message with the blue dot; play: "Ehi. Mi manchi, scemo."
  { id: "s21_vocale", t0: 67.0, t1: 69.6, make: (M) => {
    const { w, R } = nightRoom(M);
    const p = R.at(sMid("durata") + 0.02, 0.0, 0.004).add(V(0.17, 0, 0));
    const frame = phoneShot(w, p, 0.1, [above(p, 0.25, 0.08, 67.0), above(p, 0.2, 0.065, 69.6)],
      (t) => { const scroll = Math.round(ss(67.0, 67.3, t) * 10) / 10, tap = t > 67.25 && t < 67.7 ? Math.round((t - 67.25) / 0.45 * 10) / 10 : 0, play = t < 67.41 ? -1 : Math.round(clamp01((t - 67.41) / 2.2) * 40) / 40; return `${scroll}|${play}|${tap}`; },
      (g, t) => { const scroll = Math.round(ss(67.0, 67.3, t) * 10) / 10, tap = t > 67.25 && t < 67.7 ? Math.round((t - 67.25) / 0.45 * 10) / 10 : 0, play = t < 67.41 ? -1 : Math.round(clamp01((t - 67.41) / 2.2) * 40) / 40; drawFra(g, scroll, play, 0, tap); });
    return { w, frame: (t) => { frame(t); R.update(1, revealAt(t), 0, 0); } };
  } },
  // S21b 69.3-70.6 the counter on the receipt ticks: Vocali ascoltati fino alla fine x3.400 -> x3.401
  readShot("s21b_contatore", 69.3, 70.6, [[69.3, "vocali", 0.03, 0.4, 62, 0.15], [70.6, "vocali", 0.035, 0.33, 64, 0.2]], true),
  // S22 70.3-72.53 your thumb holds the mic: you are recording a voice message for him. "Quanto tempo è che non lo senti?"
  { id: "s22_registra", t0: 70.3, t1: DURATION_S + 0.5, make: (M) => {
    const { w, R } = nightRoom(M);
    const p = R.at(sMid("durata") + 0.02, 0.0, 0.004).add(V(0.17, 0, 0));
    const frame = phoneShot(w, p, 0.1, [ck(70.3, p.clone().add(V(0.012, 0.2, 0.09)), p.clone().add(V(0, 0, 0.03)), 40), ck(DURATION_S + 0.5, p.clone().add(V(0.012, 0.16, 0.085)), p.clone().add(V(0, 0, 0.045)), 40)],
      (t) => String(Math.round(ss(70.5, 72.5, t) * 40)), (g, t) => drawFra(g, 1, 1, Math.max(0.01, ss(70.5, 72.5, t)), 0));
    return { w, frame: (t) => { frame(t); R.update(1, revealAt(t), 0, counterTick(t)); } };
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
