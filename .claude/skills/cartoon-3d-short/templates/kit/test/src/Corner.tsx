// SET #1 test: the street corner (templates/kit/sets/street_corner) + our sky / light + the approved cast posed on the
// sidewalk. inputProps.view: "eye" | "wide" (or a cam override).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { pmrem, skyDome, armTo, fists } from "./Kit";
import { loadStreetCorner, StreetCorner } from "../../sets/street_corner/street_corner";
import { AliveActor } from "../../cast/alive";
import { LabLight, LAB_TICK } from "../../cast/labchar";
import { NOINK } from "../../cast/ink";
import { softDot } from "../../cast/labpaint";
import { INK } from "../../cast/toon";
import type { FrontOpts, Rig, ArmSpec, Pen } from "../../cast/toon";
import { dress } from "../../cast/cast_defs";
import { castLook, CASUAL, STORE_WORKER } from "../../cast/uniforms";
import { cloudHD } from "../../common/paint";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CAST_SCALE = 1.25;   // cast ~1.3 m tall: the kit's 2.2 m doors = ~1.7x a character

/** a phone held up in the right hand at chest height, its back toward us (dark case, camera dot) */
const phonePose = (g: Rig): ArmSpec => ({ r: [[g.tcx + 1.25 * g.Ta, g.shR[1] + 0.35 * g.HH], [g.tcx + 0.55 * g.Ta, g.chin + 0.28 * g.HH]], rf: true });
const phoneDraw = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1] - 16 * u;
  p.poly([[x - 9 * u, y - 18 * u], [x + 9 * u, y - 18 * u], [x + 9 * u, y + 14 * u], [x - 9 * u, y + 14 * u]], "#2b2f3a", 2.6 * u);
  p.dot(x - 4 * u, y - 12 * u, 2.2 * u, "#8a93a6"); p.dot(H[0], H[1], 7.5 * u, INK);
};
/** pointing up and out (toward the cafe sign) with the screen-right arm, in front of the body */
const pointPose = (g: Rig): ArmSpec => ({ r: [[g.tcx + 1.45 * g.Ta, g.shR[1] - 0.08 * g.HH], [g.tcx + 1.8 * g.Ta + 20 * g.u, g.shR[1] - 0.55 * g.HH]], rf: true });

const useCorner = () => {
  const [res, setRes] = useState<{ sc: StreetCorner } | null>(null);
  const [h] = useState(() => delayRender("street corner set", { timeoutInMilliseconds: 300000 }));
  const { gl } = { gl: null as unknown as THREE.WebGLRenderer };
  void gl;
  useEffect(() => { loadStreetCorner((f) => staticFile(f)).then((sc) => document.fonts.ready.then(() => { setRes({ sc }); continueRender(h); }))
    .catch((e) => { console.error("set load failed", String(e)); continueRender(h); }); }, [h]);
  return res;
};

