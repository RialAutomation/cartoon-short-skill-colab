// The Bank Job - the STREET outside the bank (last shot): real-photo asphalt road with lane lines, paving-stone
// sidewalk + granite curb, the stone bank front (columns, tall windows, bronze doors), real-looking trees, a real sky
// with soft cumulus, and HER pastel-blue older sedan (kit sedan) rolling away with her arm out of the driver window,
// the exact same watch on her wrist. Car local frame: front = +x, driver side = -z.
import * as THREE from "three";
import { makeCar } from "../../sedan/sedan";
import { ctex, rng } from "../../common/paint";
import * as B from "./bank";
import { Limb, ballHand } from "./draw";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** the car's position: rolling away along +x (gentle acceleration from a slow roll) */
export const carPos = (t: number) => { const u = Math.max(0, t - 35.04); return V(-3 + 1.6 * u + 0.18 * u * u, 0, -1.6); };
/** her seat (feet on the car floor) and the wrist on the driver-door sill (car local) */
export const CAR_S = 1.3;
/** car-local points -> world (car scaled to the cast: the big cartoon heads fit the windows) */
export const carW = (t: number, local: THREE.Vector3) => carPos(t).add(local.clone().multiplyScalar(CAR_S));
export const seatLocal = V(0.1, 0.8, -0.62);
export const elbowLocal = V(0.3, 1.075, -0.64);   // resting ON the door top (inner edge; door top = 1.06, outer side z = -0.79)
export const wristLocal = V(0.42, 1.075, -0.84);  // forearm lying across the top of the door, wrist at the outer edge

/** a real-looking sky: deep blue zenith to a warm pale horizon, soft fbm cumulus with lit tops and grey bellies */
const skyTex = () => ctex("bj_sky", 1024, 512, (g, r) => {
  const W = 1024, H = 512, img = g.createImageData(W, H), d = img.data;
  const N = 64, grid = Array.from({ length: N * N }, () => r());
  const vn = (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = (k: number) => k * k * (3 - 2 * k);
    const at = (i: number, j: number) => grid[((j % N) + N) % N * N + ((i % N) + N) % N]; const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), e = at(xi + 1, yi + 1);
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + e) * s(xf) * s(yf); };
  const fbm = (x: number, y: number) => { let v = 0, a = 0.5, f = 1; for (let o = 0; o < 5; o++) { v += a * vn(x * f, y * f); f *= 2.03; a *= 0.5; } return v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = y / H; let R = 72 + 130 * h * h, G = 128 + 100 * h * h, Bb = 205 + 40 * h;
    if (h > 0.7) { const k = (h - 0.7) / 0.3; R += 50 * k; G += 25 * k; Bb -= 10 * k; }
    const band = Math.exp(-Math.pow((h - 0.55) / 0.22, 2)), n = fbm(x / 110, y / 70) * band, cov = Math.max(0, (n - 0.36) * 3.2);
    if (cov > 0) { const top = fbm(x / 110, (y - 6) / 70) * band, lit = Math.max(0, Math.min(1, (n - top) * 8 + 0.6)); const cr = 255 * lit + 168 * (1 - lit), cg = 250 * lit + 170 * (1 - lit), cb = 242 * lit + 182 * (1 - lit); const k = Math.min(1, cov); R = R * (1 - k) + cr * k; G = G * (1 - k) + cg * k; Bb = Bb * (1 - k) + cb * k; }
    const i = (y * W + x) * 4; d[i] = Math.min(255, R); d[i + 1] = Math.min(255, G); d[i + 2] = Math.min(255, Bb); d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
/** a leafy cluster card (alpha): many small leaves in greens, lit on top */
const leafTex = (seed: number) => ctex("bj_leaf" + seed, 256, 256, (g, r) => {
  for (let i = 0; i < 520; i++) { const a = r() * Math.PI * 2, rr = Math.pow(r(), 0.6) * 110, x = 128 + Math.cos(a) * rr, y = 128 + Math.sin(a) * rr * 0.85; const lit = 1 - (y / 256) * 0.7;
    g.fillStyle = `rgb(${Math.round(50 + 50 * lit + r() * 20)},${Math.round(85 + 70 * lit + r() * 25)},${Math.round(35 + 25 * lit)})`; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 9 + r() * 6, 4 + r() * 2.5, 0, 0, 7); g.fill(); g.restore(); }
});
export const makeTree = (seed: number, h = 7) => {
  const g = new THREE.Group(), r = rng(seed);
  const bark = B.pbr("Wood095", 1, 3, "#6a5444", { roughness: 0.95, nrm: 1.5 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, h * 0.55, 14), bark); trunk.position.y = h * 0.275; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 4; i++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, h * 0.3, 8), bark); const a = i * 1.7 + r(); br.position.set(Math.cos(a) * 0.35, h * 0.55, Math.sin(a) * 0.35); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(br); }
  const mats = [0, 1, 2].map((k) => new THREE.MeshStandardMaterial({ map: leafTex(seed * 3 + k), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }));
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, rr = Math.pow(r(), 0.5) * h * 0.28, y = h * 0.58 + r() * h * 0.38;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mats[i % 3]); p.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); p.rotation.set(r() * 3, r() * 3, r() * 3); p.castShadow = true; g.add(p); }
  return g;
};

