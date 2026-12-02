// MARCO GENIO - the scene: the dining room + the four diners as ALIVE cast cards, camera + acting from story.ts.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AliveActor } from "./kit/cast/alive";
import { LabLight, LAB_TICK, SU } from "./kit/cast/labchar";
import { NOINK } from "./kit/cast/ink";
import type { Outfit, FrontOpts } from "./kit/cast/toon";
import { makeDining, tickFlames, SEAT, TOP, V } from "./dining";
import { MARCO, PROF, GIULIA, LUCA } from "./cast";
import { FPS, act, camAt, BUBBLES, popOf, iconK, FLIGHTS, FLIGHT_DUR, VOICE_LEN, Name } from "./story";
import { Bubble } from "./bubbles";
import { tableY } from "./gestures";

export const CAST_SCALE = 1.0;
export const SEAT_Y = 0.565;   // cushion top (chairs scaled 1.12 in y)
const HEAD_Y = 1.16;           // head centre of a seated card above the floor (calibrated on stills)

const envTex = (gl: THREE.WebGLRenderer) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#f6e2c0"); gr.addColorStop(0.5, "#b88a5a"); gr.addColorStop(1, "#5a3a24"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(gl); const e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
};

type Who = { name: Name; a: AliveActor; lights: LabLight[]; seat: THREE.Vector3 };
const SEED: Record<Name, number> = { marco: 3, prof: 7, giulia: 5, luca: 11 };

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { camera, scene: sc, gl } = useThree();
  const W = useMemo(() => {
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
    const env = envTex(gl);
    const root = new THREE.Group(); sc.add(root);
    sc.background = new THREE.Color("#2a2018");
    const hemi = new THREE.HemisphereLight("#ffe6c4", "#6a4a30", 0.85); root.add(hemi);
    const amb = new THREE.AmbientLight("#ffe8cc", 0.25); root.add(amb);
    const key = new THREE.DirectionalLight("#ffd9a8", 1.1); key.position.set(1.5, 4, 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
    const kc = key.shadow.camera; kc.left = -4; kc.right = 4; kc.top = 4; kc.bottom = -4; kc.near = 0.5; kc.far = 12; root.add(key);
    const D = makeDining(env); root.add(D.g);
    const mk = (name: Name, o: Outfit): Who => {
      const lights: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 }));
      const a = new AliveActor(root, o, lights, SEED[name]); a.limit = 28;
      a.mat.uniforms.uWrap.value = 0.5; a.mat.uniforms.uSpec.value = 0.04; a.mat.uniforms.uRim.value.set(0.16, 0.12, 0.08);
      return { name, a, lights, seat: SEAT[name] };
    };
    const cast: Record<Name, Who> = { marco: mk("marco", MARCO), prof: mk("prof", PROF), giulia: mk("giulia", GIULIA), luca: mk("luca", LUCA) };
    const bubbles = BUBBLES.map(() => new Bubble(root)), flights = FLIGHTS.map(() => new Bubble(root));
    return { root, D, key, cast, bubbles, flights };
  }, [sc, gl]);

  const cam = camera as THREE.PerspectiveCamera;
  const t = f / FPS;
  LAB_TICK.n = f + 1;
  const ov = getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } };
  const C = ov.cam ? { pos: V(ov.cam.pos[0], ov.cam.pos[1], ov.cam.pos[2]), look: V(ov.cam.look[0], ov.cam.look[1], ov.cam.look[2]), fov: ov.cam.fov ?? 40 } : camAt(t);
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.05; cam.far = 60; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  tickFlames(W.D, t);
  // Marco's water glass leaves the table while it is in his hand (41.85-43.7 s: reach, sip, put back)
  W.D.marcoWater.visible = !(t > 42.2 && t < 43.62);
  const ty = tableY(TOP / CAST_SCALE);
  const keyDir = V(0, 2.2, 0).sub(C.look).normalize();   // the chandelier above the table is the key light for the cards
  for (const w of Object.values(W.cast)) {
    const A = act(w.name, t, ty);
    const target = A.at === "table" ? V(0, 0, 0) : A.at === "cam" ? cam.position.clone() : W.cast[A.at].seat;
    let heading = target.clone().sub(w.seat).setY(0).normalize();
    // faces stay readable: a diner never turns his back to the camera (blend the heading toward the lens -> three-quarter)
    const toCam = cam.position.clone().sub(w.seat).setY(0).normalize();
    if (heading.dot(toCam) < 0.15) heading = heading.multiplyScalar(0.3).addScaledVector(toCam, 0.7).normalize();
    // a CHUCKLE (never a wide open laughing mouth): happy squeezed eyes, the mouth opening a little in short pulses
    const chuckle = (A.expr as string) === "chuckle";
    const expr = chuckle ? "smile_closed" : A.expr;
    const opts: FrontOpts = { mode: "sit", seat: (SEAT_Y - 0.04) / (SU * CAST_SCALE), expr, look: A.look, headTilt: A.headTilt ? Math.round(A.headTilt) : undefined, tilt: A.tilt, ...(A.pose ?? {}) };
    if (chuckle) opts.talk = Math.sin(t * 2 * Math.PI * 3.2 + SEED[w.name]) > 0.2 ? 1 : undefined;
    if (A.blink !== undefined) opts.blink = A.blink;
    w.a.update(cam, t, { pos: w.seat.clone(), heading, scale: CAST_SCALE, key: keyDir, words: A.words }, opts);
    const u = w.a.mat.uniforms, [k] = w.lights;
    k.pos.set(0, 2.0, 0); k.col.set("#ffd8a8"); k.range = 30;
    u.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(w.lights[i].col.r, w.lights[i].col.g, w.lights[i].col.b));
    u.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(w.lights[i].pos)); u.lr.value[0] = 30; u.lr.value[1] = 1; u.lr.value[2] = 1;
    u.uAmb.value.set(0.36, 0.32, 0.3); u.uHazeK.value = 0;
  }
  // bubbles above the speakers (screen side away from the frame edge; the trailing puffs point back to the head)
  const camRight = V(1, 0, 0).applyQuaternion(cam.quaternion), camUp = V(0, 1, 0).applyQuaternion(cam.quaternion), camFwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
  BUBBLES.forEach((c, i) => {
    const pop = popOf(c, t), b = W.bubbles[i];
    if (pop <= 0) { b.set(cam, V(0, 0, 0), 0, c.icon, 0, 0); return; }
    if (c.at === "centre") { b.set(cam, V(0, TOP + 0.62, -0.1), pop, c.icon, 0, iconK(c, t), c.size ?? 1); return; }
    const head = W.cast[c.at].seat.clone().setY(HEAD_Y);
    const sx = head.clone().project(cam).x, side = c.side ?? (sx > 0.25 ? -1 : 1);
    const pos = head.clone().addScaledVector(camUp, 0.36).addScaledVector(camRight, side * 0.2);
    b.set(cam, pos, pop, c.icon, side > 0 ? -1 : 1, iconK(c, t), c.size ?? 0.85);
  });
  // HOOK flights: topic bubbles shooting out of Marco's head toward the lens (periodic across the loop seam)
  FLIGHTS.forEach((fl, i) => {
    const b = W.flights[i];
    const tt = [t, t - VOICE_LEN].map((x) => (x - fl.t0) / FLIGHT_DUR).find((k) => k >= 0 && k <= 1);
    if (tt === undefined) { b.set(cam, V(0, 0, 0), 0, fl.icon, 0, 0); return; }
    const from = W.cast.marco.seat.clone().setY(HEAD_Y + 0.25), s = i % 2 ? 1 : -1;
    const to = cam.position.clone().addScaledVector(camFwd, 0.75).addScaledVector(camRight, s * 0.38).addScaledVector(camUp, 0.3 - (i % 3) * 0.12);
    const e = tt * tt * (1.6 - 0.6 * tt);   // accelerates toward the camera
    const pos = from.lerp(to, e), pop = Math.min(1, tt / 0.12) * Math.min(1, (1 - tt) / 0.1);
    b.set(cam, pos, pop, fl.icon, 0, (tt * 1.5) % 1, 0.5 + 0.55 * e);
  });
  return null;
};

const useReady = () => {
  const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { document.fonts.ready.then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};
export const MarcoGenio: React.FC = () => {
  const ready = useReady(); const { width, height } = useVideoConfig();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#2a2018" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 40, near: 0.05, far: 60 }}>
        <Inner />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
