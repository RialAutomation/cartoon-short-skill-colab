// The Shrink Ray - 40.99 s (the user's voice v5 "Oh crap" 38.89 s + the 2.1 s wall blast), spec: BUILD_SPEC.md + the chat's rebuild notes. FICTIONAL.
// Built from the Teleport Heist (renderer, post, lighting rig, cast drawing, portal look). Places: the golden-hour BANK STREET,
// Gary's apartment WORKSHOP (the Teleport garage with a front door), his 2nd-floor KITCHEN at dusk, his APARTMENT BUILDING at dusk.
// Times = audio/voice/words.json. Rule #1: nobody on screen > 1.0 s without a new action or a cut; the camera always moves.
// Gary = black hoodie (hood down, kangaroo pocket), glasses, jeans, sneakers, in every shot.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { AliveActor, type Word } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/alive";
import { LabLight, SU } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labchar";
import { NOINK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/ink";
import type { FrontOpts, Rig, Pen, Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { makeCar } from "../../../.claude/skills/cartoon-3d-short/templates/kit/sedan/sedan";
import { makeSky } from "../../../.claude/skills/cartoon-3d-short/templates/kit/sets/storybook_town/world";
import { SanitizeEffect } from "./sanitize";
import { LensBlur } from "./lensblur";
import * as Wd from "./world";
import * as Tp from "./teleport";
import * as D2 from "./props2d";
import * as S2 from "./sets2";
import * as Sh from "./shrink";
import { GARY, COP_A, COP_B, COP_C, COP_D, COP_E, COP_F } from "./outfits";
import WORDS from "../audio/voice/words.json";

export const FPS = 30, DUR = 40.99;
type V3 = [number, number, number];
const V = Wd.V;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 2.4);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const q = (x: number, s: number) => Math.round(x / s) * s;
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const L3 = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const WW = (WORDS as unknown as [number, number, string][]).map(([s, e, w]) => ({ start: s, end: e, w }));
const span = (a: number, b: number): Word[] => WW.filter((x) => x.start >= a - 0.01 && x.start < b).map(({ start, end }) => ({ start, end }));
const GARY_W = [...span(26.0, 27.5)];
const BEEP0 = 31.95;

// ---------------- places
const HO = V(-160, 0, 0), KO = V(-80, 0, 0), AO = V(0, 0, 200);
const at = (o: THREE.Vector3) => (x: number, y: number, z: number) => V(x + o.x, y + o.y, z + o.z);
const HW = at(HO), KW = at(KO), AW = at(AO), SW = at(V(0, 0, 0));
type Env = "street" | "home" | "kitchen" | "apt";
type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; dof?: number; env: Env };


// ---------------- the beats (words.json, voice v5 tight, 38.89 s)
export const B = {
  cut1: 1.0, cut2: 2.0, cut3: 2.9, home: 3.95, close1: 5.3, sw: 7.1, lift: 8.1, aim: 9.28, zap: 10.96, shrink: 11.25, pop: 11.78, macro: 12.2, lean: 13.0, grab: 14.22,
  street: 14.22, cab: 15.6, sneak: 16.9, aimT: 17.94, zapT: 19.5, shrinkT: 19.8, popT: 20.35, scoop: 20.46, police: 22.22, cross: 23.5, cross2: 25.4, tip: 24.7, hello: 26.06,
  kitchen: 27.54, peek: 28.55, peekEnd: 29.35, rayClose: 30.38, rayCloseEnd: 31.2, look2: 32.8, toast2: 34.4, grow: 35.56, freeze: 37.5, crap: 38.3,
  blast: 38.89, burst: 39.29, end: 40.99,
} as const;

// ---------------- where things are
const TRUCK_P = SW(0.5, -0.16, -1.15);                 // the parked armored truck (centre on the road, front +x)
const ORB_T = SW(0.5, 1.45, -1.15);                    // the orb round the whole truck
const TINY_LAND = SW(-2.0, -0.16, -2.15);              // where the toy truck lands (on the road by the curb, next to Gary)
const G_AIM = SW(-3.2, 0, -3.0), G_SCOOP = SW(-2.35, 0, -2.75);
const TOASTER_P = HW(0.85, 0.922, -1.85);              // the toaster on the workbench
const RAY_BENCH = HW(0.1, 0.96, -1.8);                 // the ray lying on the bench while he works at it
const TEL_P = HW(-0.95, 1.58, -2.2);                   // the old teleporter on its little wall shelf
const G_BENCH = HW(-0.35, 0, -1.2);                    // Gary at the bench
const SEATK = KW(0.05, 0, 0.0);                      // Gary's kitchen chair: BEHIND the table, facing us (hands above the top)
const TB = -0.15;   // the kitchen table sits 15 cm lower (our cast are short: his hands + the toy truck stay above the top)
const RAY_TABLE = KW(-0.42, 0.765 + TB, 0.62), TOAST_TABLE = KW(0.52, 0.765 + TB, 0.5);
const SEAT = (0.62 - 0.06) / 0.00216;
// the opener: Gary strolls TOWARD the camera through the cops (they stay at their own spots), then on to the curb
const gOpen = (t: number) => t < B.cut3 ? SW(0.05 + 0.12 * Math.sin(t * 0.9), 0, lerp(-3.9, -1.6, t / B.cut3)) : SW(lerp(0.05, -1.4, seg(t, B.cut3, B.home)), 0, lerp(-1.6, -1.1, seg(t, B.cut3, B.home)));
const OPEN_COPS: [THREE.Vector3, string][] = [[SW(-1.75, 0, -3.2), "radio"], [SW(1.65, 0, -3.7), "point"], [SW(-2.4, 0, -1.9), "crouch"], [SW(1.7, 0, -1.2), "look"], [SW(-1.05, 0, -4.55), "scan"], [SW(1.0, 0, -4.6), "radio2"]];
const gCross = (t: number) => SW(lerp(-1.35, 2.6, seg(t, B.police, B.kitchen)), 0, -2.85);
const gSneak = (t: number) => t < 14.85 ? SW(lerp(-6.5, -5.6, seg(t, B.street, 14.85)), 0, -4.1) : t < 15.8 ? SW(-5.6, 0, -4.1) : SW(lerp(-5.6, G_AIM.x, ss(seg(t, 15.8, 17.85))), 0, lerp(-4.1, G_AIM.z, ss(seg(t, 15.8, 17.85))));

