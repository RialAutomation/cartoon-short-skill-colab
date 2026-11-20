// Kindness Chain - the MAIN STREET BLOCK (new kit set "main_street"): one small-town block along +x, built from the
// library (Quaternius Downtown City streets + buildings, Realistic Car Pack, Public Transport bus, Street Pack lamps,
// Stylized Nature trees / bushes / grass; all CC0) + rounded hand-made story pieces the library lacks: grocery front
// dressing (sign, fruit crates), coffee cart + striped umbrella, glass bus shelter, parking meters with an EXPIRED
// flag, corner park (grass, hedge, bench), the cherry-red hatchback, grandpa's pale-blue sedan with a FLAT front tyre.
// World frame: x along the street; near sidewalk z -6..-3 (top y 0), road z -3..3 (y -0.15), far sidewalk z 3..6.
// Parking lane centre z -1.9, driving lane z +1.4. Storefronts face +z at z ~ -6.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { rep, grassHD } from "../../common/paint";
import { makeBench, makeAwning, makeSign, makeHydrant } from "../../sets/street_corner/street_corner";
import { makeCar } from "../../sedan/sedan";
import { std, rbox, canvasTex } from "../suburb/suburb";

const R = Math.PI / 2;
export const PK = { DT: "quaternius_downtown_city/", SP: "quaternius_street_pack/", NA: "quaternius_stylized_nature/", RC: "quaternius_realistic_cars/", PT: "quaternius_public_transport/" };
const { DT, SP, NA, RC, PT } = PK;
/** story spots (world) */
export const X = { groc: 0, red: 1.6, meter: 3.45, cart: 9.2, shelter: 17.0, park: 26.5, gcar: 36.0 };
export const LANE = { park: -1.9, drive: 1.4 };

const lumpTree = (lib: Map<string, THREE.Group>, file: string) => lib.get(NA + file);

/** a parking meter: grey post + rounded head with a little window; the red EXPIRED flag flips down (green) */
export const makeMeter = () => {
  const g = new THREE.Group(), grey = std("#8d939a", { metalness: 0.55, roughness: 0.35 }), dark = std("#3a3e44", { metalness: 0.4, roughness: 0.4 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.0, 16), dark); post.position.y = 0.5; post.castShadow = true; g.add(post);
  const head = new THREE.Group(); head.position.y = 1.12; g.add(head);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.12, 6, 18), grey); body.scale.set(1, 1, 0.75); body.castShadow = true; head.add(body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 12, 0, Math.PI * 2, 0, R), grey); dome.position.y = 0.06; dome.scale.set(1, 0.7, 0.75); head.add(dome);
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshStandardMaterial({ color: "#eef3f2", roughness: 0.15, metalness: 0.1 }));
  win.position.set(0, 0.04, 0.085); head.add(win);
  const slot = rbox(head, 0.05, 0.012, 0.02, 0.005, std("#222"), 0.0, -0.08, 0.08); void slot;
  // the flag: a little paddle on a pivot inside the window; up = red EXPIRED, down = green (paid)
  const flagP = new THREE.Group(); flagP.position.set(0, -0.01, 0.092); head.add(flagP);
  const flagM = new THREE.MeshStandardMaterial({ color: "#d9302a", roughness: 0.4, emissive: "#000000" });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.075), flagM); flag.position.y = 0.04; flagP.add(flag);
  const setFlag = (up: number) => { flagP.rotation.z = (1 - up) * 1.45; flagM.color.set(up > 0.5 ? "#d9302a" : "#2fa046"); };
  setFlag(0);
  return { g, setFlag, slot: new THREE.Vector3(0, 1.04, 0.09) };
};

