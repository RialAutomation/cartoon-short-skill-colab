// SET #12 test: the train station look-test frames. inputProps.view: "hook" | "platform" | "inside" | "nyc" | "paper".
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { pmrem, skyDome, armTo } from "./Kit";
import { loadTrainStation, TrainStation, CAR, DOOR, doorX, makeNewspaper } from "../../sets/train_station/train_station";
import { AliveActor } from "../../cast/alive";
import { LabLight, LAB_TICK, SU } from "../../cast/labchar";
import { NOINK } from "../../cast/ink";
import { softDot } from "../../cast/labpaint";
import { INK } from "../../cast/toon";
import type { Outfit, FrontOpts, Rig, ArmSpec, Pen, Expr } from "../../cast/toon";
import { dress } from "../../cast/cast_defs";
import { castLook, Who, HairCol } from "../../cast/uniforms";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CAST_SCALE = 1.25;
type P2 = [number, number];
// ---- outfits (clothes only; faces / hair from the recurring cast)
const SUIT_DARK = (tie: string) => ({ jacket: "#2a2e38", collar: "#f6f4ee", tie, trousers: "#22252c", pants: "#22252c", boots: "#1e1a18", plain: false });
const BLAZER = (c: string) => ({ jacket: c, collar: "#f6f4ee", trousers: "#2a2e38", pants: "#2a2e38", boots: "#3a2a20", plain: false });
const STUDENT = { jacket: "#24305a", collar: "#f6f4ee", tie: "#a02a2e", trousers: "#24305a", pants: "#24305a", boots: "#1e1a18", plain: false, purse: "#3a3a40" };
/** the pusher (oshiya): navy station jacket with brass buttons, navy cap with a badge ON TOP of the hair, white gloves */
const PUSHER = { jacket: "#22305a", collar: "#22305a", tie: "#141418", buttons: "#d4ac4c", badge: "#e3bf58", trousers: "#1c2440", pants: "#1c2440", boots: "#141418", capOnHair: "#1c2a4e", gloves: "#ffffff", plain: false };
const NYC_MAN = (c: string, hatC = "#3a3028") => ({ jacket: c, collar: "#f2ede0", tie: "#6a2a24", trousers: "#3a342c", pants: "#3a342c", boots: "#2a1f1a", hatOnHair: { kind: "fedora" as const, col: hatC }, plain: false });
const NYC_WOMAN = (c: string, hatC: string) => ({ jacket: c, collar: c, trousers: "#3a342c", pants: "#3a342c", boots: "#2a1f1a", hatOnHair: { kind: "cloche" as const, col: hatC, band: "#e8dcc0" }, plain: true });
const NYC_GUARD = { jacket: "#1e2430", collar: "#1e2430", buttons: "#b8923a", badge: "#c9a24a", trousers: "#1e2430", pants: "#1e2430", boots: "#141418", capOnHair: "#141822", plain: false, build: "stout" as const };

// ---- arm poses + props drawn on the card
/** holding a hand strap: the arm leaves the SIDE of the torso, elbow out and bent, the hand up BESIDE the head (outside the
 *  head silhouette, never behind it: no antenna arms) */
const strapPose = (side: "l" | "r") => (g: Rig): ArmSpec => { const ha = g.ha ?? 1.6 * g.Ta, s = side === "r" ? 1 : -1, S = side === "r" ? g.shR : g.shL;
  const e: P2 = [g.tcx + s * (ha + 22 * g.u), S[1] - 0.02 * g.HH], h: P2 = [g.tcx + s * (ha + 12 * g.u), g.crown + 0.05 * g.HH];
  return side === "r" ? { r: [e, h], rf: true } : { l: [e, h], lf: true }; };
const strapLoop = (side: "l" | "r") => (p: Pen, g: Rig) => { const H = side === "r" ? g.handR : g.handL; if (!H) return; const u = g.u;
  p.stroke([[H[0], H[1] - 12 * u], [H[0], H[1] - 60 * u]], 5 * u, "#e8e8e4"); p.ell(H[0], H[1] - 6 * u, 11 * u, 11 * u, null, 3.5 * u); p.dot(H[0], H[1], 7.2 * u, INK); };
