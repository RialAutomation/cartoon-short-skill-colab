// SET #5 test: the bank inside (templates/kit/sets/bank) + warm light + the approved cast (FEMALE = teller behind the
// glass, SECOND at the counter sliding a paper note, MAIN sitting IN a lobby chair). inputProps.view: "eye" | "wide" (or a cam override).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { pmrem, skyDome, armTo, fists } from "./Kit";
import { loadBank, Bank } from "../../sets/bank/bank";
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

/** a white coffee mug held out in the screen-left hand at chest height: a big, clear mug (outline, handle, coffee, steam) */
const mugPose = (g: Rig): ArmSpec => ({ l: [[g.tcx - 1.5 * g.Ta, g.shL[1] + 0.32 * g.HH], [g.tcx - 1.25 * g.Ta - 6 * g.u, g.chin + 0.22 * g.HH]], lf: true });
const mugDraw = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0] + 2 * u, y = H[1] - 22 * u, w = 15 * u, h = 20 * u;
  p.ell(x - w - 5 * u, y + 2 * u, 7 * u, 9 * u, null, 3.4 * u);                                         // handle
  p.poly([[x - w, y - h], [x + w, y - h], [x + w - 2 * u, y + h], [x - w + 2 * u, y + h]], "#f6f3ec", 3.2 * u);   // white mug body
  p.poly([[x - w + 1 * u, y - 4 * u], [x + w - 1 * u, y - 4 * u], [x + w - 1.5 * u, y + 4 * u], [x - w + 1.5 * u, y + 4 * u]], "#2f5fa8", 0);   // blue band
  p.ell(x, y - h, w, 4.5 * u, "#5a3418", 2.4 * u);                                                       // coffee
  for (const dx of [-6, 5]) p.stroke([[x + dx * u, y - h - 8 * u], [x + (dx + 4) * u, y - h - 18 * u], [x + dx * u, y - h - 28 * u]], 2.2 * u, "rgba(120,110,100,0.55)");   // steam
  p.dot(H[0] - 2 * u, H[1] - 6 * u, 8 * u, INK);                                                         // the hand round the mug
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

const useBank = () => {
  const [res, setRes] = useState<{ sc: Bank } | null>(null);
  const [h] = useState(() => delayRender("bank set", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { loadBank((f) => staticFile(f)).then((sc) => document.fonts.ready.then(() => { setRes({ sc }); continueRender(h); }))
    .catch((e) => { console.error("set load failed", String(e)); continueRender(h); }); }, [h]);
  return res;
};

const Inner: React.FC<{ sc: Bank; view: string }> = ({ sc, view }) => {
  const { width, height } = useVideoConfig();
  const { camera, scene, gl } = useThree();
  const W = useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
    const env = pmrem(gl), root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color("#cfe0ee");
    sc.root.traverse((m) => { const s = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; if (s && "envMap" in s && !s.envMap) { s.envMap = env; s.envMapIntensity = 0.35; } });
    root.add(sc.root);
    root.add(new THREE.HemisphereLight("#fff6e8", "#b09a7c", 1.2)); root.add(new THREE.AmbientLight("#fff8ee", 0.3));
    const sun = new THREE.DirectionalLight("#fff0dc", 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    const s2 = sun.shadow.camera; s2.left = -7; s2.right = 7; s2.top = 7; s2.bottom = -7; s2.near = 0.5; s2.far = 40; root.add(sun); root.add(sun.target);
    const dot = softDot();
    const mk = (o: Parameters<typeof dress>[1], look: ReturnType<typeof castLook>, seed: number, full?: ReturnType<typeof dress>) => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const a = new AliveActor(root, full ?? dress(look, o), lights, seed); a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; a.mat.uniforms.uRim.value.set(0.14, 0.12, 0.09);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.32), new THREE.MeshBasicMaterial({ map: dot, color: "#000000", transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c); return { a, c, lights };
    };
    const S = sc.spots;
    type C = { a: AliveActor; c: THREE.Mesh; lights: LabLight[]; pos: THREE.Vector3; head: THREE.Vector3; opts: FrontOpts; reach?: () => THREE.Vector3[]; extra?: (p: Pen, g: Rig) => void; tag: string };
    root.add(skyDome());
    const seat = (sc.seatY - 0.06) / (SU * CAST_SCALE);   // lobby chair cushion height (hips 6 cm INTO the cushion)
    const cast: C[] = [
      // MAIN sitting IN the middle lobby chair, waiting: bottom in the cushion, knees bent, feet on the floor
      { ...mk({ jacket: "#3f6fa8", plain: true, trousers: "#3a3c44", pants: "#3a3c44", boots: "#4a3020" }, castLook("main", "adult"), 7), pos: S.sitting, head: V(0, 0, 1), opts: { mode: "sit", seat, expr: "neutral" }, tag: "sit" },
      // FEMALE (approved brown ponytail, purple tie) = the teller in a navy blazer, behind the glass at window 2
      { ...mk({ jacket: "#33456e", collar: "#f4f1ea", plain: false, trousers: "#2a2e38", pants: "#2a2e38", boots: "#2a1f1a" }, castLook("female", "adult"), 3), pos: S.teller, head: V(-0.2, 0, 1), opts: { mode: "stand", expr: "smile", talk: 1 }, tag: "teller" },
      // SECOND at the counter, sliding a paper note under the glass (hand on the note)
      { ...mk({ jacket: "#3f8f6a", plain: true, trousers: "#3a3c44", pants: "#3a3c44", boots: "#4a3020" }, castLook("second", "adult"), 11), pos: S.customer, head: V(1, 0, 0.25), opts: { mode: "stand", expr: "sly" },
        reach: () => [sc.spots.note.clone()], extra: fists, tag: "note" },
    ];
    cast[0].a.mat.uniforms.uPull.value = 0.15;   // seated: legs draw over the cushion front
    return { root, sun, cast };
  }, [scene, gl, sc]);
  const cam = camera as THREE.PerspectiveCamera;
  const ov = (getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } }).cam;
  const C = ov ? { pos: V(ov.pos[0], ov.pos[1], ov.pos[2]), look: V(ov.look[0], ov.look[1], ov.look[2]), fov: ov.fov ?? 40 } : view === "wide" ? sc.views.wide : sc.views.eye;
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.05; cam.far = 900; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const sunDir = V(-0.25, 0.85, 0.45).normalize();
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
export const BankTest: React.FC = () => {
  const r = useBank(); const { width, height } = useVideoConfig();
  const view = ((getInputProps() as { view?: string }).view ?? "eye");
  if (!r) return null;
  return (
    <AbsoluteFill style={{ background: "#cfe0ee" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 40, near: 0.05, far: 900 }}>
        <Inner sc={r.sc} view={view} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