/** wooden fruit crate on a little stand, heaped with fruit balls */
const makeCrate = (col: string, n = 14) => {
  const g = new THREE.Group(), wood = std("#b98a55", { roughness: 0.8 });
  rbox(g, 0.62, 0.26, 0.42, 0.02, wood, 0, 0.13, 0);
  for (let i = 0; i < 3; i++) rbox(g, 0.64, 0.035, 0.44, 0.01, std("#a5784a"), 0, 0.04 + i * 0.09, 0.002);
  const fm = std(col, { roughness: 0.55 });
  for (let i = 0; i < n; i++) { const a = (i * 2.399) % (Math.PI * 2), rr = 0.05 + 0.15 * ((i * 0.37) % 1); const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), fm);
    f.position.set(Math.cos(a) * rr * 1.4, 0.27 + 0.04 * ((i * 0.53) % 1) + (i > 9 ? 0.05 : 0), Math.sin(a) * rr * 0.9); f.castShadow = true; g.add(f); }
  return g;
};

/** coffee cart: rounded cart body on two wheels, counter, espresso machine, cup stacks, chalk menu (no words), red-white umbrella */
export const makeCoffeeCart = () => {
  const g = new THREE.Group(), body = std("#2f6e57", { roughness: 0.45 }), trim = std("#e9dfc8", { roughness: 0.5 }), steel = std("#c8ccd0", { metalness: 0.7, roughness: 0.25 });
  rbox(g, 1.5, 0.8, 0.75, 0.12, body, 0, 0.62, 0);
  rbox(g, 1.62, 0.06, 0.85, 0.03, std("#c9a274", { roughness: 0.6 }), 0, 1.04, 0);    // wood counter top
  rbox(g, 1.52, 0.08, 0.77, 0.04, trim, 0, 0.27, 0);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 12, 28), std("#222", { roughness: 0.8 })); w.position.set(s * 0.55, 0.22, 0.39); g.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 20).rotateX(R), steel); hub.position.copy(w.position); g.add(hub); }
  const sign = canvasTex(512, 256, (c) => { c.fillStyle = "#2f6e57"; c.fillRect(0, 0, 512, 256); c.font = "900 120px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f4ead2"; c.fillText("COFFEE", 256, 136); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.42), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.6 })); sp.position.set(0, 0.68, 0.383); g.add(sp);
  // espresso machine (back of the counter), cups, a chalk board on an easel next to the cart
  rbox(g, 0.42, 0.34, 0.3, 0.05, steel, -0.35, 1.25, -0.18); rbox(g, 0.36, 0.06, 0.26, 0.02, std("#3a3a3e"), -0.35, 1.45, -0.18);
  for (let i = 0; i < 2; i++) { const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 10), steel); sp2.position.set(-0.43 + i * 0.16, 1.1, -0.04); g.add(sp2); }
  const cupM = std("#f6f3ec", { roughness: 0.5 }), sleeve = std("#b5864f");
  for (let k = 0; k < 2; k++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.28, 16), cupM); st.position.set(0.3 + k * 0.13, 1.21, -0.15); g.add(st); }
  const cup = new THREE.Group(); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.11, 16), cupM); cup.add(c1); const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.041, 0.045, 16), sleeve); cup.add(s1);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 16), std("#3a2a20")); lid.position.y = 0.06; cup.add(lid); cup.position.set(0.55, 1.13, 0.2); g.add(cup);
  // umbrella: pole + red and white striped canopy
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 10), steel); pole.position.set(0.0, 1.85, -0.05); g.add(pole);
  const ut = canvasTex(1024, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f0e8" : "#d63a34"; c.fillRect((i * 1024) / 8, 0, 1024 / 8 + 1, 64); } });
  const can = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.45, 8, 1, true), new THREE.MeshStandardMaterial({ map: ut, side: THREE.DoubleSide, roughness: 0.75 })); can.position.set(0, 2.75, -0.05); can.castShadow = true; g.add(can);
  const easel = new THREE.Group(); easel.position.set(1.15, 0, 0.35); easel.rotation.y = -0.3; g.add(easel);
  const chalk = canvasTex(256, 384, (c) => { c.fillStyle = "#2b2f2e"; c.fillRect(0, 0, 256, 384); c.strokeStyle = "#e9e4d8"; c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(40, 80 + i * 60); c.lineTo(150 + (i * 37) % 60, 80 + i * 60); c.stroke(); c.beginPath(); c.arc(205, 80 + i * 60, 10, 0, 7); c.stroke(); }
    c.strokeStyle = "#b98a55"; c.lineWidth = 18; c.strokeRect(0, 0, 256, 384); });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.62), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.9 })); board.position.set(0, 0.55, 0.0); board.rotation.x = -0.12; easel.add(board);
  for (const s of [-1, 1]) rbox(easel, 0.03, 0.9, 0.03, 0.01, std("#9a6a3e"), s * 0.2, 0.45, -0.03);
  rbox(easel, 0.03, 0.85, 0.03, 0.01, std("#9a6a3e"), 0, 0.43, -0.22).rotation.x = 0.35;
  return { g, cup };
};

