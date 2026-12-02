// LOOK TEST for "Lo scontrino – Ep. 1": the main sets + the hero prop + the cast, one still per shot.
// inputProps.shot: "hook" (night hall, the receipt sliding under the door) | "receipt" (header close-up) |
//                  "giacca" (day hall: Mamma holds out the jacket) | "panini" (kitchen: Mamma making school sandwiches)
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { EffectComposer, RenderPass, EffectPass, BloomEffect } from "postprocessing";
import { AliveActor } from "./cast/alive";
import { LabLight, LAB_TICK, SU } from "./cast/labchar";
import { NOINK } from "./cast/ink";
import { softDot } from "./cast/labpaint";
import { INK } from "./cast/toon";
import type { FrontOpts, Rig, ArmSpec, Pen, Outfit } from "./cast/toon";
import { dress, BOY_LOOK } from "./cast/cast_defs";
import { castLook } from "./cast/uniforms";
import { loadModels, buildHall, buildKitchen, Models, KX } from "./sets";
import { receiptCanvas, floorPath, makeReceipt, LINES_EP1 } from "./receipt";

type P2 = [number, number];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const CAST_SCALE = 1.25;
export type Shot = "hook" | "receipt" | "giacca" | "panini";

// ---- cast (recurring cast only; outfits for this story) ----
/** MAMMA = the FEMALE cast (traced ponytail): cream top under a terracotta cardigan, jeans */
const MAMMA: Outfit = dress(castLook("female", "adult"), { jacket: "#f1e8d6", hoodie: "#b8603f", jeans: "#4a628a", trousers: undefined, pants: "#4a628a", boots: "#7a4a30", plain: true });
/** the KID (you, as a boy) = BOY cast: yellow tee, red jacket's owner, shorts-length jeans */
const KID: Outfit = dress(BOY_LOOK, { jacket: "#f0c44c", jeans: "#3e5f8f", trousers: undefined, pants: "#3e5f8f", boots: "#e8e2d4", plain: true });

const armTo = (side: "l" | "r", hx: number, hy: number, reach = 1.15, front = false) => (g: Rig): ArmSpec => {
  const S = side === "l" ? g.shL : g.shR, s = side === "l" ? -1 : 1;
  let dx = hx - S[0], dy = hy - S[1]; const d = Math.hypot(dx, dy), max = reach * g.HH;
  if (d > max) { dx *= max / d; dy *= max / d; }
  const h: P2 = [S[0] + dx, S[1] + dy], e: P2 = [S[0] + dx * 0.5 + s * 0.16 * g.HH, S[1] + dy * 0.5 + 0.12 * g.HH];
  return side === "l" ? { l: [e, h], lf: front } : { r: [e, h], rf: front };
};
const mitt = (p: Pen, H?: P2, u = 1) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };
/** the red kid's jacket held up by its collar in the screen-right hand (hangs below the hand, below her chin) */
const jacketInHand = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1] + 6 * u, w = 38 * u, h = 70 * u, col = "#d4472e", dk = "#a8331f";
  p.poly([[x - w * 0.7, y], [x - w * 1.25, y + h * 0.25], [x - w * 1.3, y + h * 0.9], [x - w * 0.95, y + h * 0.92], [x - w * 0.8, y + h * 0.35]], col, 3.2 * u);
  p.poly([[x + w * 0.7, y], [x + w * 1.25, y + h * 0.25], [x + w * 1.3, y + h * 0.9], [x + w * 0.95, y + h * 0.92], [x + w * 0.8, y + h * 0.35]], col, 3.2 * u);
  p.poly([[x - w * 0.75, y], [x + w * 0.75, y], [x + w * 0.85, y + h], [x - w * 0.85, y + h]], col, 3.4 * u);
  p.poly([[x - w * 0.5, y - 4 * u], [x + w * 0.5, y - 4 * u], [x + w * 0.35, y + 14 * u], [x - w * 0.35, y + 14 * u]], dk, 2.6 * u);
  p.stroke([[x, y + 12 * u], [x, y + h - 2 * u]], 2.4 * u, INK);
  p.poly([[x - w * 0.62, y + h * 0.6], [x - w * 0.15, y + h * 0.6], [x - w * 0.15, y + h * 0.8], [x - w * 0.62, y + h * 0.8]], dk, 2 * u);
  p.poly([[x + w * 0.15, y + h * 0.6], [x + w * 0.62, y + h * 0.6], [x + w * 0.62, y + h * 0.8], [x + w * 0.15, y + h * 0.8]], dk, 2 * u);
  mitt(p, H, u);
};
/** a butter knife in the screen-left hand, blade pointing down-in toward the board */
const knifeInHand = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1];
  p.poly([[x + 2 * u, y + 2 * u], [x + 30 * u, y + 26 * u], [x + 33 * u, y + 22 * u], [x + 6 * u, y - 3 * u]], "#d8dce2", 2.2 * u);
  p.poly([[x - 12 * u, y - 12 * u], [x + 2 * u, y + 2 * u], [x + 6 * u, y - 3 * u], [x - 8 * u, y - 16 * u]], "#8a5a34", 2.2 * u);
  mitt(p, H, u);
};
/** school backpack straps over the shoulders (front view) */
const straps = (p: Pen, g: Rig) => {
  const u = g.u;
  for (const S of [g.shL, g.shR]) p.stroke([[S[0] + (S === g.shL ? 10 : -10) * u, S[1] - 4 * u], [S[0] + (S === g.shL ? 14 : -14) * u, g.torsoBot - 10 * u]], 7 * u, "#2f6eb8");
  mitt(p, g.handL, u); mitt(p, g.handR, u);
};