const Inner: React.FC<{ sc: StreetCorner; view: string }> = ({ sc, view }) => {
  const { width, height } = useVideoConfig();
  const { camera, scene, gl } = useThree();
  const W = useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
    const env = pmrem(gl), root = new THREE.Group(); scene.add(root); root.add(skyDome());
    sc.root.traverse((m) => { const s = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; if (s && "envMap" in s) { s.envMap = env; s.envMapIntensity = 0.5; } });
    root.add(sc.root);
    for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(70, 35), new THREE.MeshBasicMaterial({ map: cloudHD(i + 2), transparent: true, depthWrite: false, fog: false }));
      const a = -2.2 + i * 0.6; c.position.set(Math.sin(a) * 220, 55 + (i % 3) * 16, -Math.cos(a) * 220); c.lookAt(0, 40, 0); c.renderOrder = -9; root.add(c); }
    root.add(new THREE.HemisphereLight("#e8f0fa", "#9a9486", 1.2)); root.add(new THREE.AmbientLight("#ffffff", 0.2));
    const sun = new THREE.DirectionalLight("#fff2dc", 2.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
    const s2 = sun.shadow.camera; s2.left = -40; s2.right = 40; s2.top = 40; s2.bottom = -40; s2.near = 1; s2.far = 200; root.add(sun); root.add(sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: "#9a9a94", roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.16; ground.receiveShadow = true; root.add(ground);
    const dot = softDot();
    const mk = (o: Parameters<typeof dress>[1], look: ReturnType<typeof castLook>, seed: number) => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const a = new AliveActor(root, dress(look, o), lights, seed); a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; a.mat.uniforms.uRim.value.set(0.14, 0.12, 0.09);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: dot, color: "#000000", transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c); return { a, c, lights };
    };
    const S = sc.spots;
    const cast: { a: AliveActor; c: THREE.Mesh; lights: LabLight[]; pos: THREE.Vector3; head: THREE.Vector3; opts: FrontOpts }[] = [
      // SECOND points up at the cafe sign
      { ...mk(STORE_WORKER, castLook("second", "adult"), 11), pos: S.castC, head: V(0, 0, 1), opts: { mode: "stand", expr: "sly", rig: pointPose, extra: fists, xk: "point" } },
      // FEMALE looks at her phone
      { ...mk({ ...CASUAL, hoodie: "#c8553a" }, castLook("female", "adult", "brown"), 3), pos: S.castB, head: V(0, 0, 1), opts: { mode: "stand", expr: "smile", rig: phonePose, extra: phoneDraw, xk: "phone" } },
      // MAIN turned toward her, talking
      { ...mk({ jacket: "#3f6fa8", plain: true, trousers: "#3a3c44", pants: "#3a3c44", boots: "#4a3020" }, castLook("main", "adult"), 7), pos: S.castA, head: V(1, 0, 0.45), opts: { mode: "stand", expr: "happy", talk: 2 } },
    ];
    return { root, sun, cast };
  }, [scene, gl, sc]);
  const cam = camera as THREE.PerspectiveCamera;
  const ov = (getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } }).cam;
  const C = ov ? { pos: V(ov.pos[0], ov.pos[1], ov.pos[2]), look: V(ov.look[0], ov.look[1], ov.look[2]), fov: ov.fov ?? 40 } : view === "wide" ? sc.views.wide : sc.views.eye;
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.05; cam.far = 900; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const sunDir = V(-0.35, 0.75, 0.6).normalize();
  W.sun.target.position.copy(C.look); W.sun.position.copy(C.look).addScaledVector(sunDir, 80); W.sun.target.updateMatrixWorld();
  LAB_TICK.n = 1;
  for (const w of W.cast) {
    w.a.update(cam, 0.6, { pos: w.pos, heading: w.head, scale: CAST_SCALE, key: sunDir }, w.opts);
    w.c.position.set(w.pos.x, w.pos.y + 0.012, w.pos.z + 0.02); w.c.scale.setScalar(CAST_SCALE);
    const p = w.a.base, k = w.lights[0]; k.pos.copy(p).addScaledVector(sunDir, 3).add(V(0, 1, 0)); k.col.set("#fff2dc").multiplyScalar(0.95);
    const u = w.a.mat.uniforms; u.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(w.lights[i].col.r, w.lights[i].col.g, w.lights[i].col.b));
    u.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(w.lights[i].pos)); u.lr.value[0] = 30; u.uAmb.value.set(0.29, 0.3, 0.35); u.uHazeK.value = 0;
  }
  return null;
};
export const CornerTest: React.FC = () => {
  const r = useCorner(); const { width, height } = useVideoConfig();
  const view = ((getInputProps() as { view?: string }).view ?? "eye");
  if (!r) return null;
  return (
    <AbsoluteFill style={{ background: "#dfe8ee" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 40, near: 0.05, far: 900 }}>
        <Inner sc={r.sc} view={view} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