/** glass bus shelter: dark-green frame, clear back + side glass with a white top band, curved roof, a bench inside */
export const makeShelter = (env?: THREE.Texture | null) => {
  const g = new THREE.Group(), frame = std("#2e4a3c", { roughness: 0.4, metalness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: "#d6e6ee", roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.22, depthWrite: false, envMap: env, envMapIntensity: 0.6, side: THREE.DoubleSide });
  const W = 3.6, D = 1.5, H = 2.4;
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2 - 0.15], [W / 2, D / 2 - 0.15], [0, -D / 2]]) rbox(g, 0.07, H, 0.07, 0.025, frame, x, H / 2, z);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.45), glass); back.position.set(0, (H - 0.45) / 2 + 0.18, -D / 2); back.renderOrder = 2; g.add(back);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.25, H - 0.45), glass); sd.rotation.y = R; sd.position.set(s * W / 2, (H - 0.45) / 2 + 0.18, -0.07); sd.renderOrder = 2; g.add(sd);
    rbox(g, 0.05, 0.06, D - 0.2, 0.02, frame, s * W / 2, 0.16, -0.07); }
  rbox(g, W, 0.06, 0.05, 0.02, frame, 0, 0.16, -D / 2);
  rbox(g, W, 0.12, 0.05, 0.02, std("#f2efe6", { roughness: 0.6 }), 0, H - 0.2, -D / 2 + 0.01);   // white band
  const roof = rbox(g, W + 0.3, 0.1, D + 0.25, 0.05, frame, 0, H + 0.02, 0); roof.rotation.x = 0.05;
  const bench = makeBench(); bench.scale.set(1.25, 1.0, 1.0); bench.position.set(0, 0, -D / 2 + 0.45); g.add(bench);
  return { g, seatY: 0.47, seatZ: -D / 2 + 0.55 };
};

/** a flat-tyre-able wheel for grandpa's car: the kit sedan's wheel is replaced at the front sidewalk-side corner */
const makeWheel = () => {
  const g = new THREE.Group(), tyreM = std("#1c1c1e", { roughness: 0.85 }), rim = std("#c8ccd2", { metalness: 0.7, roughness: 0.3 });
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.095, 14, 36), tyreM); tyre.castShadow = true; g.add(tyre);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 32).rotateX(R), tyreM));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.17, 32).rotateX(R), rim));
  for (let i = 0; i < 5; i++) { const sp = rbox(g, 0.05, 0.3, 0.03, 0.012, std("#8a8e94", { metalness: 0.6, roughness: 0.35 }), 0, 0, 0.09); sp.rotation.z = (i / 5) * Math.PI * 2; }
  return g;
};