const briefcaseAt = (side: "l" | "r", col = "#5a3a22") => (p: Pen, g: Rig) => { const H = side === "r" ? g.handR : g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1] + 18 * u;
  p.poly([[x - 26 * u, y - 4 * u], [x + 26 * u, y - 4 * u], [x + 26 * u, y + 30 * u], [x - 26 * u, y + 30 * u]], col, 2.8 * u); p.stroke([[x - 8 * u, y - 4 * u], [x - 8 * u, y - 12 * u], [x + 8 * u, y - 12 * u], [x + 8 * u, y - 4 * u]], 3 * u, INK); p.dot(H[0], H[1], 7.2 * u, INK); };
const gloveDots = (p: Pen, g: Rig) => { for (const H of [g.handL, g.handR]) if (H) p.ell(H[0], H[1], 7.6 * g.u, 7.6 * g.u, "#ffffff", 2.4 * g.u); };
const armband = (p: Pen, g: Rig) => { const u = g.u, x = g.shL[0] - 4 * u, y = g.shL[1] + 0.2 * g.HH; p.poly([[x - 9 * u, y - 6 * u], [x + 9 * u, y - 4 * u], [x + 9 * u, y + 5 * u], [x - 9 * u, y + 3 * u]], "#d0402e", 2 * u); };
/** squashed against the glass: a flat pale pressed patch on the cheek, a squeezed mouth, the tie flipped over the shoulder */
const squashed = (p: Pen, g: Rig) => { const u = g.u;
  p.ell(g.tcx + 10 * u, g.chin - 0.3 * g.HH, 30 * u, 22 * u, "rgba(255,236,220,0.75)", 0);
  p.stroke([[g.tcx - 4 * u, g.chin - 6 * u], [g.tcx + 30 * u, g.chin - 30 * u], [g.tcx + 44 * u, g.chin - 18 * u]], 7 * u, INK); p.stroke([[g.tcx - 4 * u, g.chin - 6 * u], [g.tcx + 30 * u, g.chin - 30 * u], [g.tcx + 44 * u, g.chin - 18 * u]], 4 * u, "#c8302a");
};

/** the tie flying up over the shoulder (a real tie shape: knot, tapered blade, pointed tip), never a line across the face */
const tieFlying = (p: Pen, g: Rig) => { const u = g.u, x0 = g.tcx, y0 = g.chin + 0.1 * g.HH, x1 = g.shR[0] + 4 * u, y1 = g.shR[1] - 0.2 * g.HH;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w0 = 6 * u, w1 = 15 * u;
  const pts: [number, number][] = [[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 + dx / L * 14 * u, y1 + dy / L * 14 * u], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]];
  p.poly(pts, "#c8302a", 2.6 * u); p.ell(x0, y0, 7 * u, 6 * u, "#a8241f", 2.4 * u); };
/** a sweat drop beside the head */
const sweat = (p: Pen, g: Rig) => { const u = g.u, x = g.tcx + (g.ha ?? 1.6 * g.Ta) + 6 * u, y = g.crown + 0.35 * g.HH;
  p.poly([[x, y - 14 * u], [x + 8 * u, y + 2 * u], [x, y + 9 * u], [x - 8 * u, y + 2 * u]], "#9fd4ff", 2.2 * u); };
/** puffed effort cheeks: two round pink cheek bumps */
const puffed = (p: Pen, g: Rig) => { const u = g.u, y = g.chin - 0.2 * g.HH, w = (g.ha ?? 1.6 * g.Ta) * 0.55;
  for (const s of [-1, 1]) p.ell(g.tcx + s * w, y, 13 * u, 10 * u, "rgba(232,120,110,0.55)", 0); };
/** a face flattened on the glass: a pale pressed patch over nose + cheek */
const glassSquash = (p: Pen, g: Rig) => { const u = g.u; p.ell(g.tcx, g.chin - 0.28 * g.HH, 40 * u, 26 * u, "rgba(255,238,224,0.6)", 0); };

