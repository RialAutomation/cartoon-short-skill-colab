// Style-lab round 2 set: a sunlit desert rail yard with a wooden break-room porch (Style target 4 look).
// Strong warm late-afternoon sun with crisp long shadows, blue-to-lavender sky, painted canyon strata, 3D ballast
// and rocks (instanced, mixed colours, each casts a shadow), shiny steel rails, wood with bold grain, a vending
// machine on the porch, hammer-strike sparks (deterministic per frame, so parallel rendering is exact).
import * as THREE from "three";
import { NOINK } from "./ink";
import * as P from "./labpaint";
import { rep, rng } from "./paint";
import type { LabLight } from "./labchar";

const cache = new Map<string, THREE.Material>();
const lam = (key: string, p: THREE.MeshLambertMaterialParameters) => {
  let m = cache.get(key); if (!m) { m = new THREE.MeshLambertMaterial(p); cache.set(key, m); } return m;
};
const phong = (key: string, p: THREE.MeshPhongMaterialParameters) => {
  let m = cache.get(key); if (!m) { m = new THREE.MeshPhongMaterial(p); cache.set(key, m); } return m;
};
const C = (hex: string) => lam("c" + hex, { color: hex });
const T = (key: string, t: THREE.Texture) => lam("t" + key, { map: t });
const box = (root: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y + h / 2, z); me.rotation.y = ry;
  me.castShadow = me.receiveShadow = true; root.add(me); return me;
};
const cyl = (root: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 20) => {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg), m); me.position.set(x, y + h / 2, z);
  me.castShadow = me.receiveShadow = true; root.add(me); return me;
};
/** a wood texture with its own repeat and rotation */
const woodT = (key: string, h: number, s: number, l: number, rx: number, ry: number, rot = 0) => {
  const t = rep(P.woodHD(key, h, s, l, 6), rx, ry); t.rotation = rot; return T(key + rx + "_" + ry + rot, t);
};

export const TRACK_Z = 3.5;
export const DECK_Y = 0.45;
export const VEND = new THREE.Vector3(-0.05, DECK_Y, -2.45);
export const ACTOR = new THREE.Vector3(-1.05, DECK_Y, -1.95);
export const SUN_DIR = new THREE.Vector3(0.62, 0.5, 0.6).normalize();     // towards the sun (~30 deg up, front-right)
export const STRIKES = [5, 29, 82, 104, 126];                             // hammer impact frames
export const IMPACT = new THREE.Vector3(-0.57, DECK_Y + 1.28, -2.02);   // where the hammer meets the machine's left side

export type Day = { root: THREE.Group; lights: LabLight[]; sun: THREE.DirectionalLight; update: (f: number) => void };