export type Street = { g: THREE.Group; car: ReturnType<typeof makeCar>; carG: THREE.Group; arm: { up: Limb; fore: Limb; hand: THREE.Mesh; watch: B.Watch; watchG: THREE.Group }; wheels: THREE.Object3D[] };
export const makeStreet = (env: THREE.Texture): Street => {
  const g = new THREE.Group();
  // sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, toneMapped: false }));
  (sky.material as THREE.MeshBasicMaterial).map!.wrapS = THREE.RepeatWrapping; sky.rotation.y = 1.2; g.add(sky);
  { const m = (sky.material as THREE.MeshBasicMaterial).map!; m.repeat.set(2, 1); m.flipY = true; m.needsUpdate = true; }
  // road + lane lines, curb, sidewalk, the far side
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 12), B.pbr("Asphalt033", 65, 3, "#c8c4be", { roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(30, 0, -1.5); road.receiveShadow = true; g.add(road);
  const paint = new THREE.MeshStandardMaterial({ color: "#efe6c8", roughness: 0.8 });
  for (let x = -100; x < 160; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.14), paint); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.006, -4.2); g.add(l); }
  const curbM = B.pbr("Concrete034", 30, 1, "#d4cdc2", { roughness: 0.8 });
  for (const [z, s] of [[4.5, 1], [-7.5, -1]] as [number, number][]) { B.tbox(g, 260, 0.16, 0.3, curbM, 30, 0.08, z + s * 0.15, 1.2); }
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(260, 5), B.pbr("PavingStones151", 87, 1.7, "#efe2cc", { roughness: 0.85 })); walk.rotation.x = -Math.PI / 2; walk.position.set(30, 0.16, 7.1); walk.receiveShadow = true; g.add(walk);
  const walk2 = walk.clone(); walk2.position.z = -10.1; g.add(walk2);
  // the BANK FRONT (stone, columns, tall windows, bronze doors) on the +z side
  const stone = B.pbr("Tiles141", 1, 1, "#efdcbc", { roughness: 0.7, nrm: 0.8 }), col = B.pbr("Marble012", 1, 3, "#f6ecdc", { roughness: 0.35, clearcoat: 0.4 });
  B.tbox(g, 40, 14, 1.2, stone, 0, 7, 10.2, 2.4);
  const bronze = new THREE.MeshPhysicalMaterial({ color: "#5a4632", metalness: 0.8, roughness: 0.35 });
  const dark = new THREE.MeshPhysicalMaterial({ color: "#2a3640", roughness: 0.1, metalness: 0.2, envMap: env, envMapIntensity: 1.1 });
  for (let x = -18; x <= 18; x += 4) { if (Math.abs(x) < 3) continue; B.rbox(g, 2.0, 5.2, 0.12, 0.02, dark, x, 4.6, 9.55); B.rbox(g, 2.2, 0.16, 0.3, 0.02, bronze, x, 2.0, 9.5); B.rbox(g, 0.1, 5.2, 0.2, 0.02, bronze, x, 4.6, 9.5); B.rbox(g, 2.4, 0.3, 0.4, 0.04, stone, x, 7.35, 9.5); }
  for (let x = -16; x <= 16; x += 4) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 8.2, 40), col); c.position.set(x, 4.6, 8.9); c.castShadow = true; g.add(c); B.tbox(g, 1.2, 0.5, 1.2, stone, x, 0.41, 8.9, 1.2); B.tbox(g, 1.3, 0.5, 1.3, stone, x, 8.95, 8.9, 1.2); }
  B.tbox(g, 40, 1.0, 2.2, stone, 0, 9.7, 9.0, 2.4); B.tbox(g, 40, 0.3, 2.6, stone, 0, 10.3, 9.1, 2.4);
  for (let i = 0; i < 3; i++) B.tbox(g, 8, 0.16, 0.5, stone, 0, 0.24 + i * 0.16, 8.6 - i * 0.4 + 1.0, 1.2);
  B.rbox(g, 2.6, 3.6, 0.15, 0.03, bronze, 0, 2.3, 9.55);
  // trees along both sidewalks
  for (let i = 0; i < 9; i++) { const t = makeTree(i + 3, 6.5 + (i % 3)); t.position.set(-22 + i * 9, 0.16, 5.6); t.rotation.y = i; g.add(t); }
  for (let i = 0; i < 9; i++) { const t = makeTree(i + 20, 6 + (i % 2)); t.position.set(-18 + i * 9, 0.16, -9.0); g.add(t); }
  // street lamps
  for (let i = 0; i < 6; i++) { const x = -16 + i * 9 + 4.5; B.cyl(g, 0.06, 0.09, 4.2, bronze, x, 2.26, 5.2, 12); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshStandardMaterial({ color: "#fff6e0", emissive: "#ffe0a0", emissiveIntensity: 0.3 })); gl.position.set(x, 4.5, 5.2); g.add(gl); }
  // light: warm afternoon sun + sky fill
  g.add(new THREE.HemisphereLight("#dcebff", "#a89478", 1.2));
  const sun = new THREE.DirectionalLight("#ffe6c4", 2.8); sun.position.set(-30, 40, -25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 120; g.add(sun); g.add(sun.target); sun.name = "sun";
  // HER CAR: an older pastel-blue sedan
  const car = makeCar(env, { kind: "sedan", paint: "#9cc6e2" }); const carG = new THREE.Group(); carG.add(car.g); carG.scale.setScalar(CAR_S); g.add(carG);
  // TOP DOWN (convertible): roof, pillars, side glass and window seals off, so her big head and arm are never cut by a frame
  car.g.updateMatrixWorld(true);
  const clip = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.06 * CAR_S)];   // world y = 1.06 (car local) * scale: everything above is cut off
  car.g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const bb = new THREE.Box3().setFromObject(m); if (bb.min.y > 1.0 && bb.min.x > -0.6 && bb.max.x < 0.9 && bb.max.y < 1.45 && Math.abs(bb.getCenter(new THREE.Vector3()).z) < 0.7) return;   // keep seats / wheel
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt) => { mt.clippingPlanes = clip; mt.clipShadows = true; }); });
  { const chromeM = new THREE.MeshStandardMaterial({ color: "#dfe3e6", metalness: 1, roughness: 0.2, envMap: env }), wsM = new THREE.MeshPhysicalMaterial({ color: "#cfe0e8", transparent: true, opacity: 0.25, roughness: 0.05, envMap: env, depthWrite: false });
    const ws = new THREE.Group(); ws.position.set(0.95, 1.0, 0); ws.rotation.z = 0.5; car.g.add(ws);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.45), wsM); pane.rotation.y = Math.PI / 2; pane.rotation.x = 0; pane.position.y = 0.21; pane.rotateX(Math.PI / 2); pane.rotation.set(0, Math.PI / 2, Math.PI / 2); ws.add(pane);
    const fr = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.016, 8, 4), chromeM); void fr;
    for (const z of [-0.72, 0.72]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10), chromeM); post.position.set(0, 0.21, z); ws.add(post); }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.46, 10), chromeM); top.rotation.x = Math.PI / 2; top.position.set(0, 0.43, 0); ws.add(top);
    // folded soft top behind the rear seat
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 1.2, 6, 16), new THREE.MeshStandardMaterial({ color: "#e8e0cc", roughness: 0.9 })); boot.rotation.x = Math.PI / 2; boot.position.set(-1.35, 1.02, 0); boot.castShadow = true; car.g.add(boot); }
  // the four wheel groups (kit sedan: at y 0.34, z +-0.8): rotated every frame so the car ROLLS (spokes + tread turning)
  const wheels: THREE.Object3D[] = car.g.children.filter((o) => o.type === "Group" && Math.abs(o.position.y - 0.34) < 0.01 && Math.abs(Math.abs(o.position.z) - 0.8) < 0.01);
  // tyre tread: little grooves round each tyre so the turning reads
  wheels.forEach((w) => { for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, gr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.17), new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.9 })); gr.position.set(Math.cos(a) * 0.335, Math.sin(a) * 0.335, 0); gr.rotation.z = a; w.add(gr); } });
  // remove the painted door-handle ovals from the side texture (a flat cream oval sat under her arm)
  car.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial; const img = m && !Array.isArray(m) && m.map ? (m.map.image as HTMLCanvasElement) : null;
    if (!img || img.width !== 1024 || img.height !== 256 || img.dataset?.noHandles) return; const g2 = img.getContext("2d")!; const X = (x: number) => ((x + 2.2) / 4.4) * 1024, Y = (y: number) => 256 - (y / 1.1) * 256;
    for (const x of [0.62, -0.46]) { const d = g2.getImageData(X(x) - 40, Y(0.84) - 22, 1, 30); for (let k = 0; k < 30; k++) { const r = d.data[k * 4], gg = d.data[k * 4 + 1], b = d.data[k * 4 + 2]; g2.fillStyle = `rgb(${r},${gg},${b})`; g2.fillRect(X(x) - 34, Y(0.84) - 22 + k, 68, 1); } }
    img.dataset.noHandles = "1"; m.map.needsUpdate = true; });
  car.g.updateMatrixWorld(true);
  car.g.traverse((o) => { const m = o as THREE.Mesh; const mat = m.material as THREE.MeshPhysicalMaterial; if (!m.isMesh || !mat || Array.isArray(mat) || !mat.transparent || mat.opacity > 0.6) return;
    const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()); if (c.z < -0.3 && c.x > -0.6 && c.x < 1.0 && b.max.z - b.min.z < 0.5) m.visible = false; });
  // the far side of the street: a row of real-looking shop / office fronts (brick + stone), so no empty horizon
  for (let i = 0; i < 9; i++) { const x = -40 + i * 11, h = 9 + (i % 3) * 4, mat = i % 2 ? B.pbr("Bricks105", 3, h / 3, "#d8b8a0", { roughness: 0.85 }) : B.pbr("Tiles141", 3, h / 3, "#e6d6bc", { roughness: 0.7 });
    B.tbox(g, 10.6, h, 3, mat, x, h / 2, -14, 2.4); for (let w = 0; w < 4; w++) for (let fl = 0; fl < Math.floor(h / 3.2); fl++) B.rbox(g, 1.4, 1.8, 0.1, 0.02, new THREE.MeshPhysicalMaterial({ color: "#2e3a46", roughness: 0.1, envMapIntensity: 1.2 }), x - 3.6 + w * 2.4, 2.4 + fl * 3.2, -12.45);
    B.rbox(g, 10.8, 0.5, 0.5, 0.05, new THREE.MeshStandardMaterial({ color: "#efe6d4", roughness: 0.7 }), x, h, -12.6); }
  // her arm out of the window: lavender cardigan sleeve pushed up to the elbow, peach forearm, ball hand, THE WATCH
  const cardigan = new THREE.MeshPhysicalMaterial({ color: "#cdb6d6", roughness: 0.9, sheen: 0.7, sheenColor: new THREE.Color("#ffffff") });
  const skin = new THREE.MeshStandardMaterial({ color: "#fbc8a3", roughness: 0.75 });
  const stick = new THREE.MeshStandardMaterial({ color: "#121114", roughness: 0.5 }); void skin;
  const up = new Limb(carG, 0.012, stick, 0.002), fore = new Limb(carG, 0.012, stick, 0.002), hand = ballHand(carG, 0.034);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.011, 10, 24), cardigan); cuff.name = "cuff"; carG.add(cuff);
  const cabin = new THREE.PointLight("#ffe8cc", 3.5, 3, 1.2); cabin.position.set(0.6, 1.35, -1.5); carG.add(cabin);
  const watch = B.makeWatch(0.016, 0.02); const watchG = new THREE.Group(); watchG.add(watch.g); watchG.scale.setScalar(1.0); carG.add(watchG);
  return { g, car, carG, arm: { up, fore, hand, watch, watchG }, wheels };
};

