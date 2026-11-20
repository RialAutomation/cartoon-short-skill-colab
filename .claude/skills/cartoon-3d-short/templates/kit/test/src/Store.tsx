// SET #3 test: the store inside (templates/kit/sets/store) + bright store light + the approved cast (MAIN as the cashier
// in the store vest, FEMALE shopping with the cart, SECOND at the aisle ends). inputProps.view: "eye" | "wide" (or a cam override).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { pmrem, skyDome, armTo, fists } from "./Kit";
import { loadStore, Store } from "../../sets/store/store";
import { AliveActor } from "../../cast/alive";
import { LabLight, LAB_TICK, SU } from "../../cast/labchar";
import { NOINK } from "../../cast/ink";
import { softDot } from "../../cast/labpaint";
import { INK } from "../../cast/toon";
import type { FrontOpts, Rig, ArmSpec, Pen } from "../../cast/toon";
import { dress } from "../../cast/cast_defs";
import { castLook, uniformed, CASUAL, STORE_WORKER } from "../../cast/uniforms";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CAST_SCALE = 1.25;   // cast ~1.3 m tall: the kit's 2.2 m doors = ~1.7x a character

/** a cereal box held in the screen-left hand at chest height, its front (red OATS box) toward us */
const boxPose = (g: Rig): ArmSpec => ({ l: [[g.tcx - 1.45 * g.Ta, g.shL[1] + 0.32 * g.HH], [g.tcx - 1.1 * g.Ta - 4 * g.u, g.chin + 0.25 * g.HH]], lf: true });
const boxDraw = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0] + 2 * u, y = H[1] - 26 * u, w = 17 * u, h = 26 * u;
  p.poly([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], "#e2452f", 3 * u);
  p.poly([[x - w + 3 * u, y - h + 4 * u], [x + w - 3 * u, y - h + 4 * u], [x + w - 3 * u, y - h + 13 * u], [x - w + 3 * u, y - h + 13 * u]], "#f6d24a", 0);
  p.ell(x, y + 6 * u, 11 * u, 8 * u, "#f8f2e4", 1.6 * u); p.dot(x, y + 6 * u, 4 * u, "#e2452f");
  p.dot(H[0] - 2 * u, H[1] - 8 * u, 8 * u, INK);
};
/** a store name tag on the vest (white badge, red name bar) + ball hands */
const nameTag = (p: Pen, g: Rig) => {
  const u = g.u, x = g.tcx - 0.55 * g.Ta, y = g.chin + 0.32 * g.HH;
  p.poly([[x - 11 * u, y - 7 * u], [x + 11 * u, y - 7 * u], [x + 11 * u, y + 7 * u], [x - 11 * u, y + 7 * u]], "#f8f6f0", 1.8 * u);
  p.poly([[x - 9 * u, y - 4 * u], [x + 9 * u, y - 4 * u], [x + 9 * u, y - 1 * u], [x - 9 * u, y - 1 * u]], "#d0402e", 0);
  p.stroke([[x - 7 * u, y + 3 * u], [x + 5 * u, y + 3 * u]], 1.6 * u, "#3a3a40");
  fists(p, g);
};
/** pointing up-left (toward the board) with the screen-left arm, in front of the body */
const pointLeft = (g: Rig): ArmSpec => ({ l: [[g.tcx - 1.45 * g.Ta, g.shL[1] - 0.08 * g.HH], [g.tcx - 1.8 * g.Ta - 20 * g.u, g.shL[1] - 0.5 * g.HH]], lf: true });
/** pointing up and out (toward the cafe sign) with the screen-right arm, in front of the body */
const pointPose = (g: Rig): ArmSpec => ({ r: [[g.tcx + 1.45 * g.Ta, g.shR[1] - 0.08 * g.HH], [g.tcx + 1.8 * g.Ta + 20 * g.u, g.shR[1] - 0.55 * g.HH]], rf: true });