export const buildDay = (): Day => {
  const root = new THREE.Group();
  const r = rng(42);

  // ---- sky dome: saturated cobalt at the top -> periwinkle -> lavender-purple horizon, warm glow around the sun ----
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN_DIR } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vD;
      vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        float e = clamp(vD.y, 0.0, 1.0);
        vec3 top = lin(vec3(0.16,0.30,0.80)), mid = lin(vec3(0.38,0.52,0.93)), hor = lin(vec3(0.78,0.68,0.93)), low = lin(vec3(0.95,0.72,0.70));
        vec3 c = mix(low, hor, smoothstep(-0.02, 0.04, e));
        c = mix(c, mid, smoothstep(0.04, 0.25, e));
        c = mix(c, top, smoothstep(0.25, 0.75, e));
        float s = max(dot(normalize(vD), uSun), 0.0);
        c += lin(vec3(1.0,0.78,0.5)) * (pow(s, 12.0) * 0.5 + pow(s, 600.0) * 6.0);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat); sky.layers.set(NOINK); root.add(sky);
  // painted cloud streaks
  for (let i = 0; i < 9; i++) {
    const m = new THREE.MeshBasicMaterial({ map: P.cloudStreak(i + 1), transparent: true, depthWrite: false, fog: false });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(220, 55), m);
    const a = -1.2 + i * 0.75 + r() * 0.3, d = 600, el = 0.12 + r() * 0.22;
    c.position.set(Math.cos(a) * d * Math.cos(el), Math.sin(el) * d, Math.sin(a) * d * Math.cos(el) * -1);
    c.lookAt(0, c.position.y * 0.6, 0); c.layers.set(NOINK); root.add(c);
  }

  // ---- ground: sand ----
  const sandT = rep(P.sandHD(), 60, 60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), T("sand", sandT)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);

  // ---- canyon walls and far mesas: tall stepped strata blocks; distance turns them lavender through the fog ----
  const strata = (sx: number, sy: number) => T("strata" + sx.toFixed(2) + "_" + sy.toFixed(2), rep(P.strataHD(), Math.max(0.4, sx * 0.35), Math.max(0.4, sy * 0.35)));
  const wall = (cx: number, cz: number, len: number, ry: number, hMin: number, hMax: number, depth: number) => {
    const n = Math.ceil(len / 7);
    for (let i = 0; i < n; i++) {
      const w = 6 + r() * 4, h = hMin + r() * (hMax - hMin), d = depth * (0.7 + r() * 0.6), off = (i - n / 2) * 7;
      const x = cx + Math.cos(ry) * off, z = cz - Math.sin(ry) * off;
      const b = box(root, w, h, d, strata(w / 8, h / 8), x + (r() - 0.5) * 2, 0, z + (r() - 0.5) * 3, ry + (r() - 0.5) * 0.25);
      b.castShadow = false;
      // a stepped ledge on top
      if (r() < 0.7) box(root, w * 0.6, h * 0.25, d * 0.7, strata(w / 12, 0.5), b.position.x + (r() - 0.5) * 2, h, b.position.z, b.rotation.y).castShadow = false;
    }
  };
  wall(0, -34, 140, 0, 14, 26, 10);        // behind the porch
  wall(10, 46, 160, 0, 16, 30, 12);        // across the track
  wall(-150, -60, 120, 0.5, 30, 55, 30);   // far mesas (fogged)
  for (const [z0, z1] of [[-90, -6], [14, 100]]) wall(-125 - r() * 6, (z0 + z1) / 2, z1 - z0, Math.PI / 2, 9, 16, 16);   // canyon ahead, the track runs through the gap
  wall(-260, 4, 60, Math.PI / 2, 26, 40, 30);                                                          // far butte seen through the pass
  wall(160, 60, 140, -0.4, 30, 60, 30);

  // ---- track: ballast bed, ties with grain, shiny rails, 3D ballast stones ----
  const bed = box(root, 120, 0.2, 3.2, C("#8a6a5a"), 0, 0.02, TRACK_Z); bed.castShadow = false;
  const tieM = woodT("tie", 24, 35, 30, 1, 0.25);
  for (let x = -60; x <= 60; x += 0.62) box(root, 0.24, 0.14, 2.5, tieM, x + (r() - 0.5) * 0.04, 0.24, TRACK_Z, (r() - 0.5) * 0.03);
  const railM = phong("rail", { color: "#8a8296", specular: "#ffffff", shininess: 70 });
  for (const dz of [-0.72, 0.72]) {
    box(root, 120, 0.05, 0.14, railM, 0, 0.38, TRACK_Z + dz);    // foot
    box(root, 120, 0.11, 0.035, railM, 0, 0.42, TRACK_Z + dz);   // web
    box(root, 120, 0.05, 0.075, railM, 0, 0.53, TRACK_Z + dz);   // head
  }
  // ballast: instanced faceted stones in mixed warm/cool colours, densest on the bed, sparse on the sand
  const stoneCols = ["#c8a47e", "#8a7898", "#d8603a", "#ecd2a8", "#6a5a86", "#b0402a", "#e0905a", "#9480c8", "#5a6e9a"].map((c) => new THREE.Color(c));
  const place = (n: number, gen: () => [number, number, number, number]) => {
    const geo = new THREE.DodecahedronGeometry(1, 0);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ flatShading: true }), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      const [x, y, z, s] = gen();
      e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s * (0.8 + r() * 0.5), s * (0.55 + r() * 0.3), s * (0.8 + r() * 0.5)));
      mesh.setMatrixAt(i, m); mesh.setColorAt(i, stoneCols[Math.floor(r() * stoneCols.length)].clone().multiplyScalar(0.85 + r() * 0.3));
    }
    mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); return mesh;
  };
  // the camera's first hold is around x 6..10: pack stones there, thinner elsewhere
  place(9000, () => { const x = 0 + r() * 16, z = TRACK_Z + (r() - 0.5) * 3.4, edge = Math.abs(z - TRACK_Z) / 1.7; return [x, 0.27 - edge * edge * 0.2 + r() * 0.04, z, 0.06 + r() * 0.05]; });
  place(5000, () => { const x = -45 + r() * 45, z = TRACK_Z + (r() - 0.5) * 3.4, edge = Math.abs(z - TRACK_Z) / 1.7; return [x, 0.25 - edge * edge * 0.18, z, 0.05 + r() * 0.04]; });
  // bigger scattered rocks on the sand
  place(260, () => { const a = r() * 6.28, d = 6 + r() * 30; return [Math.cos(a) * d + 4, 0.02, Math.sin(a) * d * 0.7 + 4, 0.1 + r() * 0.35]; });

  // ---- telegraph poles with insulators and sagging wires along the far side of the track ----
  const poleM = woodT("pole", 22, 40, 28, 0.2, 2, Math.PI / 2);
  const poles: THREE.Vector3[] = [];
  for (let x = -48; x <= 60; x += 13) {
    cyl(root, 0.12, 0.1, 6.5, poleM, x, 0, TRACK_Z + 3.4, 10);
    box(root, 1.6, 0.12, 0.12, poleM, x, 6.0, TRACK_Z + 3.4);
    for (const dx of [-0.65, -0.25, 0.25, 0.65]) cyl(root, 0.04, 0.035, 0.12, C("#4fa0b8"), x + dx, 6.12, TRACK_Z + 3.4, 8);
    poles.push(new THREE.Vector3(x, 6.22, TRACK_Z + 3.4));
  }
  const wireM = C("#1a1418");
  for (let i = 0; i + 1 < poles.length; i++) for (const dx of [-0.65, 0.65]) {
    const a = poles[i].clone().add(new THREE.Vector3(dx, 0, 0)), b = poles[i + 1].clone().add(new THREE.Vector3(dx, 0, 0));
    const pts = Array.from({ length: 13 }, (_, k) => { const t = k / 12; return a.clone().lerp(b, t).add(new THREE.Vector3(0, -0.7 * 4 * t * (1 - t), 0)); });
    const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4), wireM); root.add(w);
  }
  // cacti and desert shrubs (blue-green)
  const cactM = C("#3f7f8a"), shrubM = C("#5a8a6a");
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.28, d = 8 + r() * 26, x = Math.cos(a) * d + 2, z = Math.sin(a) * d * 0.8 + 6;
    if (Math.abs(z - TRACK_Z) < 2.4 || (x > -4 && x < 3.5 && z < 2)) continue;
    if (r() < 0.4) { const h = 1 + r() * 1.6; cyl(root, 0.16, 0.14, h, cactM, x, 0, z, 10); cyl(root, 0.09, 0.08, h * 0.4, cactM, x + 0.28, h * 0.45, z, 8); }
    else { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + r() * 0.3, 0), shrubM); s.position.set(x, 0.2, z); s.scale.y = 0.6; s.castShadow = true; root.add(s); }
  }

  // ---- the break-room porch: raised plank deck, plank walls, roof on beams, posts ----
  const deckM = woodT("deck", 26, 46, 46, 2.4, 5.2);
  box(root, 6.2, 0.1, 4.6, deckM, -0.35, DECK_Y - 0.1, -0.85);
  box(root, 6.2, DECK_Y - 0.1, 4.4, C("#4a2a1c"), -0.35, 0, -0.9);               // skirt
  for (let i = 0; i < 2; i++) box(root, 1.0, 0.16, 0.3, woodT("step", 26, 55, 40, 1, 0.4), 1.6, i * 0.16, 1.6 - i * 0.3);
  const wallM = woodT("wall", 184, 58, 40, 2.4, 3.3);
  box(root, 6.2, 3.0, 0.14, wallM, -0.35, DECK_Y, -3.15);                       // back wall
  box(root, 0.14, 3.0, 4.4, woodT("wallL", 184, 58, 38, 1.8, 3.3), -3.45, DECK_Y, -0.95);
  const beamM = woodT("beam", 22, 50, 30, 2, 0.3);
  for (const x of [-3.3, 2.6]) cyl(root, 0.1, 0.1, 2.9, beamM, x, DECK_Y, 1.2, 12);
  box(root, 6.4, 0.18, 0.18, beamM, -0.35, DECK_Y + 2.9, 1.2);
  // open pergola roof: rafters + spaced slats, so the sun throws bright stripes across the deck and the character
  for (let x = -3.2; x <= 2.6; x += 0.9) box(root, 0.1, 0.16, 4.6, beamM, x, DECK_Y + 2.92, -0.9);
  for (let z = -3.0; z <= 1.2; z += 0.36) box(root, 6.4, 0.06, 0.13, beamM, -0.35, DECK_Y + 3.1, z);
  // window in the back wall (warm interior glow) + a door
  box(root, 1.3, 1.0, 0.06, lam("winGlow", { color: "#ffcf8a", emissive: new THREE.Color(1.1, 0.75, 0.38) }), 1.2, DECK_Y + 1.15, -3.06);
  for (const [w, h, x, y] of [[1.45, 0.1, 1.2, 2.15], [1.45, 0.1, 1.2, 1.1], [0.1, 1.05, 0.5, 1.1], [0.1, 1.05, 1.9, 1.1], [0.06, 1.0, 1.2, 1.15]] as number[][])
    box(root, w, h, 0.12, C("#e8dcc0"), x, DECK_Y + y, -3.02);
  box(root, 0.95, 2.1, 0.08, woodT("door", 6, 55, 34, 0.9, 1.2), -2.1, DECK_Y, -3.05);
  cyl(root, 0.04, 0.04, 0.04, phong("knob", { color: "#e8c050", specular: "#fff2c0", shininess: 80 }), -1.78, DECK_Y + 1.0, -2.98, 12);

  // vending machine: glossy red body, glowing snack window
  const V = VEND;
  box(root, 1.05, 1.95, 0.8, phong("vendBody", { color: "#c8283a", specular: "#ffffff", shininess: 55 }), V.x, V.y, V.z);
  const vf = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.88), new THREE.MeshPhongMaterial({ map: P.vendFront(), emissiveMap: P.vendFront(), emissive: new THREE.Color(0.55, 0.55, 0.55), specular: "#333333", shininess: 90 }));
  vf.position.set(V.x, V.y + 0.98, V.z + 0.41); vf.receiveShadow = true; root.add(vf);
  // porch props: bench, crates, water barrel, bucket, broom, lantern, sign, clock, cooler
  box(root, 1.5, 0.08, 0.4, woodT("bench", 30, 60, 44, 1, 0.3), 1.35, DECK_Y + 0.45, -2.75);
  for (const x of [0.75, 1.95]) box(root, 0.08, 0.45, 0.36, C("#3a2214"), x, DECK_Y, -2.75);
  const crateM = woodT("crate", 30, 55, 46, 1, 1);
  box(root, 0.6, 0.5, 0.5, crateM, -2.75, DECK_Y, -2.6, 0.2); box(root, 0.5, 0.42, 0.45, crateM, -2.7, DECK_Y + 0.5, -2.55, -0.15);
  box(root, 0.55, 0.45, 0.5, crateM, -2.85, DECK_Y, -1.85, 0.5);
  cyl(root, 0.32, 0.3, 0.85, woodT("barrel", 24, 55, 36, 2, 1, Math.PI / 2), 2.2, DECK_Y, -2.4, 18);
  for (const y of [0.15, 0.7]) cyl(root, 0.335, 0.335, 0.05, phong("hoop", { color: "#5a5a66", specular: "#ffffff", shininess: 40 }), 2.2, DECK_Y + y, -2.4, 18);
  cyl(root, 0.15, 0.18, 0.3, phong("bucket", { color: "#7aa8c8", specular: "#ffffff", shininess: 60 }), 2.0, DECK_Y, -1.5, 16);
  const broom = cyl(root, 0.02, 0.02, 1.4, C("#c89a5a"), -3.25, DECK_Y, -1.2, 8); broom.rotation.z = 0.18;
  box(root, 0.5, 0.36, 0.34, phong("cooler", { color: "#2f7ad0", specular: "#ffffff", shininess: 50 }), -3.0, DECK_Y, -1.2);
  box(root, 0.52, 0.06, 0.36, C("#f4f0e6"), -3.0, DECK_Y + 0.36, -1.2);
  // lantern on the post (warm glass)
  box(root, 0.16, 0.24, 0.16, C("#2a1a12"), 2.6, DECK_Y + 2.1, 1.05);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, 1.4) })); glass.position.set(2.6, DECK_Y + 2.2, 1.05); glass.layers.set(NOINK); root.add(glass);
  // a clock and a sign board (no text) on the back wall
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 32), [C("#1a1a1a"), T("clockF", P.clockTex()), C("#1a1a1a")]);
  clock.rotation.set(Math.PI / 2, Math.PI, 0); clock.position.set(-1.0, DECK_Y + 2.45, -3.04); clock.castShadow = true; root.add(clock);
  box(root, 1.0, 0.55, 0.05, [C("#2a1608"), C("#2a1608"), C("#2a1608"), C("#2a1608"), T("post1d", P.poster(3, "#f0b040", "#e04a3a", "#2a5a8a")), C("#2a1608")], 2.1, DECK_Y + 1.85, -3.05);
  box(root, 0.6, 0.45, 0.04, [C("#2a1608"), C("#2a1608"), C("#2a1608"), C("#2a1608"), T("corkd", P.corkBoard()), C("#2a1608")], -2.5, DECK_Y + 1.45, -3.05);

  // ---- lights: warm sun (the only shadow caster, crisp), blue sky fill, warm ground bounce ----
  const sun = new THREE.DirectionalLight("#ffc98a", 5.2);
  sun.position.copy(SUN_DIR).multiplyScalar(40).add(new THREE.Vector3(1, 0, 0)); sun.target.position.set(1, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 1.5;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 120 });
  sun.shadow.camera.layers.enable(NOINK);
  root.add(sun, sun.target);
  root.add(new THREE.HemisphereLight("#4a62f0", "#d0703a", 1.9));

  // ---- sparks: each strike throws ~46 hot streaks with gravity; positions are a pure function of the frame ----
  const NS = 46, segs = STRIKES.length * NS;
  const sp = new Float32Array(segs * 6), sc = new Float32Array(segs * 6);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  const sparks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sparks.layers.set(NOINK); sparks.frustumCulled = false; sparks.renderOrder = 9; root.add(sparks);
  const dots = new THREE.Points(sg, new THREE.PointsMaterial({ vertexColors: true, size: 0.035, map: P.softDot(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  dots.layers.set(NOINK); dots.frustumCulled = false; dots.renderOrder = 9; root.add(dots);
  const flash = new THREE.PointLight("#ffb050", 0, 0, 2); flash.position.copy(IMPACT).add(new THREE.Vector3(-0.15, 0, 0.2)); root.add(flash);
  const rs = rng(7), seeds = Array.from({ length: segs }, () => [rs(), rs(), rs(), rs(), rs()]);
  const g = new THREE.Vector3(0, -9.8, 0);

  const update = (f: number) => {
    let fl = 0;
    for (let s = 0; s < STRIKES.length; s++) {
      const age0 = (f - STRIKES[s]) / 30;
      fl = Math.max(fl, age0 >= 0 && age0 < 0.15 ? 1 - age0 / 0.15 : 0);
      for (let k = 0; k < NS; k++) {
        const i = s * NS + k, [a, b, c, d, e] = seeds[i];
        const life = 0.18 + 0.35 * a, age = age0 - 0.02 * e;
        const o = i * 6;
        if (age < 0 || age > life) { sp.fill(0, o, o + 6); sc.fill(0, o, o + 6); continue; }
        // spray out of the machine's side toward the camera side / up, cone around (+x, +y, +z)
        const th = (b - 0.5) * 2.6, ph = 0.15 + c * 1.1, sp0 = 2.2 + 3.2 * d;
        const v = new THREE.Vector3(-0.35 + 0.5 * Math.cos(th), 0.25 + Math.sin(ph) * 0.9, 0.45 * Math.sin(th) - 0.25).normalize().multiplyScalar(sp0);
        const p = (t: number) => IMPACT.clone().addScaledVector(v, t).addScaledVector(g, 0.5 * t * t);
        const p1 = p(age), p0 = p(Math.max(0, age - 0.035));
        if (p1.y < DECK_Y + 0.01) { p1.y = DECK_Y + 0.01; p0.y = Math.max(p0.y, DECK_Y + 0.01); }
        sp.set([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z], o);
        const heat = 1 - age / life, k2 = 6 * heat * heat + 0.4;
        sc.set([k2 * 1.0, k2 * 0.62, k2 * 0.25, k2 * 1.0, k2 * 0.8, k2 * 0.45], o);
      }
    }
    sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true;
    flash.intensity = 6 * fl;
  };

  const far = SUN_DIR.clone().multiplyScalar(5000);
  const lights: LabLight[] = [
    { pos: far, col: new THREE.Color(1.55, 1.2, 0.85), range: 1e5 },
    { pos: new THREE.Vector3(-30, 60, 20), col: new THREE.Color(0.32, 0.38, 0.75), range: 1e5 },
    { pos: new THREE.Vector3(5, -30, 30), col: new THREE.Color(0.35, 0.2, 0.12), range: 1e5 },
  ];
  return { root, lights, sun, update };
};