/** reading a folded newspaper held up in both hands at chest height */
const paperPose = (g: Rig): ArmSpec => ({ l: [[g.tcx - 1.25 * g.Ta, g.shL[1] + 0.32 * g.HH], [g.tcx - 0.55 * g.Ta, g.shL[1] + 0.12 * g.HH]], lf: true, r: [[g.tcx + 1.25 * g.Ta, g.shR[1] + 0.32 * g.HH], [g.tcx + 0.55 * g.Ta, g.shR[1] + 0.12 * g.HH]], rf: true });
const heldPaper = (p: Pen, g: Rig) => { const u = g.u, L = g.handL, R2 = g.handR; if (!L || !R2) return; const x0 = L[0] - 6 * u, x1 = R2[0] + 6 * u, y0 = L[1] - 26 * u, y1 = L[1] + 40 * u;
  p.poly([[x0, y0], [x1, y0 + 3 * u], [x1, y1], [x0, y1 + 3 * u]], "#efe8d6", 2.6 * u);
  p.stroke([[x0 + 6 * u, y0 + 10 * u], [x1 - 6 * u, y0 + 12 * u]], 6 * u, "#2a2a2a");
  for (let i = 0; i < 4; i++) { const y = y0 + (24 + i * 9) * u; p.stroke([[x0 + 6 * u, y], [(x0 + x1) / 2 - 3 * u, y]], 2.4 * u, "#8a8478"); p.stroke([[(x0 + x1) / 2 + 3 * u, y], [x1 - 6 * u, y]], 2.4 * u, "#8a8478"); }
  p.dot(L[0], L[1], 7.2 * u, INK); p.dot(R2[0], R2[1], 7.2 * u, INK); };

type Actor = { a: AliveActor; c: THREE.Mesh; lights: LabLight[]; pos: THREE.Vector3; head: THREE.Vector3; opts: FrontOpts; reach?: () => THREE.Vector3[]; extra?: (p: Pen, g: Rig) => void; tag: string; sx?: number; sy?: number; pull?: number; shadow?: boolean };
type Spec = { who: Who; age?: "adult" | "teen" | "kid" | "older"; hair?: HairCol; clothes: Partial<Outfit>; pos: THREE.Vector3; head?: THREE.Vector3; opts?: FrontOpts; reach?: () => THREE.Vector3[]; extra?: (p: Pen, g: Rig) => void; sx?: number; sy?: number; pull?: number; shadow?: boolean };