const useStore = () => {
  const [res, setRes] = useState<{ sc: Store } | null>(null);
  const [h] = useState(() => delayRender("store set", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { loadStore((f) => staticFile(f)).then((sc) => document.fonts.ready.then(() => { setRes({ sc }); continueRender(h); }))
    .catch((e) => { console.error("set load failed", String(e)); continueRender(h); }); }, [h]);
  return res;
};

const Inner: React.FC<{ sc: Store; view: string }> = ({ sc, view }) => {
  const { width, height } = useVideoConfig();
  const { camera, scene, gl } = useThree();
  const W = useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
    const env = pmrem(gl), root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color("#eef0f0");
    sc.root.traverse((m) => { const s = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; if (s && "envMap" in s && !s.envMap) { s.envMap = env; s.envMapIntensity = 0.35; } });
    root.add(sc.root);
    root.add(new THREE.HemisphereLight("#fbfbf8", "#b8b4aa", 1.3)); root.add(new THREE.AmbientLight("#ffffff", 0.32));
    const sun = new THREE.DirectionalLight("#fff0dc", 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const s2 = sun.shadow.camera; s2.left = -7; s2.right = 7; s2.top = 7; s2.bottom = -7; s2.near = 0.5; s2.far = 40; root.add(sun); root.add(sun.target);
    const dot = softDot();
    const mk = (o: Parameters<typeof dress>[1], look: ReturnType<typeof castLook>, seed: number, full?: ReturnType<typeof dress>) => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const a = new AliveActor(root, full ?? dress(look, o), lights, seed); a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; a.mat.uniforms.uRim.value.set(0.14, 0.12, 0.09);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: dot, color: "#000000", transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c); return { a, c, lights };
    };
    root.add(skyDome());
    const S = sc.spots;
    type C = { a: AliveActor; c: THREE.Mesh; lights: LabLight[]; pos: THREE.Vector3; head: THREE.Vector3; opts: FrontOpts; reach?: () => THREE.Vector3[]; extra?: (p: Pen, g: Rig) => void; tag: string };
    const cast: C[] = [
      // MAIN = cashier BEHIND the counter in the store vest + name tag, hand on the register, smiling at the shopper
      { ...mk({}, castLook("main", "adult"), 7, uniformed("main", "adult", STORE_WORKER)), pos: S.cashier, head: V(-0.4, 0, 1), opts: { mode: "stand", expr: "happy", talk: 2 },
        reach: () => [sc.register.clone()], extra: nameTag, tag: "cashier" },
      // FEMALE (approved brown ponytail, purple tie) pushing the cart, both hands on the handle
      { ...mk({ ...CASUAL, hoodie: "#c8553a" }, castLook("female", "adult"), 3), pos: S.shopper, head: V(1, 0, 0.35), opts: { mode: "stand", expr: "smile" },
        reach: () => [-0.21, 0.21].map((z) => sc.cart.localToWorld(V(-0.595, 1.01, z))), extra: fists, tag: "push" },
      // SECOND at the mouth of aisle 2, pointing up at the aisle signs
      { ...mk({ jacket: "#3f8f6a", plain: true, trousers: "#3a3c44", pants: "#3a3c44", boots: "#4a3020" }, castLook("second", "adult"), 11), pos: S.customer, head: V(0, 0, 1), opts: { mode: "stand", expr: "sly", rig: pointLeft, extra: fists, xk: "point" }, tag: "point" },
    ];
    return { root, sun, cast };
  }, [scene, gl, sc]);
  const cam = camera as THREE.PerspectiveCamera;
  const ov = (getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } }).cam;
  const C = ov ? { pos: V(ov.pos[0], ov.pos[1], ov.pos[2]), look: V(ov.look[0], ov.look[1], ov.look[2]), fov: ov.fov ?? 40 } : view === "wide" ? sc.views.wide : sc.views.eye;
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.05; cam.far = 900; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const sunDir = V(-0.2, 0.9, 0.4).normalize();
  W.sun.target.position.copy(C.look); W.sun.position.copy(C.look).addScaledVector(sunDir, 15); W.sun.target.updateMatrixWorld();
  LAB_TICK.n = 1;
  sc.setCutaway(view === "wide");
  const onCard = (a: AliveActor, pos: THREE.Vector3, pt: THREE.Vector3): [number, number] => {
    const m = a.mesh; m.scale.setScalar(CAST_SCALE); a.placeAt(pos, cam); m.updateMatrixWorld();
    const n = V(0, 0, 1).applyQuaternion(m.quaternion), c = cam.position, dir = pt.clone().sub(c), tt = n.dot(m.position.clone().sub(c)) / n.dot(dir), hit = c.clone().addScaledVector(dir, tt);
    const loc = m.worldToLocal(hit); return [Math.round((loc.x / SU + 300) / 6) * 6, Math.round((975 - loc.y / SU) / 6) * 6];
  };
  for (const w of W.cast) {
    if (w.reach) {
      const pts = w.reach().map((pt) => onCard(w.a, w.pos, pt)).sort((p, q) => p[0] - q[0]);
      const rigs = pts.length === 2 ? [armTo("l", pts[0][0], pts[0][1], 1.6, true), armTo("r", pts[1][0], pts[1][1], 1.6, true)] : [armTo(pts[0][0] < 300 ? "l" : "r", pts[0][0], pts[0][1], 1.6, true)];
      w.opts = { ...w.opts, rig: (g: Rig) => Object.assign({}, ...rigs.map((f) => f(g))), extra: w.extra, xk: w.tag + pts.join(",") };
    }
    w.a.update(cam, 0.6, { pos: w.pos, heading: w.head, scale: CAST_SCALE, key: sunDir }, w.opts);
    w.c.position.set(w.pos.x, w.pos.y + 0.012, w.pos.z + 0.02); w.c.scale.setScalar(CAST_SCALE);
    const p = w.a.base, k = w.lights[0]; k.pos.copy(p).addScaledVector(sunDir, 3).add(V(0, 1, 0)); k.col.set("#fff0dc").multiplyScalar(0.9);
    const u = w.a.mat.uniforms; u.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(w.lights[i].col.r, w.lights[i].col.g, w.lights[i].col.b));
    u.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(w.lights[i].pos)); u.lr.value[0] = 30; u.uAmb.value.set(0.33, 0.31, 0.29); u.uHazeK.value = 0;
  }
  return null;
};
export const StoreTest: React.FC = () => {
  const r = useStore(); const { width, height } = useVideoConfig();
  const view = ((getInputProps() as { view?: string }).view ?? "eye");
  if (!r) return null;
  return (
    <AbsoluteFill style={{ background: "#eef0f0" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 40, near: 0.05, far: 900 }}>
        <Inner sc={r.sc} view={view} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