// Camera = the Teleport Heist way: medium-wide, whole bodies ~40-50 % of the frame, the place readable, smooth continuous moves.
const shotAt = (t: number): Shot => {
  // ======================= 0.0 OPENER: Gary walks toward us through the cops; the camera arcs + backs away fast and smooth from frame 0
  if (t < B.cut1) { const g = gOpen(t), k = t / B.cut1; const tg = g.clone().add(V(0, 1.05, 0));
    return { pos: tg.clone().add(V(lerp(-1.6, 0.8, k), lerp(0.75, 0.6, k), lerp(4.6, 4.0, k))), look: tg.clone().add(V(lerp(0.2, -0.1, k), -0.1, 0)), fov: 58, dof: 0.01, env: "street" }; }
  // the toy armored truck peeking out of his hoodie pocket as he pats it (close-up, under 1 s)
  if (t < B.cut2) { const g = gOpen(t), k = ss(seg(t, B.cut1, B.cut2)); const pk = g.clone().add(V(0, 0.64, 0.05));
    return { pos: pk.clone().add(V(lerp(0.3, -0.15, k), lerp(0.02, 0.0, k), lerp(1.0, 0.88, k))), look: pk.clone().add(V(0, 0.0, 0)), fov: 40, dof: 0.03, env: "street" }; }
  // a cop looking right past him (cop in the foreground, Gary walking by behind)
  if (t < B.cut3) { const k = ss(seg(t, B.cut2, B.cut3));
    return { pos: SW(lerp(3.3, 3.0, k), 1.4, lerp(1.9, 1.6, k)), look: SW(lerp(0.9, 0.4, k), 0.95, lerp(-2.7, -2.2, k)), fov: 56, dof: 0.01, env: "street" }; }
  // up and wide: every cop searching, Gary strolling off to the curb
  if (t < B.home) { const k = ss(seg(t, B.cut3, B.home));
    return { pos: SW(lerp(1.4, 1.9, k), lerp(3.2, 3.6, k), lerp(3.0, 3.6, k)), look: SW(lerp(-0.4, -0.8, k), 0.8, -2.9), fov: 58, dof: 0.0, env: "street" }; }
  // ======================= 3.95 WORKSHOP, wide: the whole workbench, the teleporter on its shelf, Gary working
  if (t < B.close1) { const k = ss(seg(t, B.home, B.close1));
    return { pos: HW(lerp(-1.1, 0.0, k), lerp(1.8, 1.7, k), lerp(2.2, 3.0, k)), look: L3(TEL_P.clone().add(V(0.6, -0.5, 0.4)), HW(0.15, 1.0, -1.5), k), fov: 58, dof: 0.01, env: "home" }; }
  if (t < B.sw) { const k = ss(seg(t, B.close1, B.sw));   // tightening the last screw
    return { pos: HW(lerp(0.5, 0.0, k), lerp(1.6, 1.55, k), lerp(3.0, 2.6, k)), look: HW(lerp(0.1, -0.1, k), 1.0, -1.4), fov: 58, dof: 0.01, env: "home" }; }
  if (t < B.lift) { const k = ss(seg(t, B.sw, B.lift));   // flips the switch, the bulb warms up
    return { pos: HW(lerp(-0.4, -0.2, k), 1.5, lerp(2.6, 2.4, k)), look: HW(-0.2, 1.05, -1.3), fov: 56, dof: 0.01, env: "home" }; }
  if (t < B.aim) { const k = ss(seg(t, B.lift, B.aim));   // he turns to the toaster; the camera swings round behind his shoulder (wide)
    return { pos: L3(HW(-0.2, 1.5, 2.4), HW(-1.35, 1.75, 2.0), k), look: L3(HW(-0.2, 1.05, -1.3), HW(0.3, 1.0, -1.6), k), fov: 56, dof: 0.01, env: "home" }; }
  if (t < B.macro) { const k = ss(seg(t, B.aim, B.zap)), k2 = ss(seg(t, B.pop - 0.1, B.macro));   // Gary, the gun, the beam and the toaster in one frame
    return { pos: L3(HW(-1.35, 1.75, 2.0).lerp(HW(-1.15, 1.7, 1.75), k), TOASTER_P.clone().add(V(0.4, 0.45, 1.25)), k2), look: L3(HW(0.3, 1.0, -1.6), TOASTER_P.clone().add(V(0, 0.1, 0)), k2), fov: 56, dof: 0.01, env: "home" }; }
  if (t < B.lean) { const k = ss(seg(t, B.macro, B.lean)); const c = TOASTER_P.clone();   // the one close-up: a toaster the size of a sugar cube (0.8 s)
    return { pos: c.clone().add(V(lerp(0.12, 0.09, k), lerp(0.05, 0.04, k), lerp(0.11, 0.08, k))), look: c.clone().add(V(-0.01, 0.01, 0)), fov: 40, dof: 0.05, env: "home" }; }
  if (t < B.street) { const k = ss(seg(t, B.lean, B.street));   // wide: the whole bench, Gary leaning in to the tiny toaster
    return { pos: HW(lerp(1.5, 1.2, k), lerp(1.55, 1.5, k), lerp(2.0, 1.7, k)), look: HW(0.5, 1.0, -1.6), fov: 56, dof: 0.01, env: "home" }; }
  // ======================= 14.22 THE STREET: the whole truck at the curb, Gary crosses the sidewalk and spots it
  if (t < B.cab) { const k = ss(seg(t, B.street, B.cab));
    return { pos: SW(lerp(-9.2, -8.5, k), 1.7, -4.6), look: SW(lerp(-1.6, -1.2, k), 1.0, -2.0), fov: 58, dof: 0.0, env: "street" }; }
  if (t < B.sneak) { const k = ss(seg(t, B.cab, B.sneak));   // no drivers inside: the cab, both seats empty
    return { pos: SW(lerp(1.4, 2.1, k), lerp(2.15, 2.1, k), lerp(4.6, 3.8, k)), look: SW(lerp(1.7, 2.0, k), 1.75, -1.1), fov: 50, dof: 0.0, env: "street" }; }
  if (t < B.aimT) { const k = ss(seg(t, B.sneak, B.aimT));   // he tiptoes up (moving across the frame)
    return { pos: SW(lerp(-7.6, -6.9, k), 1.55, -4.55), look: SW(lerp(-1.6, -1.2, k), 1.0, -2.2), fov: 56, dof: 0.0, env: "street" }; }
  // 17.94 Gary, the gun, the straight beam, the orb and the WHOLE truck in one frame
  if (t < B.scoop) { const k = ss(seg(t, B.aimT, B.scoop));
    return { pos: SW(lerp(-9.4, -9.7, k), lerp(2.5, 2.6, k), lerp(1.5, 1.8, k)), look: SW(lerp(-1.0, -1.3, k), 1.0, -2.0), fov: 60, dof: 0.0, env: "street" }; }
  // 20.46 crouch, scoop, into the hoodie pocket, walk off (medium-wide, whole body)
  if (t < B.police) { const k = ss(seg(t, B.scoop, B.police));
    return { pos: G_SCOOP.clone().add(V(lerp(1.4, 1.9, k), lerp(1.4, 1.45, k), lerp(4.0, 3.8, k))), look: G_SCOOP.clone().add(V(lerp(0.4, 0.9, k), 0.85, 0.2)), fov: 56, dof: 0.0, env: "street" }; }
  // ======================= 22.22 the police pull in (wide), 23.5 + 25.4 Gary strolls ACROSS past them (two angles from the bank steps)
  if (t < B.cross) { const k = ss(seg(t, B.police, B.cross));
    return { pos: SW(lerp(0.9, 0.7, k), lerp(3.0, 2.8, k), lerp(9.4, 8.6, k)), look: SW(0.8, 1.0, -1.6), fov: 64, dof: 0.0, env: "street" }; }
  if (t < B.cross2) { const k = ss(seg(t, B.cross, B.cross2));
    const gx = gCross(t).x; void k; return { pos: SW(gx + 0.8, 3.4, -4.95), look: SW(gx - 0.2, 0.7, -1.0), fov: 70, dof: 0.0, env: "street" }; }
  { const k = ss(seg(t, B.cross2, B.kitchen));
    const gx = gCross(t).x; void k; return { pos: SW(gx - 1.1, 3.6, -4.95), look: SW(gx + 0.35, 0.6, -0.8), fov: 70, dof: 0.0, env: "street" }; }
};
// the kitchen (2nd floor, dusk) + the blast
const shotLate = (t: number): Shot => {
  const wide = (a: V3, b: V3, la: V3, lb: V3, t0: number, t1: number, fov = 58): Shot => { const k = ss(seg(t, t0, t1)); return { pos: L3(KW(...a), KW(...b), k), look: L3(KW(...la), KW(...lb), k), fov, dof: 0.01, env: "kitchen" }; };
  if (t < B.peek) return wide([0.6, 1.6, 2.1], [0.4, 1.55, 2.0], [0.0, 0.95, 0.25], [0.05, 0.98, 0.15], B.kitchen, B.peek);          // the whole table: Gary, the toy truck in his palm
  if (t < B.peekEnd) return { pos: V(0, 0, 0), look: V(0, 0, 0), fov: 40, dof: 0.05, env: "kitchen" };                                // peek into the back of the truck: real cash (placed from the truck)
  if (t < B.rayClose) return wide([-0.6, 1.55, 2.05], [-0.45, 1.5, 1.95], [0.0, 0.95, 0.2], [0.05, 0.98, 0.15], B.peekEnd, B.rayClose);
  if (t < B.rayCloseEnd) { const k = ss(seg(t, B.rayClose, B.rayCloseEnd)); const c = RAY_TABLE.clone().add(V(0.1, 0.04, 0));        // the one ray close-up: the light starts blinking (0.8 s)
    return { pos: c.clone().add(V(lerp(0.1, 0.02, k), lerp(0.42, 0.36, k), lerp(0.45, 0.38, k))), look: c, fov: 40, dof: 0.04, env: "kitchen" }; }
  if (t < B.look2) return wide([0.5, 1.6, 2.1], [0.25, 1.5, 1.95], [-0.15, 0.95, 0.3], [-0.1, 0.98, 0.2], B.rayCloseEnd, B.look2);
  if (t < B.toast2) return wide([-0.6, 1.5, 2.05], [-0.4, 1.45, 1.9], [0.05, 0.98, 0.2], [0.0, 1.0, 0.15], B.look2, B.toast2);
  if (t < B.grow) { const k = ss(seg(t, B.toast2, B.grow)); const c = TOAST_TABLE.clone();                                               // the toy toaster on the table, Gary behind it
    return { pos: c.clone().add(V(lerp(0.15, 0.05, k), lerp(0.6, 0.55, k), lerp(1.6, 1.45, k))), look: c.clone().add(V(-0.3, 0.25, -0.35)), fov: 54, dof: 0.02, env: "kitchen" }; }
  if (t < B.freeze) return wide([0.5, 1.6, 2.1], [0.3, 1.55, 2.0], [0.15, 0.95, 0.3], [0.1, 0.98, 0.25], B.grow, B.freeze, 60);       // BANG: full size, the table jolts, Gary jolts back
  if (t < B.blast) { const k = ss(seg(t, B.freeze, B.blast));                                                                             // he freezes; the camera pushes in; "Oh crap."
    return { pos: KW(lerp(0.25, 0.08, k), lerp(1.55, 1.45, k), lerp(2.05, 1.35, k)), look: KW(lerp(0.12, 0.05, k), lerp(1.0, 1.12, k), lerp(0.2, -0.1, k)), fov: lerp(58, 48, k), dof: 0.02, env: "kitchen" }; }
  // ======================= 38.89 THE BLAST from across the street at dusk (kept as approved)
  { const k = seg(t, B.blast, B.end); return { pos: AW(lerp(-1.6, -1.9, k), lerp(2.2, 2.35, k), lerp(16.0, 16.8, k)), look: AW(-2.2, lerp(4.1, 3.8, k), 0), fov: 52, dof: 0.0, env: "apt" }; }
};
const camAt = (t: number) => (t < B.kitchen ? shotAt(t) : shotLate(t));


let READY = false;
const loadAssets = async () => { await new Promise<void>((res) => { const im = new Image(); im.onload = () => { Tp.MONEY.img = im; res(); }; im.onerror = () => res(); im.src = staticFile("money/usd100_obverse_512.jpg"); }); await Promise.all([["Rye", "Rye"], ["AlfaSlab", "AlfaSlab"]].map(async ([fam, file]) => { const ff = new FontFace(fam, `url(${staticFile(`fonts/${file}.woff2`)})`); await ff.load(); (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff); })); READY = true; };

