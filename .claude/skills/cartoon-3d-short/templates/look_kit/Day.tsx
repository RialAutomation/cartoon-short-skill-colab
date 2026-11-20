// Style lab round 2: sunlit rail-yard porch, ONE continuous camera (hold low by the rails -> fast fly-move ->
// hold on the character hammering the vending machine, sparks). Post: thick world ink -> lens blur -> travel blur
// -> bloom (glints, sun, sparks only) -> Neutral tone map -> grade fitted to the measured reference numbers.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GradeParams } from "./grade";
import { MotionBlurEffect } from "./motionblur";
import { buildDay, ACTOR, STRIKES, DECK_Y } from "./day";
import { LabActor } from "./labchar";
import { softDot } from "./labpaint";
import type { Outfit } from "./toon";

export const DAY_FRAMES = 150;
export const GRADE_SUN: GradeParams = {
  ky: [0, 0.075, 0.24, 0.55, 0.82, 0.94, 1],
  sat: [1.12, 1.22, 1.08],
  tintS: [0.03, -0.006], tintM: [-0.006, 0.006], tintH: [-0.02, 0.012],
  vig: [0.12, 0.45],
};
type V3 = [number, number, number];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ss = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// One take. HOOK: frame 0 is already a fast push on the character mid-swing (first hit + sparks at 0.17 s), then a
// fly-move back out over the porch edge to a low hold by the rails looking back at the porch while he keeps hitting.
const B = { f0: 0, f1: 40, p0: [0.95, 1.5, 1.15] as V3, p1: [0.25, 1.32, 0.3] as V3, l0: [-0.6, 1.3, -2.1] as V3, l1: [-0.8, 1.38, -2.1] as V3, dof: 16 };
const A = { f0: 58, f1: DAY_FRAMES - 1, p0: [1.0, 0.85, 4.7] as V3, p1: [0.25, 0.92, 4.35] as V3, l0: [-0.6, 1.25, -2.0] as V3, l1: [-0.8, 1.3, -2.0] as V3, dof: 9 };
export const camAt = (f: number) => {
  const kb = (f - B.f0) / (B.f1 - B.f0), ka = (f - A.f0) / (A.f1 - A.f0);
  // B starts at full speed (no ease-in) and decelerates; A drifts on a gentle ease
  const eb = 1 - (1 - clamp01(kb)) ** 2, pb = L3(B.p0, B.p1, eb), lb = L3(B.l0, B.l1, eb);
  const pa = L3(A.p0, A.p1, ss(Math.max(0, ka)) * 0.5 + 0.5 * clamp01(ka)), la = L3(A.l0, A.l1, clamp01(ka));
  const w = ss((f - B.f1) / (A.f0 - B.f1));
  const ctrl: V3 = [1.25, 2.2, 2.6];                                   // waypoint in front of the porch post
  const q1 = L3(pb, ctrl, w), q2 = L3(ctrl, pa, w), pos = L3(q1, q2, w);
  const look = L3(lb, la, ss((f - B.f1) / (A.f0 - B.f1 - 2)));
  const roll = -0.06 * Math.sin(Math.PI * w) + 0.015;
  const head = ACTOR.clone().setY(ACTOR.y + 1.45);
  const fdB = new THREE.Vector3(...pb).distanceTo(head), fdA = new THREE.Vector3(...pa).distanceTo(head);
  return { pos, look, fov: 50, roll, dof: B.dof + (A.dof - B.dof) * w, fd: fdB + (fdA - fdB) * w };
};
// the hammer: raised -> struck on the impact frame -> lifts again
const strikeAt = (f: number) => {
  for (const s of STRIKES) { const d = f - s; if (d >= -6 && d < 0) return d >= -2 ? 0.6 : 0; if (d >= 0 && d < 5) return 1; }
  return 0;
};
const ME: Outfit = { jacket: "#0a8c78", pants: "#1c2a6a", boots: "#3a1a0c", hat: "cap", cap: "#d81e1e", tie: "#ffb400", collar: "#ffffff", skin: "#f5d2b0", build: "adult" };

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.75, luminanceThreshold: 0.98, luminanceSmoothing: 0.12, mipmapBlur: true, levels: 6, radius: 0.62 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const useReady = () => {
  const [ok, setOk] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => { document.fonts.ready.then(() => { setOk(true); continueRender(handle); }); }, [handle]);
  return ok;
};
const fwd = new THREE.Vector3();
const place = (cam: THREE.PerspectiveCamera, c: ReturnType<typeof camAt>) => {
  cam.fov = c.fov; cam.near = 0.05; cam.far = 2000; cam.position.set(...c.pos); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => {
    gl.shadowMap.type = THREE.PCFShadowMap;
    const day = buildDay();
    scene.fog = new THREE.Fog("#b7a6e6", 90, 700);
    const actor = new LabActor(day.root, ME, { mode: "stand", expr: "stern", prop: ["hammer", 0], light: -Math.PI / 4, seed: 3 }, day.lights);
    actor.mat.uniforms.uAmb.value.set(0.2, 0.24, 0.42); actor.mat.uniforms.uWrap.value = 0.55; actor.mat.uniforms.uSpec.value = 0.25;
    actor.mat.uniforms.uRim.value.set(1.2, 0.85, 0.5);
    actor.mesh.position.copy(ACTOR);
    const cm = new THREE.MeshBasicMaterial({ map: softDot(), color: "#000000", transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.26), cm); contact.rotation.x = -Math.PI / 2; contact.position.set(ACTOR.x, DECK_Y + 0.012, ACTOR.z + 0.02);
    contact.layers.set(NOINK); day.root.add(contact);
    return { day, actor };
  }, [scene, gl]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera, { widthNear: 8.0, widthFar: 5.0 }),
    lens: new LensBlur({ maxCoC: 28, nearScale: 1.3 }),
    blur: new MotionBlurEffect(),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADE_SUN, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.blur} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const c = camAt(f);
  // travel blur from the previous frame's camera (shutter 0.5)
  {
    const p = camAt(f - 1), prev = new THREE.PerspectiveCamera(p.fov, cam.aspect, 0.05, 2000);
    prev.position.set(...p.pos); prev.lookAt(...p.look); prev.rotateZ(p.roll); prev.updateMatrixWorld();
    place(cam, c);
    const q = new THREE.Vector3(0, 0, -1).applyQuaternion(prev.quaternion).multiplyScalar(Math.max(2, c.fd)).add(prev.position).project(cam);
    const v = new THREE.Vector2(-q.x * 0.25, -q.y * 0.25 * (1080 / 1920)), px = v.length() * 1920;
    fx.blur.dir = px < 5 ? new THREE.Vector2() : v.multiplyScalar(Math.min(1, 90 / px) * Math.min(1, (px - 5) / 15));
    fx.blur.radial = 0; fx.blur.spin = Math.max(-0.1, Math.min(0.1, (c.roll - p.roll) * 0.5));
  }
  world.actor.pose({ mode: "stand", expr: strikeAt(f) > 0.5 ? "pained" : "stern", prop: ["hammer", strikeAt(f)], light: -Math.PI / 4, seed: 3, look: -0.5 });
  world.actor.face(cam);
  world.day.update(f);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, c.fd);
  fx.lens.cInf = c.dof;
  return (<><primitive object={world.day.root} dispose={null} />{post}</>);
};
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const StyleLabDay: React.FC = () => {
  const ready = useReady();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#7d8cf0" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 50, near: 0.05, far: 2000 }}>
        <Inner />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
