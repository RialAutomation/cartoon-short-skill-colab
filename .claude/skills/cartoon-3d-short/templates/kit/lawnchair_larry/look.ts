// The APPROVED outdoor daylight look (copied from videos/Padlock_Hole: sky shader, painted cloud streaks, warm sun with a
// soft shadow that follows the shot, sky-blue hemisphere fill, the cards' three soft lights, the day grade + post).
import * as THREE from "three";
import { NOINK } from "./ink";
import * as P from "./labpaint";
import { rng } from "./paint";
import type { LabLight } from "./labchar";
import type { GradeParams } from "./grade";

export const SUN_V = (() => { const v = new THREE.Vector3(0.5, 0.78, 0.62); return v.normalize(); })();
export const GRADE_DAY: GradeParams = { ky: [0, 0.1, 0.28, 0.57, 0.83, 0.94, 1], sat: [1.04, 1.06, 1.0], tintS: [0.01, -0.004], tintM: [0, 0], tintH: [-0.006, 0.004], vig: [0.12, 0.5] };
export const FOG_DAY = () => new THREE.Fog("#d6e2ee", 40, 400);

/** Padlock Hole sky: clean daylight blue, paler at the horizon, a soft warm sun glow; below the horizon a hazy pale blue */
export const skyDome = (r = 900) => {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN_V } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vD;
      vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        float e = clamp(vD.y, 0.0, 1.0);
        vec3 top = lin(vec3(0.36,0.6,0.88)), mid = lin(vec3(0.58,0.76,0.94)), hor = lin(vec3(0.86,0.91,0.96));
        vec3 c = mix(hor, mid, smoothstep(0.02, 0.22, e));
        c = mix(c, top, smoothstep(0.22, 0.7, e));
        c = mix(c, lin(vec3(0.82,0.87,0.92)), smoothstep(0.0, -0.25, vD.y));
        float s = max(dot(normalize(vD), uSun), 0.0);
        c += lin(vec3(1.0,0.95,0.85)) * (pow(s, 10.0) * 0.2 + pow(s, 80.0) * 0.25);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), m); sky.layers.set(NOINK); sky.frustumCulled = false; return sky;
};
/** painted cloud streaks on the horizon (Padlock Hole) */
export const cloudStreaks = (root: THREE.Object3D, d = 620, n = 9, seed = 23) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const m = new THREE.MeshBasicMaterial({ map: P.cloudStreak(i + 3), transparent: true, depthWrite: false, fog: false, color: "#ffffff" });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.39, d * 0.1), m);
    const a = -Math.PI / 2 + (i - 4) * 0.62 + r() * 0.2, el = 0.08 + r() * 0.2;
    c.position.set(Math.cos(a) * d * Math.cos(el), Math.sin(el) * d, Math.sin(a) * d * Math.cos(el));
    c.lookAt(0, c.position.y * 0.6, 0); c.layers.set(NOINK); root.add(c);
  }
};
/** the warm sun (shadow frustum follows the focus, texel-snapped), the sky fill, and the cards' three soft lights */
export const dayLights = (root: THREE.Object3D, span = 5) => {
  const sun = new THREE.DirectionalLight("#fff4e2", 3.1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 80 + span * 4 });
  sun.shadow.camera.layers.enable(NOINK);
  root.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight("#d4e2f2", "#9a8a6a", 1.5); root.add(hemi);
  const cards: LabLight[] = [
    { pos: SUN_V.clone().multiplyScalar(5000), col: new THREE.Color(0.95, 0.9, 0.8), range: 1e5 },
    { pos: new THREE.Vector3(-30, 60, 40), col: new THREE.Color(0.3, 0.33, 0.38), range: 1e5 },
    { pos: new THREE.Vector3(5, -30, 30), col: new THREE.Color(0.2, 0.18, 0.14), range: 1e5 },
  ];
  const texel = (2 * span) / 2048;
  const follow = (focus: THREE.Vector3) => {
    const L = SUN_V.clone(), up = new THREE.Vector3(0, 1, 0);
    const ax = new THREE.Vector3().crossVectors(up, L).normalize(), ay = new THREE.Vector3().crossVectors(L, ax).normalize();
    const a = Math.round(focus.dot(ax) / texel) * texel, b = Math.round(focus.dot(ay) / texel) * texel, c = focus.dot(L);
    const tgt = ax.multiplyScalar(a).add(ay.multiplyScalar(b)).add(L.clone().multiplyScalar(c));
    sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(L, 40 + span * 2);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    // the cards' light positions are relative to the focus (far away along the same directions)
    cards[0].pos.copy(focus).addScaledVector(SUN_V, 5000); cards[1].pos.copy(focus).add(new THREE.Vector3(-30, 60, 40).multiplyScalar(80));
    cards[2].pos.copy(focus).add(new THREE.Vector3(5, -30, 30).multiplyScalar(80));
  };
  return { sun, hemi, cards, follow };
};
/** card material settings used outdoors in Padlock Hole */
export const cardOutdoor = (mat: THREE.ShaderMaterial) => {
  mat.uniforms.uAmb.value.set(0.34, 0.35, 0.38); mat.uniforms.uWrap.value = 0.45; mat.uniforms.uSpec.value = 0.04; mat.uniforms.uRim.value.set(0.08, 0.07, 0.05);
};
