// KIT test scene: the sedan (police / regular) parked in front of the police station, the cast as ALIVE cards.
// inputProps.scene: "police" | "regular" | "station_closed" | "station_open" | "clip" (the 3 s back-seat action).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { makeCar, CarObj, pulseBar } from "../../sedan/sedan";
import { makeStation } from "../../station/station";
import { AliveActor } from "../../cast/alive";
import { LabLight, LAB_TICK, SU } from "../../cast/labchar";
import { NOINK } from "../../cast/ink";
import { softDot } from "../../cast/labpaint";
import { INK } from "../../cast/toon";
import type { Outfit, FrontOpts, Rig, ArmSpec, Pen } from "../../cast/toon";
import { dress } from "../../cast/cast_defs";
import { castLook, uniformed, TROOPER, CITY_POLICE, CASUAL } from "../../cast/uniforms";
import { woman as womanAt, cop as copAt, headTop, doorK, FPS } from "./choreo";
import { cloudHD } from "../../common/paint";

type P2 = [number, number];
type Scene = "police" | "regular" | "station_closed" | "station_open" | "clip";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const q = (x: number, s: number) => Math.round(x / s) * s;
const ROAD_Y = -0.1;

// ---- sky + env ----
export const skyCanvas = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#6f9fd2"); gr.addColorStop(0.35, "#a9c8e6"); gr.addColorStop(0.5, "#e6eef2"); gr.addColorStop(0.52, "#8a8c86"); gr.addColorStop(1, "#5a5c58");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); return c;
};
export const pmrem = (gl: THREE.WebGLRenderer) => { const t = new THREE.CanvasTexture(skyCanvas()); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(gl); const e = pm.fromEquirectangular(t).texture; pm.dispose(); return e; };
export const skyDome = () => {
  const c = document.createElement("canvas"); c.width = 16; c.height = 512; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5f93cc"); gr.addColorStop(0.3, "#8fb8e0"); gr.addColorStop(0.47, "#d4e4ee"); gr.addColorStop(0.5, "#e8eef0"); gr.addColorStop(1, "#e8eef0");
  g.fillStyle = gr; g.fillRect(0, 0, 16, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; return m;
};

// ---- arm helpers (from Shop with a Cop cast.ts) ----
export const armTo = (side: "l" | "r", hx: number, hy: number, reach = 1.15, front = false) => (g: Rig): ArmSpec => {
  const S = side === "l" ? g.shL : g.shR, s = side === "l" ? -1 : 1;
  let dx = hx - S[0], dy = hy - S[1]; const d = Math.hypot(dx, dy), max = reach * g.HH;
  if (d > max) { dx *= max / d; dy *= max / d; }
  const h: P2 = [S[0] + dx, S[1] + dy], e: P2 = [S[0] + dx * 0.5 + s * 0.16 * g.HH, S[1] + dy * 0.5 + 0.12 * g.HH];
  return side === "l" ? { l: [e, h], lf: front } : { r: [e, h], rf: front };
};
export const fists = (p: Pen, g: Rig) => { if (g.handL) p.dot(g.handL[0], g.handL[1], 7.5 * g.u, INK); if (g.handR) p.dot(g.handR[0], g.handR[1], 7.5 * g.u, INK); };
/** both hands together in front (cuffed), normal-size steel cuffs on the wrists with a short chain */
const wristsRig = (g: Rig): ArmSpec => ({ l: [[g.tcx - 1.15 * g.Ta, g.shL[1] + 0.42 * g.HH], [g.tcx - 9 * g.u, g.chin + 0.42 * g.HH]], r: [[g.tcx + 1.15 * g.Ta, g.shR[1] + 0.42 * g.HH], [g.tcx + 9 * g.u, g.chin + 0.42 * g.HH]], lf: true, rf: true });
const cuffs = (p: Pen, g: Rig) => {
  const u = g.u, W: P2[] = [];
  for (const [H, side] of [[g.handL, -1], [g.handR, 1]] as [P2 | undefined, number][]) {
    if (!H) continue; const c: P2 = [H[0] + side * 9 * u, H[1] - 4 * u]; W.push(c);
    p.arc(c[0], c[1], 6.5 * u, 7.5 * u, 0, 360, 6 * u, INK); p.arc(c[0], c[1], 6.5 * u, 7.5 * u, 0, 360, 3 * u, "#d8dce2"); p.dot(H[0], H[1], 7.5 * u, INK);
  }
  if (W.length === 2) { const [a, b] = W; for (let i = 1; i <= 2; i++) { const t = i / 3, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + 4 * u; p.arc(x, y, 3 * u, 2.4 * u, 0, 360, 3.4 * u, INK); p.arc(x, y, 3 * u, 2.4 * u, 0, 360, 1.5 * u, "#d8dce2"); } }
};

type Who = { a: AliveActor; contact: THREE.Mesh; lights: LabLight[]; scale: number };
const SCALE = { woman: 0.95, cop: 1.0 };

const Inner: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig(), aspect = width / height;
  const { camera, scene: sc, gl } = useThree();
  const W = useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
    const env = pmrem(gl); sc.environment = null;
    const root = new THREE.Group(); sc.add(root);
    root.add(skyDome());
    for (let i = 0; i < 6; i++) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: cloudHD(i + 2), transparent: true, depthWrite: false, fog: false }));
      const a = -1.1 + i * 0.45; cl.position.set(Math.sin(a) * 200, 45 + (i % 3) * 14, -Math.cos(a) * 200); cl.lookAt(0, 30, 0); cl.renderOrder = -9; root.add(cl); }
    const hemi = new THREE.HemisphereLight("#e8f0fa", "#9a9486", 1.25); root.add(hemi);
    const amb = new THREE.AmbientLight("#ffffff", 0.22); root.add(amb);
    const sun = new THREE.DirectionalLight("#fff2dc", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const sc2 = sun.shadow.camera; sc2.left = -14; sc2.right = 14; sc2.top = 14; sc2.bottom = -14; sc2.near = 1; sc2.far = 120; root.add(sun); root.add(sun.target);
    const st = makeStation(env); root.add(st.g);
    const car = makeCar(env, { kind: scene === "regular" ? "sedan" : "city", paint: scene === "regular" ? "#b8352e" : undefined });
    const carPos = V(0.6, ROAD_Y, 7.35); car.g.position.copy(carPos); root.add(car.g);
    if (scene.startsWith("station")) car.g.visible = false;
    const dot = softDot();
    const mk = (o: Outfit, seed: number, scale: number): Who => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const a = new AliveActor(root, o, lights, seed); a.limit = 12;
      a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; a.mat.uniforms.uRim.value.set(0.14, 0.12, 0.09);
      a.mesh.scale.setScalar(scale);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: dot, color: "#000000", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c);
      return { a, contact: c, lights, scale };
    };
    const woman = mk(dress(castLook("female", "adult", "brown"), { ...CASUAL, hoodie: "#c8553a" }), 3, SCALE.woman);
    const cop = mk(uniformed("second", "adult", TROOPER), 11, SCALE.cop);
    const cop2 = mk(uniformed("female", "adult", CITY_POLICE, "black"), 23, SCALE.cop);
    return { root, sun, hemi, st, car, carPos, woman, cop, cop2 };
  }, [sc, gl, scene]);

  const cam = camera as THREE.PerspectiveCamera;
  const t = f / FPS;
  LAB_TICK.n = f + 1;
  // ---- per-scene camera + state ----
  const sunDir = V(-0.45, 0.72, 0.55).normalize();
  type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
  const toW = (p: THREE.Vector3) => p.clone().add(W.carPos);
  let C: Cam;
  if (scene === "police" || scene === "regular") C = { pos: toW(V(-5.0, 1.15, 11.4)), look: toW(V(-0.1, 1.2, 0.6)), fov: 42 };
  else if (scene === "station_closed") C = { pos: V(4.6, 1.8, 15.0), look: V(1.3, 3.5, 0), fov: 52 };
  else if (scene === "station_open") C = { pos: V(2.0, 1.9, 6.6), look: V(0.1, 1.55, 0.0), fov: 46 };
  else { const k = t / 3; C = { pos: toW(V(-0.75 + 0.1 * k, 1.35, 7.4 - 0.35 * k)), look: toW(V(-1.0, 0.85, 1.3)), fov: 44 }; }
  const ov = getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number; car?: boolean }; door?: number };
  if (ov.cam) { const P = V(ov.cam.pos[0], ov.cam.pos[1], ov.cam.pos[2]), L = V(ov.cam.look[0], ov.cam.look[1], ov.cam.look[2]); C = { pos: ov.cam.car ? toW(P) : P, look: ov.cam.car ? toW(L) : L, fov: ov.cam.fov ?? 40 }; }
  cam.fov = C.fov; cam.aspect = aspect; cam.near = 0.05; cam.far = 700; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  // sun shadow follows the look point
  W.sun.target.position.copy(C.look); W.sun.position.copy(C.look).addScaledVector(sunDir, 50); W.sun.target.updateMatrixWorld();
  // doors
  W.car.setDoor(ov.door ?? (scene === "clip" ? doorK(t) : scene === "police" ? 1 : 0));
  W.st.setDoor(scene === "station_open" ? 1 : 0);
  pulseBar(W.car, t, 0);
  // characters
  const all = [W.woman, W.cop, W.cop2];
  all.forEach((w) => { w.a.mesh.visible = false; w.contact.visible = false; });
  const light = (who: Who) => {
    const p = who.a.base, [k] = who.lights; k.pos.copy(p).addScaledVector(sunDir, 3).add(V(0, 1, 0)); k.col.set("#fff2dc").multiplyScalar(0.95); k.range = 30;
    const u = who.a.mat.uniforms; u.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(who.lights[i].col.r, who.lights[i].col.g, who.lights[i].col.b));
    u.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(who.lights[i].pos)); u.lr.value[0] = 30; u.lr.value[1] = 1; u.lr.value[2] = 1;
    u.uAmb.value.set(0.29, 0.3, 0.35); u.uHazeK.value = 0;
  };
  const put = (who: Who, pos: THREE.Vector3, st: { vel?: THREE.Vector3; heading?: THREE.Vector3; view?: "front" | "back" }, opts: FrontOpts, shadowY?: number) => {
    who.a.mesh.visible = true;
    who.a.update(cam, t, { pos, vel: st.vel, heading: st.heading, view: st.view, scale: who.scale, key: sunDir }, opts);
    who.contact.visible = shadowY !== undefined; if (shadowY !== undefined) { who.contact.position.set(pos.x, shadowY + 0.012, pos.z + 0.02); who.contact.scale.setScalar(who.scale); }
    light(who);
  };
  /** a world point projected onto who's card (design units) */
  const onCard = (who: Who, pos: THREE.Vector3, pt: THREE.Vector3): P2 => {
    const m = who.a.mesh; m.scale.setScalar(who.scale); who.a.placeAt(pos, cam); m.updateMatrixWorld();
    const n = V(0, 0, 1).applyQuaternion(m.quaternion), c = cam.position, dir = pt.clone().sub(c), tt = n.dot(m.position.clone().sub(c)) / n.dot(dir), hit = c.clone().addScaledVector(dir, tt);
    const loc = m.worldToLocal(hit); return [q(loc.x / SU + 400 - 100, 6), q(975 - loc.y / SU, 6)];
  };
  if (scene === "station_open") {
    // a city police officer walking IN through the open door (back view), mid-stride on the threshold
    const p = W.st.doorway.clone().add(V(0.05, 0, 0.12));
    put(W.cop2, p, { vel: V(0, 0, -0.9) }, { mode: "stroll", phase: 0.3, expr: "neutral" }, p.y);
  }
  if (scene === "police" || scene === "regular") {
    if (scene === "police") put(W.cop, toW(V(-2.3, 0, 1.5)), { heading: V(0.4, 0, 1) }, { mode: "stand", expr: "stern" }, ROAD_Y);
  }
  if (scene === "clip") {
    const w = womanAt(t), wp = toW(w.pos);
    const wOpts: FrontOpts = { mode: w.mode, expr: w.expr as never, phase: w.phase, crouch: w.crouch || undefined, ...(w.front ? { rig: wristsRig, extra: cuffs, xk: "cuffs" } : {}) };
    put(W.woman, wp, { vel: w.vel.length() > 0.15 ? w.vel : undefined, heading: w.heading, view: w.front ? "front" : undefined }, wOpts, w.mode === "sit" ? undefined : wp.y);
    const c = copAt(t, headTop(w, SCALE.woman)), cp = toW(c.pos);
    const cOpts: FrontOpts = { mode: c.mode, expr: c.expr as never, crouch: c.crouch || undefined, tilt: c.tilt || undefined };
    if (c.hand) { const [hx, hy] = onCard(W.cop, cp, toW(c.hand)); const sd = hx < 300 ? "l" : "r"; cOpts.rig = armTo(sd, hx, hy, 2.4, true); cOpts.extra = fists; cOpts.xk = `h${sd}${hx},${hy}`; }
    put(W.cop, cp, { vel: c.vel.length() > 0.15 ? c.vel : undefined, heading: c.heading }, cOpts, cp.y);
  }
  return null;
};

const useReady = () => {
  const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { document.fonts.ready.then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};
export const KitTest: React.FC = () => {
  const ready = useReady(); const { width, height } = useVideoConfig();
  const scene = ((getInputProps() as { scene?: Scene }).scene ?? "police") as Scene;
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#dfe8ee" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 40, near: 0.05, far: 700 }}>
        <Inner scene={scene} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