const Inner: React.FC<{ wide: boolean }> = ({ wide }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const W = useMemo(() => {
    gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NoToneMapping;
    const root = new THREE.Group(); scene.add(root);
    const T = Tp.teleTex(), S = Sh.shrinkTex();
    const env = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.background = new THREE.Color("#1a120c");
    const sky = makeSky({ milkyway: Wd.signTex(8, 8, (x) => { x.fillStyle = "#000"; x.fillRect(0, 0, 8, 8); }) } as unknown as Parameters<typeof makeSky>[0]); sky.mat.uniforms.uStarK.value = 0; root.add(sky.mesh);
    const sun = new THREE.DirectionalLight("#ffd29a", 1.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; root.add(sun); root.add(sun.target);
    const hemi = new THREE.HemisphereLight("#f2dcc0", "#6a4a32", 0.6); root.add(hemi);
    // ---- the street
    const street = Sh.makeStreet(S); root.add(street.g);
    const truck = Sh.makeTruck(T); truck.g.position.copy(TRUCK_P); root.add(truck.g);
    const cars = [makeCar(env, { kind: "city" }), makeCar(env, { kind: "city" })]; cars.forEach((c) => root.add(c.g));
    // ---- the workshop (Teleport garage + a front door) + the old teleporter on a little wall shelf
    const shop = S2.makeGarage(T, true); shop.g.position.copy(HO); root.add(shop.g);
    { const sh = new THREE.Group(); sh.position.copy(TEL_P).add(V(0, -0.05, 0)); root.add(sh); const b = Wd.mesh(Wd.roundedBox(0.6, 0.04, 0.24, 0.01, 2), Wd.std({ map: T.oak, color: "#b8885a" })); sh.add(b);
      for (const x of [-0.24, 0.24]) { const br = Wd.mesh(Wd.roundedBox(0.03, 0.14, 0.18, 0.01, 2), Wd.std({ color: "#3a3430" })); br.position.set(x, -0.09, -0.02); sh.add(br); } }
    const gad = S2.makeGadget(); gad.g.position.copy(TEL_P).add(V(0, 0.025, 0)); gad.g.rotation.set(-0.2, 0.25, 0); gad.g.scale.setScalar(2.0); root.add(gad.g);
    const toaster = Sh.makeToaster(); toaster.position.copy(TOASTER_P); toaster.rotation.y = -0.3; root.add(toaster);
    const sugar = Sh.makeSugar(); sugar.position.copy(TOASTER_P).add(V(0.016, 0, -0.017)); root.add(sugar);
    const ray = Sh.makeRay(); ray.g.scale.setScalar(0.8); root.add(ray.g);
    const driver = Sh.makeScrewdriver(); root.add(driver);
    // ---- the kitchen
    const kit = Sh.makeKitchen(T, S); kit.g.position.copy(KO); root.add(kit.g);
    kit.chair.position.set(SEATK.x - KO.x - 0.02, 0, SEATK.z); kit.chair.rotation.y = Math.PI / 2;
    const gadK = S2.makeGadget(); root.add(gadK.g);
    const toastK = Sh.makeToaster(); root.add(toastK);
    const tiny = Sh.makeTruck(T); tiny.g.scale.setScalar(0.022); root.add(tiny.g);
    const tinyShadow = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.35, depthWrite: false })); tinyShadow.rotation.x = -Math.PI / 2; tinyShadow.scale.set(1, 0.55, 1); root.add(tinyShadow);
    const hand = Sh.makeHand3D(); root.add(hand.g);
    const hand2 = Sh.makeHand3D(); root.add(hand2.g);
    const pFlap = new THREE.Mesh(Wd.roundedBox(0.3, 0.05, 0.012, 0.006, 2), new THREE.MeshBasicMaterial({ color: "#151517" })); { const e = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.007, 0.014), new THREE.MeshBasicMaterial({ color: "#0c0c0e" })); e.position.y = 0.025; pFlap.add(e); }; pFlap.visible = false; root.add(pFlap);   // the hoodie pocket edge in front of the peeking toy truck
    // ---- the apartment building at dusk + the truck that blows out of it
    const apt = Sh.makeApartment(S); apt.g.position.copy(AO); root.add(apt.g);
    const big = Sh.makeTruck(T); const bigPivot = new THREE.Group(); root.add(bigPivot); bigPivot.add(big.g); big.g.rotation.y = -Math.PI / 2;
    const dust = Sh.makeDust(34); root.add(dust.g);
    const bills = Tp.makeBills(T, 120); root.add(bills.g);
    const bundles = Array.from({ length: 10 }, () => { const b = Tp.makeBundle(T); b.scale.setScalar(1.6); root.add(b); return b; });
    // ---- the shrink orb + the zap beam + police light glow
    const orb = Sh.makeOrb(); root.add(orb.g);
    const pRed = new THREE.PointLight("#ff4030", 0, 9, 1.4), pBlue = new THREE.PointLight("#4070ff", 0, 9, 1.4); root.add(pRed); root.add(pBlue);
    const beamM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.6), transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), beamM); root.add(beam);
    const beamGlow = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.6, 0.25), transparent: true, opacity: 0.3, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); root.add(beamGlow);
    // ---- cast
    const lightsC: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 6 }));
    const mk = (o: Outfit, seed: number) => { const a = new AliveActor(root, o, lightsC, seed); a.limit = 16; a.mat.uniforms.uWrap.value = 0.45; a.mat.uniforms.uSpec.value = 0.05; return a; };
    const gary = mk(GARY, 21);
    const cops = [mk(COP_A, 61), mk(COP_B, 63), mk(COP_C, 65), mk(COP_D, 67), mk(COP_E, 69), mk(COP_F, 73)];
    (camera as THREE.PerspectiveCamera).layers.enable(NOINK);
    return { pFlap, hand, hand2, tinyShadow, driver, pRed, pBlue, bigPivot, root, sky, sun, hemi, street, truck, cars, shop, gad, toaster, sugar, ray, kit, gadK, toastK, tiny, apt, big, dust, bills, bundles, orb, beam, beamGlow, lightsC, gary, cops };
  }, [scene, gl, camera]);

  const fx = useMemo(() => ({
    sanitize: new SanitizeEffect(),
    lens: new LensBlur({ maxCoC: 14, nearScale: 1.0 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.8, luminanceThreshold: 1.25, luminanceSmoothing: 0.3, mipmapBlur: true, levels: 7, radius: 0.7 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
  }), []);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.sanitize} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
    </EffectComposer>
  ), [fx]);

  const t = f / FPS;
  const cam = camera as THREE.PerspectiveCamera;
  const G = W.gary;
  const ov = (getInputProps() as { cam?: { pos: V3; look: V3; fov?: number } }).cam;
  let C: Shot = camAt(t); if (ov) C = { pos: V(...ov.pos), look: V(...ov.look), fov: ov.fov ?? 50, dof: 0, env: C.env };
  const env = C.env;
  const placeCam = (c: Shot) => { cam.fov = wide ? c.fov * 0.7 : c.fov; cam.aspect = wide ? 16 / 9 : 9 / 16; cam.near = 0.02; cam.far = 4500; cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  const shake = (t0: number, amp: number, dur: number) => { const a = t - t0; if (a < 0 || a > dur) return; const s = amp * Math.exp(-a * 5); C.pos.add(V(s * Math.sin(a * 37), s * Math.cos(a * 29), 0)); };
  shake(B.grow + 0.15, 0.02, 0.6); shake(B.burst, 0.08, 0.8); shake(B.burst + 0.38 + Math.sqrt(2 * Sh.APT.KY0 / 9.8) * 0.92, 0.14, 0.9);
  placeCam(C);

  // ---- light per place: golden-hour street (sun, no lamps), workshop (bulbs), kitchen at dusk (pendant), apartment at dusk
  const tgt = env === "street" ? SW(0, 0, -3) : env === "home" ? HW(0, 0, -0.8) : env === "kitchen" ? KW(0, 0, 0.3) : AW(0, 0, 4);
  const keyDir = env === "street" ? V(-0.55, 0.42, 0.72).normalize() : env === "home" ? V(-0.15, 0.9, -0.35).normalize() : env === "kitchen" ? V(-0.5, 0.75, 0.4).normalize() : V(0.5, 0.35, 0.8).normalize();
  W.sun.intensity = env === "street" ? 2.9 : env === "home" ? 0.6 : env === "kitchen" ? 0.5 : 0.9; W.sun.color.set(env === "street" ? "#ffbf78" : env === "apt" ? "#ffb890" : "#ffcf98");
  W.sun.position.copy(tgt).addScaledVector(keyDir, 30); W.sun.target.position.copy(tgt); W.sun.target.updateMatrixWorld();
  { const sc = W.sun.shadow.camera, r = env === "street" ? 16 : env === "apt" ? 16 : 7; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 5; sc.far = 80; sc.updateProjectionMatrix(); }
  W.hemi.intensity = env === "street" ? 1.15 : env === "kitchen" ? 0.35 : env === "apt" ? 0.55 : 0.55; W.hemi.color.set(env === "street" ? "#ffe2c0" : env === "kitchen" ? "#c8b8d8" : env === "apt" ? "#7a88c0" : "#f2dcc0");
  W.hemi.groundColor.set(env === "street" ? "#c89a68" : "#6a4a32");
  W.sky.mesh.visible = env === "street" || env === "apt"; W.sky.mesh.position.copy(cam.position);
  W.sky.mat.uniforms.uNight.value = env === "apt" ? 0.72 : 0.0; W.sky.mat.uniforms.uSun.value.copy(env === "apt" ? V(0.2, 0.02, -1).normalize() : V(0.55, 0.12, 0.8).normalize()); W.sky.mat.uniforms.uCloud.value = 1;
  W.street.lamps.forEach((l, i) => { l.setLit(0); l.g.visible = !(i === 1 && t >= B.street && t < B.aimT); });   // the post would stand right behind his head in the walk-in

  // ---- lights on the cast
  const L0 = W.lightsC[0], L1 = W.lightsC[1], L2 = W.lightsC[2];
  type LS = [THREE.Vector3, string, number, number];
  const setL = (a: LS, b: LS, c: LS) => { ([[L0, a], [L1, b], [L2, c]] as [LabLight, LS][]).forEach(([L, S]) => { L.pos.copy(S[0]); L.col.set(S[1]).multiplyScalar(S[2]); L.range = S[3]; }); };
  const applyL = (a: AliveActor, amb: V3, rim: V3) => { const un = a.mat.uniforms; un.lc.value.forEach((v: THREE.Vector3, i: number) => v.set(W.lightsC[i].col.r, W.lightsC[i].col.g, W.lightsC[i].col.b));
    un.lp.value.forEach((v: THREE.Vector3, i: number) => v.copy(W.lightsC[i].pos)); un.lr.value.forEach((_: number, i: number) => (un.lr.value[i] = W.lightsC[i].range));
    un.uAmb.value.set(...amb); un.uHazeK.value = 0; un.uRim.value.set(...rim); };
  const arms = (rx: number, ry: number, rx2: number, ry2: number, lx: number, ly: number, lx2: number, ly2: number) => (g: Rig) => ({ r: [[g.shR[0] + rx * g.HH, g.shR[1] + ry * g.HH], [g.shR[0] + rx2 * g.HH, g.shR[1] + ry2 * g.HH]], l: [[g.shL[0] - lx * g.HH, g.shL[1] + ly * g.HH], [g.shL[0] - lx2 * g.HH, g.shL[1] + ly2 * g.HH]], lf: true, rf: true }) as ReturnType<NonNullable<FrontOpts["rig"]>>;
  const lightFor = (p: THREE.Vector3) => {
    if (env === "street") { setL([p.clone().add(V(-4, 4.5, 5.5)), "#ffe0b0", 1.35, 30], [p.clone().add(V(2.5, 2.0, 3.0)), "#ffd0a0", 0.45, 12], [cam.position.clone(), "#ffe8d0", 0.3, 10]); return { amb: [0.62, 0.55, 0.48] as V3, rim: [1.3, 0.9, 0.5] as V3 }; }
    if (env === "kitchen") { setL([KW(0, 1.7, 0.6), "#ffc070", 1.6, 6], [V(p.x + 0.4, p.y + 2.2, p.z + 0.8), "#ffb070", 0.6, 4], [cam.position.clone(), "#ffe0c8", 0.3, 8]); return { amb: [0.42, 0.36, 0.33] as V3, rim: [1.2, 0.8, 0.4] as V3 }; }
    setL([V(p.x * 0.6 + HO.x * 0.4, p.y + 2.6, p.z + 0.8), "#ffc070", 1.5, 6], [V(p.x + 0.4, p.y + 2.3, p.z), "#ffb070", 0.8, 4], [cam.position.clone(), "#ffe0c8", 0.35, 8]);
    return { amb: [0.44, 0.38, 0.34] as V3, rim: [1.2, 0.8, 0.4] as V3 }; };
  type ActS = { view?: "front" | "back"; vel?: THREE.Vector3; lift?: number; words?: Word[]; heading?: THREE.Vector3; scale?: number; mirror?: boolean };
  const act = (a: AliveActor, p: THREE.Vector3, o: FrontOpts, s: ActS = {}) => { a.mesh.visible = true; const lt = lightFor(p);
    a.update(cam, t, { pos: p, lift: s.lift ?? 0, view: s.view ?? (s.vel || s.heading ? undefined : "front"), vel: s.vel, heading: s.heading, scale: s.scale ?? 1, words: s.words }, { light: -Math.PI / 4, ...o }); applyL(a, lt.amb, lt.rim);
    if (s.mirror) { a.mesh.scale.x *= -1; } a.mesh.updateMatrixWorld(); };
  const runO = (ph: number, expr: FrontOpts["expr"] = "eager", extra?: FrontOpts["extra"], xk = ""): FrontOpts => ({ mode: "stand", expr, run: q(ph % 1, 1 / 16), runK: 0.85, extra, xk: "rn" + xk });
  const walkO = (ph: number, o: FrontOpts = {}): FrontOpts => ({ mode: "stroll", phase: q(ph % 1, 1 / 16), ...o });
  const rayH = (lit = 0, blink = 0, dir = 1, ang = 0, side: "r" | "l" = "r") => (pn: Pen, g: Rig) => D2.ray2d(pn, side === "r" ? g.handR : g.handL, g, lit, blink, dir, ang);
  const radio = (pn: Pen, g: Rig) => { const H = g.handL; if (!H) return; const u = g.HH / 100; pn.poly([[H[0] - 7 * u, H[1] - 22 * u], [H[0] + 7 * u, H[1] - 22 * u], [H[0] + 7 * u, H[1] + 6 * u], [H[0] - 7 * u, H[1] + 6 * u]], "#2a2a2c", 2 * u); pn.stroke([[H[0] + 4 * u, H[1] - 22 * u], [H[0] + 4 * u, H[1] - 34 * u]], 2.4 * u, "#2a2a2c"); pn.dot(H[0], H[1] - 14 * u, 2 * u, "#c84030"); };
  const fl = q(Math.sin(t * 24), 0.5);
  [G, ...W.cops].forEach((a) => (a.mesh.visible = false));
  G.mat.uniforms.uPull.value = 0;

  // ---- AIMING: the drawn ray points (on screen) from his hand straight at the target; returns the muzzle point (world) for the beam
  const HHPX = 250.8, RAYU = HHPX / 100 * 1.15;
  const aimAng = (target: THREE.Vector3) => { G.mesh.updateMatrixWorld(); const h = G.hand("r", 0.04).project(cam), tp = target.clone().project(cam);
    return q(Math.atan2(-(tp.y - h.y) * 640, (tp.x - h.x) * 360), 0.05); };
  const muzzle = (ang: number) => { const hc = G.cur?.hands.r ?? [300, 600]; const c = Math.cos(ang), s = Math.sin(ang); const a = 60 * RAYU, b = -7 * RAYU;
    const px = hc[0] + (a * c - b * s), py = hc[1] + (a * s + b * c); return G.mesh.localToWorld(V((px - 300) * SU, (975 - py) * SU, 0.05)); };

  // ---- hide all the moving props; each beat shows what it needs
  W.truck.g.visible = env === "street"; W.cars.forEach((c) => (c.g.visible = env === "street"));
  W.ray.g.visible = false; W.driver.visible = false; W.hand.g.visible = false; W.hand2.g.visible = false; W.tinyShadow.visible = false; W.pFlap.visible = false;
  W.orb.tick(t, 0, 1, cam); W.beam.visible = false; W.beamGlow.visible = false;
  W.tiny.g.visible = false; W.bigPivot.visible = false; W.dust.tick(-1, V(0, 0, 0), V(0, 0, 1)); W.bills.g.visible = false; W.bundles.forEach((b) => (b.visible = false));
  W.toaster.visible = env === "home"; W.toastK.visible = env === "kitchen"; W.gadK.g.visible = env === "kitchen";
  W.apt.blast(env === "apt" ? t - B.burst : -1);
  W.gad.set(0.6 + 0.15 * Math.sin(t * 3));
  W.truck.setDoors(0); W.truck.g.scale.setScalar(1); W.truck.g.position.copy(TRUCK_P); W.truck.g.rotation.set(0, 0, 0);
  W.ray.setSwitch(0);
  const zap = (from: THREE.Vector3, to: THREE.Vector3, k: number, w = 0.012) => { if (k <= 0.01) return; const d = to.clone().sub(from); const L = d.length() * cl(k * 2.5);
    for (const [b, ww] of [[W.beam, w], [W.beamGlow, w * 3.0]] as [THREE.Mesh, number][]) { b.visible = true; b.position.copy(from).addScaledVector(d.clone().normalize(), L / 2); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.scale.set(ww * (0.85 + 0.15 * Math.sin(t * 60)), L, ww); }
    (W.beam.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - cl((k - 0.7) / 0.3)); };
  const shrinkK = (t0: number, t1: number, t2: number) => ({ orb: t < t0 ? 0 : t < t2 ? ss(seg(t, t0, t0 + 0.2)) * (1 - ss(seg(t, t2 - 0.12, t2))) : 0, s: 1 - ss(seg(t, t1, t2 - 0.08)), burst: t >= t2 ? t - t2 : -1 });

  // =====================================================================================================================
  // STREET (0-3.95 opener, 14.22-27.54)
  if (env === "street") {
    const cop = W.cops; const lightsOn = t < B.home || t >= B.police;
    { const on = lightsOn && t < B.cross ? 0.5 : 0; const ph = Math.sin(t * 6); W.pRed.intensity = on * 4 * Math.max(0, ph); W.pBlue.intensity = on * 4 * Math.max(0, -ph); const c0 = t < B.home ? SW(0.4, 1.8, -1.2) : SW(0.6, 1.8, 1.2); W.pRed.position.copy(c0); W.pBlue.position.copy(c0).add(V(1.2, 0, 0)); }
    // police cars: parked with lights in the opener; out of sight 3.95-22.22; pull in to the curb at 22.22
    const carAt = (i: number) => { const stopT = B.police + (i ? 0.9 : 0.7); const x0 = i ? 18 : -18, x1 = i ? 4.6 : -3.4; const k = ss(seg(t, B.police - 0.1, stopT));
      const x = t < B.home ? (i ? 5.2 : -4.8) : lerp(x0, x1, 1 - Math.pow(1 - k, 2)); const dip = t > stopT && t < stopT + 0.4 ? 0.04 * Math.sin((t - stopT) * 16) * Math.exp(-(t - stopT) * 6) : 0;
      W.cars[i].g.position.set(x, -0.16, t < B.home ? (i ? -1.05 : -1.25) : (i ? 2.0 : 1.7)); W.cars[i].g.rotation.set(0, i ? Math.PI + 0.08 : -0.06, dip); W.cars[i].g.visible = t < B.home || t >= B.police; };
    carAt(0); carAt(1);
    W.cars.forEach((c, i) => c.bar.forEach((m, j) => { const ph = (j % 2) ? Math.sin(t * 5 + i) : -Math.sin(t * 5 + i); m.emissiveIntensity = lightsOn ? 0.4 + 1.6 * Math.max(0, ph) : 0.05; }));
    // the truck: parked (14.22-19.8), shrinks inside the warm orb, the toy drops + bounces on the road, scooped up
    W.truck.g.visible = t >= B.street && t < B.popT;
    if (t >= B.zapT && t < B.popT) { const sk = shrinkK(B.zapT, B.shrinkT, B.popT); const s = Math.max(0.022, sk.s); W.truck.g.scale.setScalar(s); W.truck.g.position.set(TRUCK_P.x, lerp(ORB_T.y - 1.45 * s, TRUCK_P.y, s), TRUCK_P.z); }
    { const sk = shrinkK(B.zapT, B.shrinkT, B.popT); if (t >= B.zapT && t < B.popT + 0.7) { W.orb.g.position.copy(ORB_T); W.orb.tick(t, sk.orb, 3.2 * Math.max(0.25, sk.s) + 0.15, cam, sk.burst, 0.42); } }
    if (t >= B.popT && t < B.scoop + 0.72) { const a = t - B.popT; W.tiny.g.visible = true; W.tiny.g.scale.setScalar(0.022); const drop = ORB_T.clone().add(V(0, -1.45 * 0.022, 0));
      const k = cl(a / 0.3); const y = a < 0.22 ? lerp(drop.y, TINY_LAND.y, (a / 0.22) ** 2) : TINY_LAND.y + 0.06 * Math.abs(Math.sin((a - 0.22) * 14)) * Math.exp(-(a - 0.22) * 9);
      W.tiny.g.position.set(lerp(drop.x, TINY_LAND.x, k), y, lerp(drop.z, TINY_LAND.z, k)); W.tiny.g.rotation.set(0, 0.5 * k, 0); }
    // ---------- Gary
    const inPocket = arms(0.2, 0.42, -0.08, 0.58, 0.2, 0.42, -0.08, 0.58);
    if (t < B.home) { const g = gOpen(t); const glance = q(Math.sin(t * 2.6), 0.5);
      if (t < B.cut1) act(G, g, walkO(t * 1.7, { expr: "smile", look: 0.3 * glance, rig: inPocket, xk: "op" + glance }), { vel: V(0, 0, 1), view: "front" });
      else if (t < B.cut2) { const pat = q(Math.abs(Math.sin((t - B.cut1) * 7)), 0.5);   // pats the toy truck in his hoodie pocket
        act(G, g, walkO(t * 1.7, { expr: "sly", look: 0.25, rig: arms(0.25, 0.4, 0.02, 0.5 + 0.06 * pat, 0.3, 0.3, 0.2, 0.5), xk: "pat" + pat }), { vel: V(0, 0, 1), view: "front" }); }
      else if (t < B.cut3) act(G, g, walkO(t * 1.7, { expr: "smile", look: -0.3 * glance, rig: inPocket, xk: "op2" + glance }), { vel: V(0, 0, 1), view: "front" });
      else act(G, g, walkO(t * 1.7, { expr: "smile", look: 0.3, rig: inPocket, xk: "op3" }), { vel: V(-1.4, 0, 0.75) });
      // the real 3D toy armored truck peeking out of the kangaroo pocket (a hoodie-coloured pocket edge in front of its wheels)
      G.mesh.updateMatrixWorld(); W.tiny.g.visible = true; W.tiny.g.scale.setScalar(0.024); W.tiny.setDoors(0);
      W.tiny.g.position.copy(G.mesh.localToWorld(V(-0.02, 0.655, 0.06))); W.tiny.g.quaternion.copy(G.mesh.quaternion); W.tiny.g.rotateY(0.35);
      W.pFlap.visible = true; W.pFlap.position.copy(G.mesh.localToWorld(V(0, 0.667, 0.1))); W.pFlap.quaternion.copy(G.mesh.quaternion); }
    else if (t < B.aimT) { const g = gSneak(t);
      if (t < 14.85) act(G, g, walkO(t * 1.8, { expr: "smile", look: 0.2, rig: arms(0.3, 0.25, 0.3, 0.5, 0.25, 0.3, 0.1, 0.5), extra: rayH(0.1, 0, 1, 0.4), xk: "sw" }), { vel: V(1.4, 0, 0) });
      else if (t < B.cab) { const lk = seg(t, 14.85, 15.15), cr = ss(seg(t, 15.2, 15.5));   // stops: spots the truck, then a sly crouch
        act(G, g, { mode: "stand", expr: t < 15.15 ? "startled" : "sly", look: lerp(0.0, 0.75, ss(lk)), crouch: 0.3 * cr, tilt: 6 * cr, headTilt: t > 15.2 ? 6 : 0, rig: arms(0.3, 0.2, 0.35, 0.45 - 0.1 * cr, 0.25, 0.3, 0.05, 0.45), extra: rayH(0.1, 0, 1, 0.5), xk: "spot" + q(lk, 0.25) + q(cr, 0.25) + (t < 15.15 ? 0 : 1) }); }
      else if (t >= B.sneak) act(G, g, walkO(t * 2.3, { expr: "sly", look: 0.6, crouch: 0.35, tilt: 4, rig: arms(0.3, 0.25, 0.3, 0.5, 0.25, 0.3, 0.1, 0.5), extra: rayH(0.15, 0, 1, 0.4), xk: "sn" }), { vel: t < 17.85 ? V(1.3, 0, 0.2) : undefined, heading: t < 17.85 ? V(1, 0, 0.35) : undefined }); }
    else if (t < B.scoop) { const g = G_AIM.clone(); const aimK = ss(seg(t, B.aimT, B.aimT + 0.58)); const press = t > B.zapT - 0.06; const rec = press ? Math.sin(Math.PI * seg(t, B.zapT, B.zapT + 0.22)) : 0;
      const ex = t < B.aimT + 0.88 ? "sly" : t < B.zapT ? "focus" : "eager";
      if (t > B.popT + 0.05) { act(G, g, { mode: "stand", expr: "awe", look: 0.5, crouch: 0.15, rig: arms(0.3, 0.2, 0.35, 0.45, 0.3, 0.25, 0.2, 0.45), extra: rayH(0.2, 0, 1, 0.4), xk: "wow" }); }
      else { act(G, g, { mode: "stand", expr: ex, facing: 1, look: 0.4, crouch: 0.2 * aimK, tilt: -4 * rec, rig: arms(0.35, lerp(0.2, 0.0, aimK), lerp(0.35, 0.72, aimK), lerp(0.45, -0.02, aimK), 0.3, 0.25, 0.2, 0.45), xk: "aimT0" + q(aimK, 0.125) });
        const ang = aimK > 0.95 ? aimAng(ORB_T) : lerp(0.5, 0, aimK); const lit = press ? 1 : 0.35 + 0.3 * aimK;
        act(G, g, { mode: "stand", expr: ex, facing: 1, look: 0.4, crouch: 0.2 * aimK, tilt: -4 * rec, rig: arms(0.35, lerp(0.2, 0.0, aimK), lerp(0.35, 0.72, aimK), lerp(0.45, -0.02, aimK), 0.3, 0.25, 0.2, 0.45), extra: rayH(lit, 0, 1, q(ang, 0.05)), xk: "aimT" + q(aimK, 0.125) + (press ? 1 : 0) + q(ang, 0.05) + ex }, { lift: 0.03 * rec });
        if (t >= B.zapT && t < B.zapT + 0.45) zap(muzzle(ang), ORB_T, seg(t, B.zapT, B.zapT + 0.45), 0.035); } }
    else if (t < B.police) { // walks to it, CROUCHES, scoops the toy truck up in his hand, slips it into his hoodie pocket, walks off
      const s0 = B.scoop, g = G_SCOOP; const wk = seg(t, s0, s0 + 0.45), ck = ss(seg(t, s0 + 0.45, s0 + 0.6)), up = seg(t, s0 + 0.85, s0 + 1.1), slip = seg(t, s0 + 1.1, s0 + 1.35);
      if (wk < 1) act(G, L3(G_AIM, g, ss(wk)), walkO(t * 2.4, { expr: "eager", look: 0.4, rig: arms(0.3, 0.25, 0.3, 0.5, 0.3, 0.25, 0.2, 0.45), extra: rayH(0.1, 0, -1, 0.9, "l"), xk: "to" }), { vel: V(1.8, 0, 0.5) });
      else if (t < s0 + 0.85) act(G, g, { mode: "stand", expr: "eager", crouch: ck, look: 0.5, tilt: -10 * ck, rig: arms(0.32, 0.3 + 0.15 * ck, 0.45, 0.75 + 0.3 * ck, 0.3, 0.3, 0.2, 0.5), extra: rayH(0.1, 0, -1, 0.9, "l"), xk: "ck" + q(ck, 0.25) });
      else if (t < s0 + 1.1) act(G, g, { mode: "stand", expr: "smile", crouch: 1 - ss(up), look: 0.2, rig: arms(0.32, lerp(0.45, 0.3, up), lerp(0.45, 0.05, up), lerp(1.05, 0.5, up), 0.3, 0.3, 0.2, 0.5), extra: rayH(0.1, 0, -1, 0.15, "l"), xk: "up" + q(up, 0.25) });
      else { const wk2 = seg(t, s0 + 1.1, B.police); act(G, L3(g, gCross(B.police), wk2), walkO(t * 2.0, { expr: "smile", look: 0.4, rig: slip < 1 ? arms(0.3, 0.3, lerp(0.05, -0.12, slip), lerp(0.5, 0.62, slip), 0.3, 0.3, 0.2, 0.5) : arms(0.2, 0.42, -0.08, 0.58, 0.3, 0.3, 0.2, 0.5), extra: rayH(0.1, 0, -1, 0.15, "l"), xk: "off" + q(slip, 0.25) }), { vel: V(2.0, 0, -0.2) }); }
      if (t >= s0 + 0.6 && t < s0 + 1.3) { G.mesh.updateMatrixWorld(); const h = G.hand("r", 0.06); const kk = ss(seg(t, s0 + 0.6, s0 + 0.82)); W.tiny.g.visible = true;
        const pk = seg(t, s0 + 1.1, s0 + 1.3); const pocketP = G.mesh.localToWorld(V(0.0, 0.62, 0.05));
        W.tiny.g.position.copy(L3(L3(TINY_LAND, h.clone().add(V(0, 0.01, 0)), kk), pocketP, ss(pk))); W.tiny.g.scale.setScalar(0.022 * (1 - 0.6 * ss(pk))); W.tiny.g.rotation.set(0, 0.5 + 0.3 * kk, 0); } }
    else { const g = gCross(t); const tip = seg(t, B.tip - 0.05, B.tip + 0.6), tk = Math.sin(Math.PI * tip);   // strolls ACROSS past them all; tips his brow on "tipped his hat"
      act(G, g, walkO(t * 1.6, { expr: "smile", look: tk > 0.05 ? 0.7 : 0.35, rig: tk > 0.05 ? arms(0.38, lerp(0.2, -0.22, tk), lerp(0.4, 0.08, tk), lerp(0.4, -0.72, tk), 0.25, 0.3, 0.15, 0.5) : arms(0.2, 0.42, -0.08, 0.58, 0.25, 0.3, 0.15, 0.5),
        extra: rayH(0.05, 0, -1, 0.15, "l"), xk: "wk" + q(tk, 0.2) }), { vel: V(1.2, 0, 0), view: "front", words: GARY_W }); }
    // ---------- the cops: each one at his OWN spot, doing his own search action, a new one every ~0.85 s (they never walk along with Gary)
    const mood = (i: number) => q(Math.sin(t * (2.3 + i * 0.37) + i * 1.7), 0.5);
    const HD = [V(1, 0, 0.6), V(-1, 0, 0.5), V(0.3, 0, 1), V(-0.8, 0, 0.9), V(0.9, 0, 0.8), V(-0.4, 0, 1)];
    const copAct = (a: AliveActor, p: THREE.Vector3, kind: string, i: number, words?: Word[]) => { const m = mood(i), hd = HD[i];
      if (kind === "scratch") { const sc = q(Math.sin(t * 9), 0.5); act(a, p, { mode: "stand", expr: "puzzled", look: 0.3, headTilt: 8, rig: arms(0.3, -0.25, -0.12, -0.72 + 0.04 * sc, 0.3, 0.3, 0.3, 0.5), xk: "scr" + sc }, { heading: hd }); return; }
      if (kind === "street") { const lk = q(Math.sin(t * 2.2 + i), 1); act(a, p, { mode: "stand", expr: "startled", look: lk, headTilt: 4 * lk, rig: arms(0.3, 0.3, 0.3, 0.5, 0.3, 0.3, 0.3, 0.5), xk: "st" + lk }, { heading: V(lk >= 0 ? 1 : -1, 0, 0.35) }); return; }
      if (kind === "brow") { act(a, p, { mode: "stand", expr: "puzzled", look: 0.9, tilt: -3, rig: arms(0.3, -0.25, -0.05, -0.62, 0.3, 0.3, 0.3, 0.5), xk: "brow" }, { heading: V(-0.4, 0, 1) }); return; }
      const nod = t > B.hello && t < B.hello + 0.8 ? q(Math.abs(Math.sin((t - B.hello) * 9)), 0.5) : 0;
      if (kind === "crouch") act(a, p, { mode: "stand", expr: "puzzled", crouch: 1, tilt: 12 * m, look: 0.6 * m, headTilt: 6 * m + 6 * nod, rig: arms(0.35, 0.3, 0.6, 0.72 + 0.06 * m, 0.3, 0.3, 0.3, 0.6), xk: "cr" + m + nod }, { heading: hd });
      else if (kind === "sky") act(a, p, { mode: "stand", expr: "puzzled", look: 0.1 + 0.4 * m, headTilt: 10 * m, tilt: -6, rig: arms(0.3, -0.25, -0.05, -0.62, 0.3, 0.3, 0.3, 0.5), xk: "sky" + m }, { heading: hd });
      else if (kind === "point") act(a, p, { mode: "stand", expr: "startled", look: 0.7 * m, rig: m > 0 ? arms(0.35, -0.05, 0.85, -0.25, 0.3, 0.22, 0.5, 0.2) : arms(0.3, 0.22, 0.5, 0.2, 0.35, -0.05, 0.85, -0.25), xk: "pt" + m }, { heading: hd });
      else act(a, p, { mode: "stand", expr: "startled", look: 0.4 * m, rig: arms(0.35, 0.2, 0.5, 0.35, 0.25, 0.25, 0.02, 0.05), extra: radio, xk: "rd" + m }, { words }); };
    if (t < B.home) {
      const plan = [["radio", "point", "radio", "street", "radio"], ["point", "radio", "point", "sky", "point"], ["crouch", "crouch", "scratch", "crouch", "crouch"],
        ["street", "sky", "brow", "brow", "street"], ["street", "point", "radio", "street", "sky"], ["radio", "street", "scratch", "radio", "point"]];
      const radioW = [{ start: 0.05, end: 0.6 }, { start: 0.8, end: 1.4 }, { start: 1.6, end: 2.2 }, { start: 2.5, end: 3.1 }, { start: 3.3, end: 3.9 }];
      OPEN_COPS.forEach(([p0, ], i) => { const slot = Math.min(4, Math.floor((t + 0.3 * i) / 0.85)); const kind = plan[i][slot];
        const p = p0.clone().add(V(0.12 * Math.sin(t * 1.3 + i * 2), 0, 0.08 * Math.cos(t * 1.1 + i)));
        copAct(cop[i], p, kind, i, radioW); }); }
    else if (t >= B.police) {
      const spots: [THREE.Vector3, THREE.Vector3, number, string][] = [[SW(-2.4, 0, 1.4), SW(-1.6, 0, -0.7), 0, "crouch"], [SW(3.4, 0, 1.4), SW(1.5, 0, -0.6), 0.1, "crouch"], [SW(-2.2, 0, 1.6), SW(-0.8, 0, 0.7), 0.05, "sky"],
        [SW(3.6, 0, 1.6), SW(0.05, 0, -0.1), 0.15, "point"], [SW(3.2, 0, 1.7), SW(0.95, 0, 0.9), 0.12, "radio"], [SW(-2.6, 0, 1.8), SW(2.45, 0, 0.5), 0.2, "run"]];
      const t0 = B.police + 0.8, t1 = B.police + 1.55;
      spots.forEach(([p0, p1in, d, kind0], i) => { let kind = kind0; const a = cop[i]; if (t < t0 + d) return; const k = seg(t, t0 + d, t1 + d);
        if (k < 1) { const v = p1in.clone().sub(p0); act(a, L3(p0, p1in, ss(k)), runO(t * 3.0 + i * 0.25, "startled"), { vel: v, mirror: v.x < 0 }); return; }
        const acts = ["crouch", "scratch", "sky", "street", "radio", "point"]; const cyc = Math.floor((t - t1 - d) / 0.8 + i * 2); if (kind !== "run") kind = acts[(cyc + i) % acts.length];
        const p1 = p1in.clone().add(V(0.3 * Math.sin((t + i) * 1.6), 0, 0.18 * Math.cos((t + i) * 1.6)));
        if (kind === "run") { const ang = (t - t1) * 1.8 + i; const pr = SW(2.45 + 0.5 * Math.cos(ang), 0, 0.5 + 0.35 * Math.sin(ang)); act(a, pr, runO(t * 3.0 + i, "startled"), { vel: V(-Math.sin(ang), 0, Math.cos(ang)), mirror: -Math.sin(ang) < 0 }); return; }
        copAct(a, p1, kind, i, [{ start: t1 + 0.1, end: t1 + 0.8 }, { start: t1 + 1.0, end: t1 + 1.8 }, { start: B.hello + 0.9, end: B.hello + 1.3 }]); }); }
  }
  // =====================================================================================================================
  // WORKSHOP (3.95-14.22): wide, the whole bench; his own mitten hands hold the tools (no 3D hands)
  if (env === "home") {
    const door = W.shop.door; if (door) door.rotation.y = -Math.PI / 2;
    const tsk = shrinkK(B.zap + 0.05, B.shrink, B.pop);
    { const s = t < B.zap ? 1 : Math.max(0.05, tsk.s); W.toaster.scale.setScalar(s); const a = t - B.pop; const centreY = TOASTER_P.y + 0.11;
      W.toaster.position.copy(TOASTER_P); W.toaster.position.y = t < B.pop ? lerp(centreY - 0.11 * 0.05 - 0.002, TOASTER_P.y, s) : TOASTER_P.y + (a < 0.12 ? (centreY - TOASTER_P.y) * (1 - (a / 0.12) ** 2) : 0.012 * Math.abs(Math.sin((a - 0.12) * 18)) * Math.exp(-(a - 0.12) * 10));
      W.sugar.visible = true; W.orb.g.position.set(TOASTER_P.x, centreY, TOASTER_P.z); W.orb.tick(t, tsk.orb, 0.28 * Math.max(0.3, tsk.s) + 0.04, cam, tsk.burst, 0.38); }
    const PICK = B.sw + 0.25;
    if (t < PICK) { W.ray.g.visible = true; W.ray.g.position.copy(RAY_BENCH); W.ray.g.rotation.set(Math.PI / 2, 0.15, 0); W.ray.set(0, 0); }
    if (t >= B.macro && t < 13.75) { W.ray.g.visible = true; W.ray.g.position.copy(HW(0.25, 0.96, -1.75)); W.ray.g.rotation.set(Math.PI / 2, 0.4, 0); W.ray.set(0.2, 0); W.ray.setSwitch(1); }
    const sd = (ang: number) => (pn: Pen, g: Rig) => D2.screwdriver(pn, g.handR, g, ang);
    if (t < B.close1) { const tw = q(Math.sin(t * 7), 0.5), ph = Math.floor((t - B.home) / 0.7);   // tinkering: screwdriver in, a look at the ray, back to it
      act(G, G_BENCH, { mode: "stand", expr: ph % 2 ? "eager" : "focus", facing: 1, look: ph % 2 ? 0.2 : 0.6, crouch: 0.3, tilt: 10, rig: arms(0.35, 0.15, 0.55, 0.32 + 0.06 * tw, 0.3, 0.15, 0.1 + 0.05 * (ph % 2), 0.35), extra: sd(-0.9 + 0.3 * tw), xk: "wk" + tw + (ph % 2) }); }
    else if (t < 6.2) { const tw = q(Math.sin((t - B.close1) * 10), 0.5);   // tightening the last screw (the screwdriver twists in his mitten)
      act(G, G_BENCH, { mode: "stand", expr: "focus", facing: 1, look: 0.7, crouch: 0.35, tilt: 12, rig: arms(0.35, 0.2, 0.5, 0.42, 0.3, 0.2, 0.3, 0.45), extra: sd(-1.3 + 0.35 * tw), xk: "tight" + tw }); }
    else if (t < B.sw) { const k = seg(t, 6.2, B.sw); const wp = q(Math.sin(t * 9), 0.5);   // sets the screwdriver down, wipes the ray, leaning in
      act(G, G_BENCH, { mode: "stand", expr: k < 0.5 ? "focus" : "eager", facing: 1, look: 0.7, crouch: 0.25, tilt: 8, rig: arms(0.35, 0.15, 0.5 + 0.08 * wp, 0.35, 0.3, 0.2, 0.2, 0.4), xk: "wipe" + wp + (k < 0.5 ? 0 : 1) }); }
    else if (t < B.lift) { const pk = ss(seg(t, B.sw, PICK)), lit = t < 7.4 ? 0 : 0.15 + 0.6 * ss(seg(t, 7.4, 8.0));   // picks the ray up by its grip, thumbs the switch, the bulb warms up
      act(G, G_BENCH, { mode: "stand", expr: t < 7.4 ? "focus" : "eager", facing: 1, look: 0.5, crouch: 0.3 * (1 - pk), tilt: 8 * (1 - pk), rig: arms(0.3, lerp(0.15, 0.3, pk), lerp(0.5, 0.45, pk), lerp(0.4, 0.5, pk), 0.3, 0.25, 0.25, 0.45), extra: t >= PICK ? rayH(q(lit, 0.05), 0, 1, 0.6) : undefined, xk: "pick" + q(pk, 0.25) + q(lit, 0.05) }); }
    else if (t < B.macro) {
      const toT = V(TOASTER_P.x, TOASTER_P.y + 0.11, TOASTER_P.z); const gp = HW(-0.4, 0, -0.95);
      const up = ss(seg(t, B.lift, 8.5)), tn = ss(seg(t, 8.6, 9.25));
      const dirT = toT.clone().sub(gp).setY(0).normalize(), toCam = cam.position.clone().sub(gp).setY(0).normalize();
      const heading = toCam.clone().lerp(dirT, tn).normalize();
      const aimK = ss(seg(t, B.aim, 9.8)), press = t >= B.zap - 0.05, rec = press ? Math.sin(Math.PI * seg(t, B.zap, B.zap + 0.22)) : 0;
      const ex = t < 8.6 ? "eager" : t < B.zap ? "focus" : t < B.pop ? "startled" : "awe";
      const rig = t < B.aim ? arms(0.3, lerp(0.3, 0.1, up), lerp(0.45, 0.6, up), lerp(0.5, 0.2, up), 0.3, 0.25, 0.25, 0.45) : arms(0.35, 0.05, 0.62, -0.02 + 0.03 * rec, 0.3, 0.2, 0.2, 0.4);
      act(G, L3(G_BENCH, gp, tn), { mode: "stand", expr: ex, look: 0.3, crouch: t < B.aim ? 0.25 * (1 - up) : 0.15 + 0.1 * aimK, tilt: -4 * rec, rig, extra: tn < 0.5 ? rayH(0.75, 0, 1, lerp(0.6, 0.2, up)) : undefined, xk: "turn" + q(up, 0.25) + (tn < 0.5 ? 0 : 1) + q(aimK, 0.25) + (press ? 1 : 0) + ex }, { heading, lift: 0.03 * rec });
      if (tn >= 0.5) { G.mesh.updateMatrixWorld(); const h = G.hand("r", 0.02); W.ray.g.visible = true; W.ray.g.scale.setScalar(0.8); W.ray.g.position.copy(h);
        const dd = toT.clone().sub(h).normalize(); W.ray.g.quaternion.setFromUnitVectors(V(1, 0, 0), dd); W.ray.set(press ? 1 - 0.4 * seg(t, B.zap + 0.2, B.pop) : 0.7, 0); W.ray.setSwitch(1); W.ray.g.updateMatrixWorld();
        if (t >= B.zap && t < B.zap + 0.4) zap(W.ray.g.localToWorld(W.ray.muzzle.clone()), toT, seg(t, B.zap, B.zap + 0.4)); } }
    else { // leans in to the sugar-cube toaster (awe), then straightens up, snatches the ray: off to try something bigger
      const lk = seg(t, B.lean, 13.4), upk = ss(seg(t, 13.6, 13.95));
      if (t < 13.6) act(G, HW(0.05, 0, -1.3), { mode: "stand", expr: "awe", crouch: lerp(0.0, 0.9, ss(lk)), tilt: 10 * ss(lk), facing: 1, look: 0.5, headTilt: t > 13.4 ? 6 : 0, rig: arms(0.3, 0.3, 0.35, 0.55, 0.3, 0.3, 0.35, 0.55), xk: "lean" + q(lk, 0.25) + (t > 13.4 ? 1 : 0) });
      else act(G, HW(0.05, 0, -1.3), { mode: "stand", expr: "sly", crouch: 0.9 * (1 - upk), tilt: 10 * (1 - upk), facing: 1, look: -0.4, rig: arms(0.3, lerp(0.3, 0.1, upk), lerp(0.35, 0.5, upk), lerp(0.55, 0.15, upk), 0.3, 0.3, 0.35, 0.55), extra: t >= 13.75 ? rayH(0.4, 0, 1, 0.5) : undefined, xk: "upk" + q(upk, 0.25) + (t >= 13.75 ? 1 : 0) }); }
  }
  // =====================================================================================================================
  // KITCHEN (27.54-38.89): Gary sits BEHIND the table facing us; the toy truck rides in his raised palm, well above the tabletop
  if (env === "kitchen") {
    W.gadK.g.position.copy(KW(-2.45, 1.6, -0.6)); W.gadK.g.rotation.set(0, Math.PI / 2, 0); W.gadK.g.scale.setScalar(1.3); W.gadK.set(0.15);
    W.kit.chair.position.set(SEATK.x - KO.x, 0, SEATK.z - KO.z - 0.06); W.kit.chair.rotation.y = 0;
    // the ray on the table: its top light blinks with every beep, faster and faster (31.95 -> the blast)
    const beepAt = (a: number, b: number, f0: number, f1: number) => { if (t < a || t > b) return 0; let tt = a, n = 0; while (tt <= t && n < 300) { const k = (tt - a) / (b - a); const fq = f0 + (f1 - f0) * k; const next = tt + 1 / fq; if (t < next) return t - tt < 0.5 / fq ? 1 : 0; tt = next; n++; } return 0; };
    const blink = beepAt(BEEP0, B.blast, 1.6, 12);
    W.ray.g.visible = true; W.ray.g.scale.setScalar(0.8); W.ray.g.position.copy(RAY_TABLE); W.ray.g.rotation.set(Math.PI / 2, 0, 0.35); W.ray.set(0.15 + 0.35 * blink, blink); W.ray.setSwitch(1);
    // the toaster: sugar-cube size, then it springs back full size in a quick warm puff, a little bounce, the table jolts
    { const g0 = B.grow; const k = t < g0 + 0.12 ? 0 : seg(t, g0 + 0.12, g0 + 0.45); const over = k >= 1 ? 1 + 0.12 * Math.sin((t - g0 - 0.45) * 22) * Math.exp(-(t - g0 - 0.45) * 7) : lerp(0.05, 1.12, eo(k));
      const s2 = t < g0 + 0.12 ? 0.05 : over; W.toastK.scale.setScalar(s2); W.toastK.position.copy(TOAST_TABLE); W.toastK.rotation.y = -0.4;
      const hop = t > g0 + 0.3 && t < g0 + 0.7 ? 0.05 * Math.sin(Math.PI * seg(t, g0 + 0.3, g0 + 0.7)) : 0; W.toastK.position.y += hop;
      W.toastK.children.forEach((c) => { if (c.userData.toast) c.position.y = 0.2 + (t > g0 + 0.5 ? 0.09 * Math.sin(Math.PI * cl((t - g0 - 0.5) / 0.6)) + (t > g0 + 1.1 ? 0.03 : 0) : 0); });
      if (t >= g0 - 0.15 && t < g0 + 0.7) { W.orb.g.position.copy(TOAST_TABLE).add(V(0, 0.11 * Math.max(0.3, s2), 0)); W.orb.tick(t, ss(seg(t, g0 - 0.15, g0 + 0.15)) * (1 - ss(seg(t, g0 + 0.35, g0 + 0.6))), Math.min(0.16, 0.06 + 0.2 * cl(s2)), cam, -1, 0.28); }
      W.kit.table.position.y = TB + (t > g0 + 0.3 && t < g0 + 0.55 ? 0.03 * Math.sin(Math.PI * seg(t, g0 + 0.3, g0 + 0.55)) : 0); }
    // Gary: a new action every ~0.6-1 s; his hands stay ABOVE the tabletop; no shaking hand
    // the palm is held OUT at his side (a black mitten in front of the black hoodie can't be seen)
    const palm = (rx2 = 0.48, ry2 = 0.2, l: [number, number, number, number] = [0.3, 0.42, 0.2, 0.55]) => arms(0.35, 0.45, rx2, ry2, ...l);
    let o: FrontOpts, lift = 0, yaw = 0.35, roll = 0, doors = 0;
    // every ~0.6 s a NEW action: raise it, turn it over, peek in, set it down, hands behind head, snap to the ray, lean in,
    // eyes dart, snatch it back, look at the toaster, jolt, recoil, freeze + dart, "Oh crap"
    let onTable = 0;   // 0 = in his palm, 1 = sitting on the table
    if (t < 27.95) { const r = ss(seg(t, B.kitchen, 27.95)); o = { expr: "smile", look: 0.4, rig: palm(lerp(0.3, 0.48, r), lerp(0.45, 0.2, r)), xk: "raise" + q(r, 0.25) }; }
    else if (t < B.peek) { const s = ss(seg(t, 27.95, 28.5)); o = { expr: "awe", look: 0.55, headTilt: q(10 * Math.sin(Math.PI * s), 2), rig: palm(0.48, lerp(0.2, 0.05, Math.sin(Math.PI * s))), xk: "over" + q(s, 0.125) }; roll = Math.PI * 2 * s; yaw = lerp(0.35, 2.2, s); }
    else if (t < B.peekEnd) { o = { expr: "awe", look: 0.5, tilt: 6, rig: palm(), xk: "peek" }; doors = 0.9; yaw = 2.2; }
    else if (t < 29.9) { const s = ss(seg(t, B.peekEnd, 29.75)); o = { expr: "smile", look: 0.55, tilt: 8 * Math.sin(Math.PI * s), crouch: 0.15 * Math.sin(Math.PI * s), rig: palm(lerp(0.48, 0.42, s), lerp(0.2, 0.5, s)), xk: "down" + q(s, 0.125) }; doors = 0.9 * (1 - s); yaw = lerp(2.2, 0.35, s); onTable = ss(seg(t, 29.55, 29.75)); }
    else if (t < B.rayClose) { const s = ss(seg(t, 29.9, 30.15)); o = { expr: "smile", look: 0.4, tilt: -6 * s, headTilt: 4, rig: arms(0.35, lerp(0.45, -0.05, s), lerp(0.42, 0.3, s), lerp(0.5, -0.5, s), 0.3, lerp(0.42, -0.05, s), lerp(0.2, 0.3, s), lerp(0.55, -0.5, s)), xk: "relax" + q(s, 0.25) }; onTable = 1; }
    else if (t < 32.0) { const s = ss(seg(t, B.rayClose, 31.5)); o = { expr: "startled", look: -0.75, headTilt: q(-6 * s, 2), tilt: -6, rig: arms(0.35, 0.2, 0.45, 0.0, 0.3, 0.2, 0.45, 0.0), xk: "snap" + q(s, 0.25) }; onTable = 1; }
    else if (t < 32.8) { const s = ss(seg(t, 32.0, 32.4)); o = { expr: "worried", look: -0.85, crouch: 0.25 * s, tilt: -10 * s, rig: arms(0.3, 0.42, 0.25, 0.55, 0.35, 0.3, 0.55, 0.3 - 0.15 * s), xk: "leanR" + q(s, 0.25) }; onTable = 1; }
    else if (t < 33.6) { const n = Math.floor((t - 32.8) / 0.27) % 2; o = { expr: "worried", look: n ? 0.55 : -0.8, headTilt: n ? 5 : -5, rig: arms(0.3, 0.42, 0.25, 0.55, 0.3, 0.42, 0.2, 0.55), xk: "lr" + n }; onTable = 1; }
    else if (t < B.toast2) { const s = ss(seg(t, 33.6, 33.85)), b = ss(seg(t, 33.85, 34.15)); o = { expr: "worried", look: 0.5, tilt: 8 * s * (1 - b), crouch: 0.15 * s * (1 - b), rig: palm(lerp(0.42, 0.32, b), lerp(lerp(0.2, 0.5, s), 0.25, b)), xk: "grab" + q(s, 0.25) + q(b, 0.25) }; onTable = 1 - b; }
    else if (t < B.grow) { const lk = ss(seg(t, B.toast2, 34.9)); o = { expr: "puzzled", look: lerp(0.3, 0.85, lk), headTilt: q(10 * lk, 2), tilt: 6 * lk, rig: palm(0.32, 0.25), xk: "toast" + q(lk, 0.25) }; }
    else if (t < 36.3) { const j = seg(t, B.grow + 0.25, B.grow + 0.55); o = { expr: t < B.grow + 0.25 ? "puzzled" : "startled", look: 0.8, tilt: -12 * Math.sin(Math.PI * j) - (j >= 1 ? 6 : 0), rig: palm(0.32, 0.25), xk: "jolt" + q(j, 0.25) + (t < B.grow + 0.25 ? 0 : 1) }; lift = 0.06 * Math.sin(Math.PI * j); }
    else if (t < 36.9) { const s = ss(seg(t, 36.3, 36.6)); o = { expr: "startled", look: 0.6, tilt: lerp(-6, -10, s), rig: arms(0.35, lerp(0.45, 0.1, s), lerp(0.32, 0.5, s), lerp(0.25, -0.25, s), 0.3, lerp(0.42, 0.1, s), lerp(0.2, 0.5, s), lerp(0.55, -0.25, s)), xk: "whoa" + q(s, 0.25) }; }
    else if (t < B.freeze) { const s = ss(seg(t, 36.9, 37.3)); o = { expr: "worried", look: lerp(0.6, 0.3, s), tilt: lerp(-10, -2, s), headTilt: q(-6 * s, 2), rig: palm(lerp(0.5, 0.45, s), lerp(-0.25, 0.1, s)), xk: "turnT" + q(s, 0.25) }; }
    else if (t < B.crap) { const n = Math.floor((t - B.freeze) / 0.27) % 3; const looks = [0.85, 0.35, -0.8], tilts = [5, 8, -5];   // FROZEN: only his eyes + head dart toaster -> truck -> ray
      o = { expr: "startled", look: looks[n], headTilt: tilts[n], rig: palm(0.45, 0.1), xk: "dart" + n }; }
    else { const wd = (t >= 38.34 && t < 38.5) || (t >= 38.56 && t < 38.8); o = { expr: "worried", look: 0.35, rig: palm(0.45, 0.1), talk: wd ? 1 : undefined, xk: "crap" + (wd ? 1 : 0) }; }
    G.mat.uniforms.uPull.value = 0;
    act(G, SEATK, { mode: "sit", seat: SEAT, ...o }, { lift });
    G.mesh.updateMatrixWorld(); const h = G.hand("r", 0.07); W.tiny.g.visible = true; W.tiny.g.scale.setScalar(0.028);
    const TT = KW(0.36, 0.615 + W.kit.table.position.y - TB, 0.3);   // its spot on the table (in front of him, right)
    W.tiny.g.position.copy(L3(h.clone().add(V(0, 0.026 + Math.abs(Math.sin(roll)) * 0.02, 0)), TT, onTable)); W.tiny.g.rotation.set(roll, yaw, 0); W.tiny.setDoors(doors);
    if (onTable > 0.95) { W.tinyShadow.visible = true; W.tinyShadow.scale.set(1.3, 0.7, 1); W.tinyShadow.position.copy(TT).add(V(0, 0.004, 0)); W.tinyShadow.rotation.set(-Math.PI / 2, 0, -yaw); }
    if (t > B.freeze) { W.orb.g.position.copy(h).add(V(0, 0.05, 0)); W.orb.tick(t, 0.15 + 0.35 * ss(seg(t, B.freeze, B.blast)), 0.09, cam, -1, 0.22); }
  }
  // the peek close-up: through the toy truck's open back doors: real stacked cash inside
  if (env === "kitchen" && t >= B.peek && t < B.peekEnd && !ov) { W.tiny.g.updateMatrixWorld(); const k = ss(seg(t, B.peek, B.peekEnd));
    C = { pos: W.tiny.g.localToWorld(V(lerp(-7.6, -6.9, k), lerp(3.15, 2.95, k), lerp(0.7, 0.45, k))), look: W.tiny.g.localToWorld(V(-1.6, 1.0, 0)), fov: 40, dof: 0.05, env }; placeCam(C);
  }
  // =====================================================================================================================
  // THE BLAST (38.89-40.99, kept exactly as approved): the kitchen wall bulges, cracks, bursts; the full-size truck drops two floors, cash flies
  if (env === "apt") { const a = t - B.burst; W.apt.winM.forEach((m) => (m.emissiveIntensity = 1.3)); W.apt.lamps.forEach((l) => l.setLit(1));
    const KX = AO.x + Sh.APT.KX, KY = Sh.APT.KY0;
    W.bigPivot.visible = a >= -0.15;
    if (W.bigPivot.visible) { const pushEnd = 0.38, tLand = pushEnd + Math.sqrt(2 * KY / 9.8) * 0.92;
      let zc: number, y: number, pitch: number;
      if (a < pushEnd) { const k = eo(cl((a + 0.15) / (pushEnd + 0.15))); zc = lerp(-3.4, -0.3, k); y = KY; pitch = 0.35 * ss(seg(a, 0.15, pushEnd)); }
      else if (a < tLand) { const f2 = a - pushEnd; zc = -0.3 + 2.4 * f2; y = Math.max(0, KY - 4.9 * f2 * f2 / 0.85); pitch = 0.35 + 0.35 * Math.sin(Math.PI * cl(f2 / (tLand - pushEnd)) * 0.5) - 0.55 * ss(cl((f2 - (tLand - pushEnd) * 0.55) / ((tLand - pushEnd) * 0.45))); }
      else { const b = a - tLand; zc = -0.3 + 2.4 * (tLand - pushEnd) + 0.6 * (1 - Math.exp(-b * 4)); y = 0.28 * Math.abs(Math.sin(b * 9)) * Math.exp(-b * 5.5); pitch = 0.12 * Math.exp(-b * 6) * Math.cos(b * 14); }
      W.bigPivot.position.set(KX + 0.1, y, AO.z + zc); W.bigPivot.rotation.set(pitch, 0.75 * ss(seg(a, 0.3, 1.3)), 0); W.big.setDoors(ss(seg(a, tLand + 0.08, tLand + 0.38)));
      const tc = tLand + 0.15;
      W.bigPivot.updateMatrixWorld(true); const rear = W.big.g.localToWorld(V(-3.0, 1.8, 0)), rearOut = W.big.g.localToWorld(V(-4.0, 2.4, 0)).sub(rear);
      if (a > tc) { W.bills.g.visible = true; W.bills.tick(t, B.burst + tc, rear, rearOut.add(V(0, 1.6, 0.6)), 1.3, 4.8);
        W.bundles.forEach((b2, i) => { const s2 = a - tc - i * 0.02; b2.visible = s2 > 0; if (s2 <= 0) return; const v = V((Wd.rnd(i) - 0.5) * 3, 3 + Wd.rnd(i * 3) * 2.5, -0.5 - Wd.rnd(i * 5) * 1.5); const p0 = rear.clone(); v.add(rearOut.clone().multiplyScalar(1.5));
          const p = p0.clone().addScaledVector(v, s2); p.y -= 4.9 * s2 * s2; if (p.y < 0.03) p.y = 0.03; b2.position.copy(p); b2.rotation.set(s2 * 8 + i, s2 * 5, s2 * 6); }); } }
    W.dust.tick(a, AW(Sh.APT.KX, KY + 1.4, 0.6), V(0, -0.15, 1.2));
  }
  // focus
  { let fd = Math.max(0.1, C.pos.distanceTo(C.look)); if (G.mesh.visible && (env === "street" || env === "home") && !(t >= B.macro && t < B.lean) && !(t >= B.cut1 && t < B.cut2)) fd = cam.position.distanceTo(G.base.clone().add(V(0, 1.2, 0)));
    fx.lens.focus = fd; fx.lens.cInf = (C.dof ?? 0) * 6; }
  Wd.setLit(1, t);
  return <>{post}</>;
};

export const Short: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const { mute } = getInputProps() as { mute?: boolean };
  const [h] = useState(() => delayRender("assets", { timeoutInMilliseconds: 240000 }));
  const [ok, setOk] = useState(READY);
  useEffect(() => { (async () => { if (!READY) await loadAssets(); await document.fonts.ready; setOk(true); continueRender(h); })(); }, [h]);
  return (
    <AbsoluteFill style={{ background: "#1a1a2a" }}>
      {ok && <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.02, far: 4500 }}>
        <Inner wide={wide} />
      </ThreeCanvas>}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 62%, rgba(40,24,10,0.22) 100%)" }} />
      {f / FPS > 40.86 && <AbsoluteFill style={{ background: "#000" }} />}
      {!mute && <Audio src={staticFile("voice.wav")} />}
    </AbsoluteFill>
  );
};