/** per frame: car position, her arm on the sill (gentle bob), the watch glowing */
export const updateStreet = (S: Street, t: number, camPos?: THREE.Vector3, cam?: THREE.Camera) => {
  const c = carPos(t); S.carG.position.copy(c);
  const bob = 0;   // the arm rests on the door: no bob (it would sink into / float off the door top)
  const shoulder = V(0.3, 1.0, -0.9), elbow = elbowLocal.clone().add(V(0, bob, 0)), wrist = wristLocal.clone().add(V(0, bob, 0)), hand = wrist.clone().add(V(0.035, -0.05, -0.035));   // hand draped over the outer edge of the door
  void shoulder; S.arm.up.set(wrist.clone().add(V(0.02, 0, -0.005)), hand); S.arm.up.g.visible = true;   // the wrist bends down over the edge into the hand
  { const cf = S.carG.getObjectByName("cuff")!; const ax = wrist.clone().sub(elbow).normalize(); cf.position.copy(elbow).addScaledVector(ax, 0.03); cf.quaternion.setFromUnitVectors(V(0, 0, 1), ax); } S.arm.fore.set(elbow, wrist.clone().add(V(0.02, 0, -0.005))); S.arm.hand.position.copy(hand);
  // the watch on top of the wrist, its face turned up-and-out toward the camera side, band around the forearm
  const axis = wrist.clone().sub(elbow).normalize();
  let zf = V(-0.55, 0.65, -0.55).normalize();
  if (camPos) { const lc = camPos.clone().sub(c).divideScalar(CAR_S).sub(wrist).normalize(); zf = lc.clone().addScaledVector(axis, -lc.dot(axis)).normalize(); }
  // 12 o'clock = straight up on screen (world up projected onto the watch face), so the number always reads upright
  let yf = V(0, 1, 0);
  if (cam) { cam.updateMatrixWorld(); const e = cam.matrixWorld.elements; yf = V(e[4], e[5], e[6]); zf = V(e[8], e[9], e[10]).normalize(); }   // square to the lens, 12 o'clock = screen up
  yf.addScaledVector(zf, -yf.dot(zf)).normalize(); const xf = yf.clone().cross(zf).normalize();
  const m = new THREE.Matrix4().makeBasis(xf, yf, zf); S.arm.watchG.quaternion.setFromRotationMatrix(m); S.arm.watchG.position.copy(wrist).addScaledVector(zf, 0.018);
  // a little rotation so the band (local y) wraps across the forearm: band must be perpendicular to the arm -> local x = arm axis
  S.arm.watch.set(98, 0.98, false, 1);
  const glow = 0.55 + 0.45 * cl((t - 38.5) / 0.8); (S.arm.watch.glow.material as THREE.SpriteMaterial).opacity = glow; S.arm.watch.glow.scale.setScalar(0.12 + 0.12 * cl((t - 38.5) / 0.8));
  S.wheels.forEach((w) => (w.rotation.z = -((c.x + 3) / CAR_S) / 0.34));   // roll without slipping: angle = distance / radius (car-local units)
};