export type Street = Awaited<ReturnType<typeof loadStreet>>;
export const loadStreet = async (url: (f: string) => string, env?: THREE.Texture) => {
  const ld = new GLTFLoader(), tl = new THREE.TextureLoader();
  const files = [DT + "Street_2Lane.gltf", DT + "Building_Medium_2_001.gltf", DT + "Building_Small_1.gltf", DT + "Building_Large_2.gltf", DT + "Prop_Planter_Single.gltf", DT + "Prop_Bollard.gltf",
    SP + "Streetlight_Single.glb", RC + "NormalCar1.glb", RC + "NormalCar2.glb", RC + "SUV.glb", RC + "Taxi.glb", PT + "Bus.glb",
    NA + "CommonTree_1.gltf", NA + "CommonTree_2.gltf", NA + "CommonTree_3.gltf", NA + "CommonTree_5.gltf", NA + "Bush_Common.gltf", NA + "Bush_Common_Flowers.gltf", NA + "Grass_Common_Short.gltf", NA + "Grass_Common_Tall.gltf"];
  const lib = new Map<string, THREE.Group>();
  const [green] = await Promise.all([tl.loadAsync(url(NA + "Leaves_NormalTree_C.png")), ...files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene)))]) as [THREE.Texture];
  green.flipY = false; green.colorSpace = THREE.SRGBColorSpace;
  const root = new THREE.Group();
  const fix = (file: string, o: THREE.Object3D, tint?: (s: THREE.MeshStandardMaterial) => void) => o.traverse((m) => {
    const mm = m as THREE.Mesh; if (!mm.isMesh) return; mm.castShadow = mm.receiveShadow = true;
    const mats = (Array.isArray(mm.material) ? mm.material : [mm.material]).map((mt) => {
      let s = mt as THREE.MeshStandardMaterial;
      if (file.startsWith(DT)) { s = s.clone(); s.vertexColors = false; }
      if (file.includes("Bush_Common") && /Twisted/.test(s.name)) { s = s.clone(); s.map = green; }
      if (/Building_(Medium|Small)/.test(file) && /^MI_Trim(_Green)?$/.test(s.name)) { s.color.setRGB(2.15, 2.0, 2.05); }
      if (s.map) { s.map.anisotropy = 8; s.map.generateMipmaps = true; s.map.minFilter = THREE.LinearMipmapLinearFilter; }
      if (/FakeInterior/.test(s.name ?? "")) { if (s === mt) s = s.clone(); s.color.setRGB(1.9, 1.75, 1.5); }
      if (/Glass/.test(s.name ?? "")) { if (s === mt) s = s.clone(); s.color.set("#c8dce8"); s.roughness = 0.05; s.metalness = 0.6; s.userData.glass = true; }
      if (tint) { if (s === mt) s = s.clone(); tint(s); }
      if (env && "envMap" in s) { s.envMap = env; s.envMapIntensity = 0.5; }
      s.needsUpdate = true; return s; });
    mm.material = Array.isArray(mm.material) ? mats : mats[0]; });
  const put = (file: string, x: number, y: number, z: number, ry = 0, s = 1, tint?: (s: THREE.MeshStandardMaterial) => void) => {
    const src = lib.get(file); if (!src) return new THREE.Group(); const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); fix(file, o, tint); root.add(o); return o; };
  // ---- the street: 2-lane pieces (6 m long, sidewalks both sides), far ground beyond
  for (let x = -42; x <= 66; x += 6) put(DT + "Street_2Lane.gltf", x, 0, 0);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), std("#8f8c84", { roughness: 1 })); gnd.rotation.x = -R; gnd.position.y = -0.18; gnd.receiveShadow = true; root.add(gnd);
  // ---- near side (storefronts face +z): grocery (Medium) | small brick | [park] | small | large
  const groc = put(DT + "Building_Medium_2_001.gltf", X.groc, 0, -6.6, 0, 1, (s) => { if (/FakeInterior/.test(s.name)) { s.color.multiplyScalar(1.5); } });
  void groc;
  put(DT + "Building_Small_1.gltf", 14.2, 0, -8.3, 0, 1);
  put(DT + "Building_Small_1.gltf", 45.2, 0, -8.3, 0, 1);
  put(DT + "Building_Medium_2_001.gltf", -15.2, 0, -6.6, 0, 1);
  put(DT + "Building_Large_2.gltf", 60.5, 0, -6.4, 0, 0.8);
  // far side (face -z), seen in reverse / final shots
  for (const o of [put(DT + "Building_Small_1.gltf", 2, 0, 8.3, Math.PI, 1), put(DT + "Building_Medium_2_001.gltf", 18, 0, 6.6, Math.PI, 1),
    put(DT + "Building_Small_1.gltf", 33, 0, 8.3, Math.PI, 1), put(DT + "Building_Medium_2_001.gltf", -13, 0, 6.6, Math.PI, 1), put(DT + "Building_Small_1.gltf", 48, 0, 8.3, Math.PI, 1)])
    o.traverse((m) => { (m as THREE.Mesh).castShadow = false; });   // the far side never shades the street (the low sun comes from that side)
  // ---- grocery dressing: green-cream awning, GROCERY sign, fruit crates under the awning
  const aw = makeAwning(13.6); aw.position.set(X.groc, 3.0, -6.05); root.add(aw);
  const sign = makeSign("GROCERY", 3.4, 0.7); sign.position.set(X.groc + 2.0, 4.35, -5.9); root.add(sign);
  for (const [dx, col] of [[-5.2, "#f28c1e"], [-4.45, "#d8352a"], [-3.7, "#9cc23a"], [-2.95, "#f2c230"], [-2.2, "#f28c1e"]] as const) { const c = makeCrate(col); c.position.set(X.groc + dx, 0, -5.55); c.rotation.y = 0.04 * dx; root.add(c); }
  // ---- sidewalk: street lamps, trees in pits, bollards, hydrant, planters
  for (const x of [-9, 11.6, 33.8, 40.5, 54]) put(SP + "Streetlight_Single.glb", x, 0, -3.45, Math.PI, 4.5);
  for (const x of [-9, 21.5, 40.5]) put(SP + "Streetlight_Single.glb", x + 6, 0, 3.45, 0, 4.5);
  for (const [f, x, s] of [["CommonTree_1.gltf", -5.5, 0.95], ["CommonTree_5.gltf", -14.0, 1.0], ["CommonTree_2.gltf", 49.5, 1.0], ["CommonTree_1.gltf", 8, 0.9]] as const) { put(NA + f, x, 0, x === 8 ? 4.0 : -3.7, x, s); }
  const hyd = makeHydrant(); hyd.position.set(-3.3, 0, -3.5); root.add(hyd);
  for (const x of [11.2, 42.5]) { put(DT + "Prop_Planter_Single.gltf", x, 0, -5.5, 0, 0.6); put(NA + "Bush_Common_Flowers.gltf", x, 0.28, -5.5, x, 0.4); }
  // ---- parking meters along the curb (ours at X.meter, red flag up until grandpa pays)
  const meters = [-6.3, X.meter, 7.6, 30.4, 33.2].map((x) => { const m = makeMeter(); m.g.position.set(x, 0, -3.35); root.add(m.g); return m; });
  const meter = meters[1]; meters.forEach((m, i) => m.setFlag(i === 1 ? 1 : 0));
  // ---- coffee cart (against the small building's front), bus shelter, corner park
  const cart = makeCoffeeCart(); cart.g.position.set(X.cart, 0, -5.2); root.add(cart.g);
  const sh = makeShelter(env); sh.g.position.set(X.shelter, 0, -4.7); root.add(sh.g);
  const park = new THREE.Group(); park.position.set(X.park, 0, 0); root.add(park);
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), new THREE.MeshStandardMaterial({ map: rep(grassHD(), 3.5, 4), roughness: 0.95 })); pg.rotation.x = -R; pg.position.set(0, 0.012, -14.0); pg.receiveShadow = true; park.add(pg);
  const curb = rbox(park, 14, 0.1, 0.12, 0.03, std("#bdb8ae"), 0, 0.04, -6.05); void curb;
  const hedgeM = std("#4f7a3a", { roughness: 0.9 });
  for (const [x0, x1] of [[-6.8, -1.3], [1.3, 6.8]]) { const h = rbox(park, x1 - x0, 0.55, 0.5, 0.22, hedgeM, (x0 + x1) / 2, 0.29, -6.45); h.castShadow = true;
    for (let i = 0; i < Math.round((x1 - x0) / 0.5); i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), std(i % 2 ? "#5a8642" : "#4a7336", { roughness: 0.9 })); b.position.set(x0 + 0.25 + i * 0.5, 0.55, -6.45 + (i % 3 - 1) * 0.12); b.scale.set(1.3, 0.7, 1.2); b.castShadow = true; park.add(b); } }
  const pbench = makeBench(); pbench.position.set(0, 0, -8.6); park.add(pbench);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), std("#c9b48e", { roughness: 0.95 })); path.rotation.x = -R; path.position.set(0, 0.02, -7.4); path.receiveShadow = true; park.add(path);
  for (const [f, x, z, s] of [["CommonTree_3.gltf", -3.8, -11.5, 1.1], ["CommonTree_1.gltf", 4.2, -13, 1.05], ["CommonTree_5.gltf", -1, -18, 1.0]] as const) { const o = put(NA + f, X.park + x, 0, z, x, s); void o; }
  for (const [x, z] of [[-5, -9], [5.3, -8.6], [-2.6, -10.2], [3.0, -10.5]]) put(NA + "Bush_Common_Flowers.gltf", X.park + x, 0, z, x, 0.5);
  let seed = 9; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const x = -6.5 + rr() * 13, z = -7.2 - rr() * 12; if (Math.abs(x) < 1.6 && z > -10) continue; put(NA + (rr() > 0.5 ? "Grass_Common_Short.gltf" : "Grass_Common_Tall.gltf"), X.park + x, 0, z, rr() * 6, 0.3 + rr() * 0.15); }
  // ---- parked cars (parking lane, facing +x). THE RED HATCHBACK (the only red car) at the grocery meter.
  const carY = -0.15;
  const red = put(RC + "NormalCar2.glb", X.red, carY, LANE.park, R, 1, (s) => paintCar(s, "#c8142a"));
  for (const [f, x, col] of [[RC + "NormalCar1.glb", -9.6, "#e7e3d8"], [RC + "SUV.glb", -15.0, "#5f7f9a"], [RC + "NormalCar1.glb", -21.0, "#e3d3a8"], [RC + "NormalCar2.glb", 52.0, "#9aa4ae"], [RC + "SUV.glb", 44.0, "#3f5a46"]] as const) {
    put(f, x, carY, LANE.park, R, 1, (s) => paintCar(s, col)); }
  // grandpa's pale-blue rounded sedan (kit sedan) with the FLAT front tyre on the sidewalk side
  const gcar = makeCar(env as THREE.Texture, { kind: "sedan", paint: "#a8cbe6" }); gcar.g.position.set(X.gcar, carY, LANE.park); root.add(gcar.g);
  let fw: THREE.Object3D | null = null; gcar.g.children.forEach((c) => { if (Math.abs(c.position.x - 1.32) < 0.01 && Math.abs(c.position.z + 0.8) < 0.01 && Math.abs(c.position.y - 0.34) < 0.01) fw = c; });
  if (fw) (fw as THREE.Object3D).visible = false;
  const wheel = makeWheel(); wheel.position.set(1.32, 0.34, -0.8); gcar.g.add(wheel);
  const spare = makeWheel(); spare.visible = false; root.add(spare);
  /** k 0 = flat (squashed, sagging), 1 = the spare on (round); off = the flat lying on the curb */
  const setTyre = (k: number) => { const flat = k < 0.5; wheel.scale.set(1, flat ? 0.82 : 1, 1); wheel.position.y = flat ? 0.3 : 0.34; gcar.g.rotation.z = 0; gcar.g.position.y = carY - (flat ? 0.04 : 0);
    gcar.g.rotation.x = flat ? -0.012 : 0; };
  setTyre(0);
  // the bus (Public Transport pack), parked out of sight until its shots
  const bus = makeBus(); bus.position.set(-80, carY, LANE.park); root.add(bus);
  return { root, lib, meter, meters, cart, sh, park, red, gcar, setTyre, spare, wheel, bus, glass: [] as THREE.MeshStandardMaterial[] };
};