// ---- per-shot staging ----
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
const CAMS: Record<Shot, Cam> = {
  hook: { pos: V(0.3, 0.26, 2.05), look: V(0.0, 0.32, 0.25), fov: 52 },
  receipt: { pos: V(0.0, 0.3, 0.45), look: V(0.0, 0.0, 0.88), fov: 44 },
  giacca: { pos: V(-0.46, 1.2, 6.0), look: V(-0.44, 0.98, 1.0), fov: 47 },
  panini: { pos: V(KX - 0.28, 1.15, 7.6), look: V(KX - 0.22, 0.92, 2.0), fov: 53 },
};

const useWorld = () => {
  const [res, setRes] = useState<Models | null>(null);
  const [h] = useState(() => delayRender("models", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { loadModels((f) => staticFile(f)).then((m) => document.fonts.ready.then(() => { setRes(m); continueRender(h); }))
    .catch((e) => { console.error("load failed", String(e)); continueRender(h); }); }, [h]);
  return res;
};

const Inner: React.FC<{ M: Models; shot: Shot }> = ({ M, shot }) => {
  const { width, height } = useVideoConfig();
  const { camera, scene, gl, size } = useThree();
  const night = shot === "hook" || shot === "receipt";
  const W = useMemo(() => {
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = night ? 1.25 : 1.05;
    const root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color(night ? "#1c1714" : "#cfe0ee");
    const hall = buildHall(M, night ? "night" : "day"); root.add(hall.root);
    const kit = buildKitchen(M); root.add(kit.root);
    // receipt: lying from under the door into the hall, its top curling up at the hall end
    const widthM = 0.13, rc = receiptCanvas(LINES_EP1, { widthPx: 1024, widthM, lengthM: 1.04, leadM: 0.27 });
    const path = floorPath({ x: 0.02, y: 0.004, zTip: 1.18, zDoor: -0.1, curlR: 0.04, curlTurn: 0.85, tail: 0.15 });
    const rec = makeReceipt(path, widthM, rc.tex, rc.texLenM, { flipU: true, glow: night ? 0.16 : 0.05 });
    rec.visible = night; root.add(rec);
    // light: night = warm lamp + the porch glow under the door + a faint cool-neutral fill so nothing goes black;
    //        day = warm sun through the open door / kitchen window + sky fill
    const amb = new THREE.HemisphereLight(night ? "#ffe2c4" : "#fff4e6", night ? "#3a2e28" : "#b49a7c", night ? 0.55 : 1.15); root.add(amb);
    root.add(new THREE.AmbientLight("#fff2e2", night ? 0.12 : 0.3));
    const sun = new THREE.DirectionalLight("#fff0d8", night ? 0 : 2.1); sun.castShadow = !night; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 40; root.add(sun); root.add(sun.target);
    if (night) { const porch = new THREE.PointLight("#ffc47e", 0.7, 1.4, 2); porch.position.set(0, 0.05, 0.12); root.add(porch); }
    if (shot === "giacca") hall.door.rotation.y = -1.15;   // the front door open into the hall: daylight + garden outside
    // cast
    const dot = softDot();
    const mk = (o: Outfit, seed: number) => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const a = new AliveActor(root, o, lights, seed); a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; a.mat.uniforms.uRim.value.set(0.14, 0.12, 0.09);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: dot, color: "#000000", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c); return { a, c, lights };
    };
    type C = { a: AliveActor; c: THREE.Mesh; lights: LabLight[]; pos: THREE.Vector3; head: THREE.Vector3; opts: FrontOpts; reach?: { side: "l" | "r"; pt: THREE.Vector3 }; scale: number };
    const cast: C[] = [];
    if (shot === "giacca") {
      cast.push({ ...mk(MAMMA, 3), pos: V(-0.72, 0, 1.25), head: V(0.6, 0, 0.8), opts: { mode: "stand", expr: "smile", extra: jacketInHand, xk: "jk" }, reach: { side: "r", pt: V(-0.3, 0.95, 1.25) }, scale: CAST_SCALE });
      cast.push({ ...mk(KID, 9), pos: V(0.25, 0, 0.75), head: V(-0.7, 0, 0.6), opts: { mode: "stand", expr: "sly", extra: straps, xk: "bp" }, scale: CAST_SCALE * 0.74 });
    }
    if (shot === "panini") {
      const S = kit.spots;
      cast.push({ ...mk(MAMMA, 3), pos: S.mom, head: V(0.5, 0, 1), opts: { mode: "stand", expr: "smile", extra: knifeInHand, xk: "kn" }, reach: { side: "l", pt: S.board.clone().add(V(-0.05, 0.08, 0)) }, scale: CAST_SCALE });
      cast.push({ ...mk(KID, 9), pos: S.kid, head: V(-0.8, 0, 0.6), opts: { mode: "stand", expr: "smile", extra: straps, xk: "bp" }, reach: { side: "l", pt: V(KX + 0.42, 0.86, 2.0) }, scale: CAST_SCALE * 0.74 });
    }
    return { root, hall, kit, sun, cast };
  }, [M, shot, gl, scene, night]);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new EffectPass(camera, new BloomEffect({ luminanceThreshold: 0.82, luminanceSmoothing: 0.25, intensity: night ? 0.85 : 0.35, mipmapBlur: true, radius: 0.62 })));
    return c;
  }, [gl, scene, camera, night]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useFrame(() => { composer.render(); }, 1);

  const cam = camera as THREE.PerspectiveCamera;
  const C = CAMS[shot];
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.02; cam.far = 200; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const sunDir = shot === "panini" ? V(-0.2, 0.75, -0.62).normalize() : V(0.15, 0.7, -0.7).normalize();
  if (!night) { W.sun.target.position.copy(C.look); W.sun.position.copy(C.look).addScaledVector(sunDir, 14); W.sun.target.updateMatrixWorld(); }
  LAB_TICK.n = 1;
  const onCard = (a: AliveActor, pos: THREE.Vector3, scale: number, pt: THREE.Vector3): P2 => {
    const m = a.mesh; m.scale.setScalar(scale); a.placeAt(pos, cam); m.updateMatrixWorld();
    const n = V(0, 0, 1).applyQuaternion(m.quaternion), c = cam.position, dir = pt.clone().sub(c), tt = n.dot(m.position.clone().sub(c)) / n.dot(dir), hit = c.clone().addScaledVector(dir, tt);
    const loc = m.worldToLocal(hit); return [Math.round((loc.x / SU + 300) / 6) * 6, Math.round((975 - loc.y / SU) / 6) * 6];
  };
  const keyPos = night ? W.hall.lamp.position : C.look.clone().addScaledVector(sunDir, 3).add(V(0, 1, 0));
  for (const w of W.cast) {
    if (w.reach) { const pt = onCard(w.a, w.pos, w.scale, w.reach.pt); const r = armTo(w.reach.side, pt[0], pt[1], 1.6, true); const ex = w.opts.extra;
      w.opts = { ...w.opts, rig: r, extra: ex, xk: (w.opts.xk ?? "") + pt.join(",") }; }
    w.a.update(cam, 0.6, { pos: w.pos, heading: w.head, scale: w.scale, key: keyPos.clone().sub(w.pos).normalize() }, w.opts);
    w.c.position.set(w.pos.x, w.pos.y + 0.012, w.pos.z + 0.02); w.c.scale.setScalar(w.scale * 1.1);
    const k = w.lights[0]; k.pos.copy(keyPos); k.col.set(night ? "#ffc888" : "#fff0dc").multiplyScalar(0.95);
    const u = w.a.mat.uniforms; u.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(w.lights[i].col.r, w.lights[i].col.g, w.lights[i].col.b));
    u.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(w.lights[i].pos)); u.lr.value[0] = 30; u.uAmb.value.set(0.36, 0.33, 0.30); u.uHazeK.value = 0;
  }
  return null;
};

export const LookTest: React.FC = () => {
  const M = useWorld(); const { width, height } = useVideoConfig();
  const shot = ((getInputProps() as { shot?: Shot }).shot ?? "hook");
  if (!M) return null;
  return (
    <AbsoluteFill style={{ background: "#1c1714" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, depth: true }} camera={{ fov: 45, near: 0.02, far: 200 }}>
        <Inner M={M} shot={shot} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