const useStation = (style: "tokyo" | "nyc") => {
  const [res, setRes] = useState<{ ts: TrainStation } | null>(null);
  const [h] = useState(() => delayRender("train station set", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { loadTrainStation((f) => staticFile(f), undefined, { style }).then((ts) => document.fonts.ready.then(() => { setRes({ ts }); continueRender(h); }))
    .catch((e) => { console.error("set load failed", String(e)); continueRender(h); }); }, [h, style]);
  return res;
};

const Inner: React.FC<{ ts: TrainStation; view: string }> = ({ ts, view }) => {
  const { width, height } = useVideoConfig();
  const { camera, scene, gl } = useThree();
  const tok = ts.style === "tokyo";
  const W = useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
    const env = pmrem(gl), root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color(tok ? "#cfe0ee" : "#3a342c");
    ts.root.traverse((m) => { const s = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; if (s && "envMap" in s && !s.envMap) { s.envMap = env; s.envMapIntensity = 0.5; } });
    root.add(ts.root); if (tok) root.add(skyDome());
    root.add(new THREE.HemisphereLight(tok ? "#fff6e8" : "#ffe6c0", tok ? "#a89880" : "#5a4a3a", tok ? 1.15 : 0.95)); root.add(new THREE.AmbientLight("#fff6ea", tok ? 0.28 : 0.3));
    const sun = new THREE.DirectionalLight(tok ? "#fff2dc" : "#ffd8a8", tok ? 2.2 : 1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const s2 = sun.shadow.camera; s2.left = -12; s2.right = 12; s2.top = 12; s2.bottom = -12; s2.near = 0.5; s2.far = 60; root.add(sun); root.add(sun.target);
    const dot = softDot();
    const make = (sp: Spec, seed: number): Actor => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const look = castLook(sp.who, sp.age ?? "adult", sp.hair);
      const a = new AliveActor(root, dress(look, sp.clothes), lights, seed); a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; a.mat.uniforms.uRim.value.set(0.14, 0.12, 0.09);
      if (sp.pull) a.mat.uniforms.uPull.value = sp.pull;
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: dot, color: "#000000", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c);
      return { a, c, lights, pos: sp.pos, head: sp.head ?? V(0, 0, 1), opts: sp.opts ?? { mode: "stand", expr: "neutral" }, reach: sp.reach, extra: sp.extra, tag: "t" + seed, sx: sp.sx, sy: sp.sy, pull: sp.pull, shadow: sp.shadow };
    };
    const cx0 = ts.carX[0], d1 = cx0 + doorX(1), zIn = CAR.zc + CAR.hw - 0.16;   // car 0, door 2; just inside the door glass
    const specs: Spec[] = [];
    const seat = (0.5 - 0.06) / (SU * CAST_SCALE);
    if (view === "hook") {
      ts.setDoors(0.5, 0);
      const mx = d1 - 0.03, mz = -0.02;   // the pushed man, half in the doorway
      const backPts = () => [V(mx + 0.3, 0.78, mz), V(mx + 0.33, 0.97, mz)];
      const winL = d1 - 0.64, winR = d1 + 0.64, zg = CAR.zc + CAR.hw - 0.1;
      specs.push(
        // the pushed man: three-quarter into the car, leaning in, face big, mouth open in panic, sweat, tie flying, briefcase trailing
        { who: "main", clothes: { ...SUIT_DARK("#c8302a"), tie: undefined }, pos: V(mx, 0, mz), head: V(-1, 0, 0.3), opts: { mode: "stand", expr: "shock", tilt: -9, facing: -1,
            rig: (g: Rig) => ({ l: [[g.tcx - 1.25 * g.Ta, g.shL[1] + 0.4 * g.HH], [g.tcx - 1.1 * g.Ta, g.shL[1] + 0.75 * g.HH]], lf: false, r: [[g.tcx + 1.1 * g.Ta, g.shR[1] + 0.4 * g.HH], [g.tcx + 0.9 * g.Ta, g.shR[1] + 0.72 * g.HH]], rf: false }) },
          extra: (p, g) => { tieFlying(p, g); sweat(p, g); briefcaseAt("l")(p, g); } },
        // the pusher: three-quarter, cap on the hair, effort face with puffed cheeks, both white gloves flat on his back, leaning in
        { who: "second", clothes: { ...PUSHER, collar: "#22305a" }, pos: V(d1 + 0.76, 0, 0.18), head: V(-1, 0, 0.6), opts: { mode: "stand", expr: "pained", crouch: 0.22, tilt: -12, facing: -1 }, reach: backPts, extra: (p, g) => { armband(p, g); } },
        // the jammed crowd inside, pressed together in the doorway
        { who: "second", hair: "black", clothes: SUIT_DARK("#2f62b4"), pos: V(d1 - 0.35, 0, -0.55), head: V(0.3, 0, 1), opts: { mode: "stand", expr: "pained" }, shadow: false },
        { who: "female", hair: "auburn", clothes: BLAZER("#c8714a"), pos: V(d1 + 0.12, 0, -0.75), opts: { mode: "stand", expr: "nervous" }, shadow: false },
        // faces squashed on the door glass
        { who: "female", hair: "black", clothes: BLAZER("#8a3a4a"), pos: V(winR, 0, zg), opts: { mode: "stand", expr: "shock" }, extra: glassSquash, sx: 0.8, sy: 0.92, shadow: false },
      );
    } else if (view === "platform") {
      ts.setDoors(1, 0);
      // RUSH HOUR: 4 queues of 6-8 at the door marks (2 lines each), a pusher at each door, people walking past
      const WHO: Who[] = ["main", "second", "female"], HAIRS: (HairCol | undefined)[] = [undefined, "black", "brown", "black", "auburn", "blonde", "black"];
      const CL = [SUIT_DARK("#c8302a"), SUIT_DARK("#2f62b4"), BLAZER("#3a4a6a"), STUDENT, SUIT_DARK("#2e7a4a"), BLAZER("#c8714a"), SUIT_DARK("#6a4a2a"), BLAZER("#8a3a4a"), { ...STUDENT, tie: "#2f62b4" }, SUIT_DARK("#3a3e48"), BLAZER("#2e7a5e")];
      const EX: Expr[] = ["neutral", "nervous", "neutral", "worried", "stern", "neutral", "pained", "nervous"];
      let k = 0; const rr = (n: number) => { k = (k * 9301 + 49297) % 233280; return Math.floor((k / 233280) * n); };
      for (const [i, n] of [[0, 8], [1, 8], [2, 7]] as [number, number][]) {
        for (let j = 0; j < n; j++) { const col = j % 2 ? 0.42 : -0.42, row = Math.floor(j / 2), who = WHO[rr(3)], age = rr(6) === 0 ? "older" : rr(7) === 0 ? "teen" : "adult";
          const toCam = j !== 3;   // most turned toward the camera, a few looking at the door
          specs.push({ who, age: age as "adult", hair: HAIRS[rr(7)], clothes: CL[rr(CL.length)], pos: V(cx0 + doorX(i) + col + (row % 2 ? 0.2 : -0.05) + (rr(5) - 2) * 0.03, 0, 1.25 + row * 0.8),
            head: toCam ? V(1, 0, 0.5) : V(0.2, 0, -1), opts: { mode: "stand", expr: EX[rr(EX.length)], ...(rr(3) === 0 ? { rig: (g: Rig) => ({ r: [[g.tcx + 1.3 * g.Ta, g.shR[1] + 0.35 * g.HH], [g.tcx + 1.3 * g.Ta + 4 * g.u, g.chin + 0.62 * g.HH]], rf: false }), extra: briefcaseAt("r") } : {}) } });
        }
        // the pusher at this door: navy uniform, cap on the hair, white gloves, armband, facing the queue
        specs.push({ who: i % 2 ? "second" : "main", clothes: PUSHER, pos: V(cx0 + doorX(i) + 0.95, 0, 0.75), head: V(1, 0, 0.4), opts: { mode: "stand", expr: "stern", rig: (g: Rig) => ({ l: [[g.tcx - 1.4 * g.Ta, g.shL[1] + 0.25 * g.HH], [g.tcx - 1.7 * g.Ta - 12 * g.u, g.chin + 0.25 * g.HH]], lf: true }) }, extra: armband });
      }
      // walking past behind the queues
      specs.push(
        { who: "female", hair: "brown", clothes: BLAZER("#7a5a8a"), pos: V(cx0 + 0.0, 0, 4.9), head: V(1, 0, 0.5), opts: { mode: "stroll", phase: 0.3, expr: "neutral" } },
        { who: "main", hair: "black", clothes: SUIT_DARK("#a02a2e"), pos: V(cx0 - 3.7, 0, 5.0), head: V(0.6, 0, 1), opts: { mode: "stroll", phase: 0.7, expr: "worried" } },
      );
      // the packed car seen through the windows
      for (const [x, z] of [[-4.4, 0.6], [-3.2, 0.45], [-0.6, 0.6], [0.6, 0.45], [3.2, 0.6], [4.4, 0.4]] as [number, number][])
        specs.push({ who: WHO[rr(3)], hair: HAIRS[rr(7)], clothes: CL[rr(CL.length)], pos: V(cx0 + x, 0, CAR.zc + z), opts: { mode: "stand", expr: "nervous" }, shadow: false });
    } else if (view === "inside") {
      ts.setDoors(0, 0);
      // PACKED shoulder to shoulder all the way down the car, faces toward the camera, straps, a newspaper, bags
      const z = CAR.zc, x0 = cx0 + CAR.L / 2 - 1.3;
      const WHO: Who[] = ["main", "second", "female"], HAIRS: (HairCol | undefined)[] = [undefined, "black", "brown", "black", "auburn", "blonde", "black"];
      const CL = [SUIT_DARK("#c8302a"), SUIT_DARK("#2f62b4"), BLAZER("#3a4a6a"), STUDENT, SUIT_DARK("#2e7a4a"), BLAZER("#c8714a"), SUIT_DARK("#6a4a2a"), BLAZER("#8a3a4a"), { ...STUDENT, tie: "#2f62b4" }, SUIT_DARK("#3a3e48"), BLAZER("#2e7a5e")];
      const EX: Expr[] = ["nervous", "pained", "worried", "nervous", "shock", "pained", "worried", "stern"];
      let k = 7; const rr = (n: number) => { k = (k * 9301 + 49297) % 233280; return Math.floor((k / 233280) * n); };
      let row = 0;
      for (let x = x0 - 3.4; x > cx0 - CAR.L / 2 + 0.8; x -= 0.62, row++) for (const zz of [-0.5, 0, 0.5]) {
        const zx = zz + (row % 2 ? 0.16 : -0.1), who = WHO[rr(3)], side: "l" | "r" = zz < 0 ? "r" : "l", strap = zz !== 0 && (row < 3 || rr(3) > 0), near = row < 2;
        const extra = near && zz === 0 ? heldPaper : strap ? strapLoop(side) : undefined;
        specs.push({ who, age: rr(7) === 0 ? "older" : "adult", hair: HAIRS[rr(7)], clothes: CL[rr(CL.length)], pos: V(x + (rr(5) - 2) * 0.04, 0, z + zx), head: V(1, 0, -zx * 0.6),
          opts: { mode: "stand", expr: EX[rr(EX.length)], ...(near && zz === 0 ? { rig: paperPose } : strap ? { rig: strapPose(side) } : {}), ...(extra ? { extra } : {}) }, shadow: row < 4 });
      }
      // seated on the benches near the camera (bottom in the cushion, feet on the floor), bags on laps
      specs.push(
      );
    } else if (view === "nyc") {
      ts.setDoors(1, 0);
      // seen from INSIDE the packed car, out through the open door: the 1920s station behind (white tile, mosaic band +
      // name tablet, green iron columns, caged bulbs); the big guard shoves a fedora man's back into the car
      const d = cx0 + doorX(1), mz = 0.25;
      const shove = () => [V(d - 0.04, 1.12, -0.05), V(d + 0.24, 1.05, -0.05)];
      specs.push(
        { who: "main", clothes: NYC_MAN("#5a4a3a"), pos: V(d + 0.06, 0, -0.1), head: V(0.15, 0, -1), opts: { mode: "stand", expr: "shock", tilt: -5 } },
        { who: "second", clothes: NYC_GUARD, pos: V(d + 0.6, 0, 0.62), head: V(-1, 0, 0.5), opts: { mode: "stand", expr: "angry", talk: 3, crouch: 0.2, tilt: -8, facing: -1 }, reach: shove, sx: 1.15, sy: 1.1 },
        // the packed crowd inside, along both sides of the doorway (nearest = biggest)
        { who: "female", hair: "brown", clothes: NYC_WOMAN("#7a3a3a", "#5a2a2a"), pos: V(d - 0.47, 0, -0.8), head: V(0.4, 0, 1), opts: { mode: "stand", expr: "shock" }, shadow: false },
        { who: "second", hair: "black", clothes: { ...NYC_MAN("#4a3a2a"), hatOnHair: { kind: "fedora", col: "#5a5048" } }, pos: V(d + 0.32, 0, -0.95), head: V(-0.4, 0, 1), opts: { mode: "stand", expr: "pained" }, shadow: false },
        // more of the packed crowd, faces pressed at the car windows either side of the door
        { who: "second", age: "older", clothes: NYC_MAN("#5a4a3a", "#4a3a2a"), pos: V(d + 1.4, 0, -0.45), head: V(-0.2, 0, 1), opts: { mode: "stand", expr: "worried" }, shadow: false },
        // waiting on the platform behind them
        { who: "female", hair: "blonde", clothes: NYC_WOMAN("#2e4a5a", "#7a3a2a"), pos: V(d + 2.5, 0, 1.7), head: V(-0.6, 0, 1), opts: { mode: "stand", expr: "worried" } },
        { who: "main", age: "older", clothes: NYC_MAN("#3a3e48"), pos: V(d + 1.9, 0, 1.3), head: V(-0.6, 0, 1), opts: { mode: "stand", expr: "neutral" } },
        { who: "female", hair: "black", clothes: NYC_WOMAN("#5a5a3a", "#3a2a3a"), pos: V(d + 3.0, 0, 0.6), head: V(-0.8, 0, 1), opts: { mode: "stand", expr: "nervous" } },
      );
    }
    const cast = specs.map((sp, i) => make(sp, 3 + i * 4));
    let paper: THREE.Group | null = null;
    if (view === "paper") { paper = makeNewspaper(); paper.position.set(6.5, 0.53, 6.42); paper.rotation.set(-Math.PI / 2 + 0.05, 0, Math.PI + 0.12); root.add(paper); }
    return { root, sun, cast };
  }, [scene, gl, ts, view, tok]);
  const cam = camera as THREE.PerspectiveCamera;
  const cx0 = ts.carX[0];
  const shift = (v: { pos: THREE.Vector3; look: THREE.Vector3; fov: number }) => ({ pos: v.pos.clone().add(V(cx0, 0, 0)), look: v.look.clone().add(V(cx0, 0, 0)), fov: v.fov });
  const views: Record<string, { pos: THREE.Vector3; look: THREE.Vector3; fov: number }> = {
    hook: shift(ts.views.hook), platform: { pos: V(cx0 + 9.4, 2.9, 4.9), look: V(cx0 - 2.6, 1.05, 0.7), fov: 50 }, inside: shift(ts.views.inside),
    nyc: { pos: V(cx0 + doorX(1) - 2.2, 1.5, 4.3), look: V(cx0 + doorX(1) + 0.3, 1.95, -0.6), fov: 62 },
    paper: { pos: V(6.5, 2.5, 5.55), look: V(6.5, 0.5, 6.4), fov: 42 },
  };
  const ov = (getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } }).cam;
  const C = ov ? { pos: V(ov.pos[0], ov.pos[1], ov.pos[2]), look: V(ov.look[0], ov.look[1], ov.look[2]), fov: ov.fov ?? 40 } : views[view];
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.05; cam.far = 400; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const sunDir = V(-0.35, 0.8, 0.5).normalize();
  W.sun.target.position.copy(C.look); W.sun.position.copy(C.look).addScaledVector(sunDir, 30); W.sun.target.updateMatrixWorld();
  LAB_TICK.n = 1;
  const onCard = (a: AliveActor, pos: THREE.Vector3, pt: THREE.Vector3): P2 => {
    const m = a.mesh; m.scale.setScalar(CAST_SCALE); a.placeAt(pos, cam); m.updateMatrixWorld();
    const n = V(0, 0, 1).applyQuaternion(m.quaternion), c = cam.position, dir = pt.clone().sub(c), tt = n.dot(m.position.clone().sub(c)) / n.dot(dir), hit = c.clone().addScaledVector(dir, tt);
    const loc = m.worldToLocal(hit); return [Math.round((loc.x / SU + 300) / 6) * 6, Math.round((975 - loc.y / SU) / 6) * 6];
  };
  for (const w of W.cast) {
    let opts = w.opts;
    if (w.reach) { const pts = w.reach().map((pt) => onCard(w.a, w.pos, pt)).sort((p, q) => p[0] - q[0]);
      const rigs = [armTo("l", pts[0][0], pts[0][1], 1.7, true), armTo("r", pts[pts.length - 1][0], pts[pts.length - 1][1], 1.7, true)];
      opts = { ...opts, rig: (g: Rig) => Object.assign({}, ...rigs.map((f) => f(g))), extra: w.extra, xk: w.tag + pts.join(",") }; }
    else if (w.extra && !opts.extra) opts = { ...opts, extra: w.extra, xk: w.tag };
    w.a.update(cam, 0.6, { pos: w.pos, heading: w.head, scale: CAST_SCALE, key: sunDir }, opts);
    if (w.sx || w.sy) { w.a.mesh.scale.x *= w.sx ?? 1; w.a.mesh.scale.y *= w.sy ?? 1; }
    w.c.visible = w.shadow !== false; w.c.position.set(w.pos.x, w.pos.y + 0.012, w.pos.z + 0.02); w.c.scale.setScalar(CAST_SCALE);
    const p = w.a.base, k = w.lights[0]; k.pos.copy(p).addScaledVector(sunDir, 3).add(V(0, 1, 0)); k.col.set("#fff2dc").multiplyScalar(0.92);
    const u = w.a.mat.uniforms; u.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(w.lights[i].col.r, w.lights[i].col.g, w.lights[i].col.b));
    u.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(w.lights[i].pos)); u.lr.value[0] = 30; u.uAmb.value.set(0.32, 0.31, 0.3); u.uHazeK.value = 0;
  }
  return null;
};
export const TrainTest: React.FC = () => {
  const view = ((getInputProps() as { view?: string }).view ?? "platform");
  const r = useStation(view === "nyc" ? "nyc" : "tokyo"); const { width, height } = useVideoConfig();
  if (!r) return null;
  return (
    <AbsoluteFill style={{ background: "#cfe0ee" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 40, near: 0.05, far: 400 }}>
        <Inner ts={r.ts} view={view} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
void DOOR;