/** rounded city bus (hand-made: the library bus lost its colours): cream + teal body, dark window band, front door,
 *  round wheels with hubs, head / tail lights. Front = -x end (it drives toward -x). Length 9 m, origin at the centre. */
export const makeBus = () => {
  const g = new THREE.Group(), L = 9, Wd = 2.5, H = 2.9, y0 = 0.35;
  const cream = new THREE.MeshPhysicalMaterial({ color: "#f1ead8", roughness: 0.35, clearcoat: 0.8 }), teal = new THREE.MeshPhysicalMaterial({ color: "#2f8f8a", roughness: 0.35, clearcoat: 0.8 });
  const glass = new THREE.MeshStandardMaterial({ color: "#2c3a44", roughness: 0.08, metalness: 0.3 });
  rbox(g, L, H - 0.15, Wd, 0.4, cream, 0, y0 + (H - 0.15) / 2, 0);
  rbox(g, L + 0.02, 0.55, Wd + 0.02, 0.2, teal, 0, y0 + 0.45, 0);                       // teal skirt
  rbox(g, L - 0.6, 0.12, Wd + 0.03, 0.05, teal, 0.1, y0 + 2.45, 0);                      // teal roof stripe
  rbox(g, L - 1.0, 0.95, Wd + 0.04, 0.12, glass, 0.35, y0 + 1.7, 0);                      // side window band
  for (let i = 0; i < 7; i++) rbox(g, 0.08, 0.95, Wd + 0.06, 0.02, cream, -3.4 + i * 1.2, y0 + 1.7, 0);   // window posts
  rbox(g, 0.1, 1.5, Wd - 0.5, 0.08, glass, -L / 2 + 0.02, y0 + 1.75, 0);                  // windscreen
  rbox(g, 1.0, 2.0, 0.06, 0.06, glass, -L / 2 + 1.2, y0 + 1.25, -Wd / 2 - 0.01);          // front door (sidewalk side)
  rbox(g, 0.04, 2.0, 0.08, 0.02, cream, -L / 2 + 1.2, y0 + 1.25, -Wd / 2 - 0.02);
  const lightM = new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#fff0c8", emissiveIntensity: 0.5 }), redM = new THREE.MeshStandardMaterial({ color: "#d02a24", emissive: "#a01810", emissiveIntensity: 0.4 });
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), lightM); hl.position.set(-L / 2 - 0.02, y0 + 0.75, s * 0.85); hl.scale.x = 0.4; g.add(hl);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10), redM); tl.position.set(L / 2 + 0.02, y0 + 0.8, s * 0.9); tl.scale.x = 0.4; g.add(tl); }
  const tyreM = std("#1c1c1e", { roughness: 0.85 }), hub = std("#c8ccd2", { metalness: 0.7, roughness: 0.3 });
  for (const x of [-L / 2 + 1.7, L / 2 - 2.0]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, 0.5, s * (Wd / 2 - 0.12));
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 14, 32), tyreM); t.castShadow = true; w.add(t); w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 28).rotateX(Math.PI / 2), tyreM));
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 24).rotateX(Math.PI / 2), hub); w.add(h); g.add(w); }
  return g;
};
/** recolour a library car's body paint (the brightest opaque material) */
export const paintCar = (s: THREE.MeshStandardMaterial, col: string) => {
  if (!s || !s.color || s.transparent || s.userData.painted) return;
  const { r, g, b } = s.color, grey = Math.abs(r - g) < 0.02 && Math.abs(g - b) < 0.02;
  // the Realistic Car Pack body paint: the blue / light-blue / white material (not lights, trim, tyres, glass)
  if ((b - r > 0.1 && b > 0.4) || (grey && r > 0.4 && r < 0.6)) { s.userData.painted = true; s.color.set(col); s.roughness = 0.3; s.metalness = 0.2; }
};
export { lumpTree };
