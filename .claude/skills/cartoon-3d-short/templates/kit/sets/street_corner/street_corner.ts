// SET #1: STREET CORNER (library test A, look approved by the user 2026-11-10). Built ONLY from library/ (Quaternius,
// CC0) + a few simple rounded pieces the library lacks (bench, fire hydrant, awning, cafe sign, shop room shell).
// One call loads everything: `const sc = await loadStreetCorner(url, env)`; add `sc.root` to the scene.
// World frame: intersection centred on (0, 0, 0), y up, sidewalk tops at y 0, road surface at y -0.15.
// The corner block is the north-west (-x, -z) quadrant; its cafe faces +z onto the -x street.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** library folder names (url(file) must map "quaternius_downtown_city/X.gltf" etc. to a served path) */
export const PACKS = {
  DT: "quaternius_downtown_city/",      // library/buildings/quaternius_downtown_city (real size)
  SP: "quaternius_street_pack/",        // library/roads/quaternius_street_pack (miniature: x4.5)
  NA: "quaternius_stylized_nature/",    // library/vegetation/quaternius_stylized_nature
  RC: "quaternius_realistic_cars/",     // library/vehicles/quaternius_realistic_cars (real size)
  HI: "quaternius_house_interior/",     // library/interior_furniture/quaternius_house_interior (x0.45-0.55)
  SV: "quaternius_survival/",           // library/household_objects/quaternius_survival (x0.15)
};
const { DT, SP, NA, RC, HI, SV } = PACKS;
const R = Math.PI / 2, S_STREET = 4.5;
export type Piece = { file: string; pos: [number, number, number]; rotY?: number; scale?: number };

/** every library piece of the set (file, position, turn, scale) */
export const PIECES: Piece[] = [
  // streets: the 18 m intersection (12 m road, 3 m sidewalks, crosswalks) + 6 m four-lane pieces on every arm
  { file: DT + "Street_4WayIntersection.gltf", pos: [0, 0, 0] },
  ...[-12, -18, -24, -30, -36, 12, 18, 24].map((x): Piece => ({ file: DT + "Street_4Lane.gltf", pos: [x, 0, 0] })),
  ...[-12, -18, -24, -30, -36, 12, 18, 24].map((z): Piece => ({ file: DT + "Street_4Lane.gltf", pos: [0, 0, z], rotY: R })),
  // buildings: the cafe building on the corner, a smaller one next to it, the large one up the side street
  { file: DT + "Building_Medium_2_001.gltf", pos: [-16.2, 0, -9.05] },
  { file: DT + "Building_Small_1.gltf", pos: [-29.6, 0, -9.05] },
  { file: DT + "Building_Large_2.gltf", pos: [-9.05, 0, -33.5], rotY: R },
  // street furniture
  { file: DT + "Prop_Bollard.gltf", pos: [-6.6, 0, -8.1] }, { file: DT + "Prop_Bollard.gltf", pos: [-8.1, 0, -6.6] }, { file: DT + "Prop_Bollard.gltf", pos: [-6.5, 0, -6.5] },
  { file: SP + "Streetlight_Single.glb", pos: [-11.0, 0, -6.4], scale: S_STREET },
  { file: SP + "Streetlight_Single.glb", pos: [-6.4, 0, -23.0], scale: S_STREET },
  { file: SP + "TrafficLight.glb", pos: [-6.5, 0, -7.4], scale: S_STREET, rotY: R / 2 },
  { file: SP + "Sign_Stop.glb", pos: [-7.4, 0, -11.5], scale: S_STREET, rotY: -R },
  { file: SV + "Trashcan.glb", pos: [-17.4, 0, -6.7], scale: 0.15 },
  // planters with bushes, upright trees with grass at the base
  ...[[-24.8, -7.7], [-29.8, -7.7], [-7.7, -14.6], [-7.7, -21.0]].flatMap(([x, z]): Piece[] => [
    { file: DT + "Prop_Planter_Single.gltf", pos: [x, 0, z], scale: 0.7 }, { file: NA + "Bush_Common_Flowers.gltf", pos: [x, 0.3, z], scale: 0.45 }]),
  { file: NA + "CommonTree_1.gltf", pos: [-19.8, 0, -6.9], scale: 1.0 },
  { file: NA + "CommonTree_5.gltf", pos: [-27.3, 0, -6.9], scale: 1.05 },
  { file: NA + "CommonTree_2.gltf", pos: [-6.9, 0, -18.0], scale: 1.0 },
  { file: NA + "CommonTree_1.gltf", pos: [-6.9, 0, -27.0], scale: 0.95 },
  { file: NA + "Bush_Common.gltf", pos: [-21.6, 0, -8.5], scale: 0.5 },
  ...[[-19.3, -7.5], [-20.4, -7.3], [-27.0, -7.6], [-6.4, -17.4], [-7.4, -18.6], [-7.3, -26.5]].map(([x, z], i): Piece => ({ file: NA + (i % 2 ? "Grass_Common_Tall.gltf" : "Grass_Common_Short.gltf"), pos: [x, 0, z], scale: 0.35 })),
  // cars: the taxi in the near lane, parked cars at the curbs
  { file: RC + "Taxi.glb", pos: [-18.2, -0.15, -2.8], rotY: R },
  { file: RC + "NormalCar2.glb", pos: [-4.9, -0.15, -15.5], rotY: 0 },
  { file: RC + "NormalCar1.glb", pos: [-23.6, -0.15, -4.9], rotY: R },
  { file: RC + "Cop.glb", pos: [-12.6, -0.15, 4.9], rotY: -R },
  // the cafe interior behind the storefront glass (house-interior pack)
  { file: HI + "Shelf_Large.glb", pos: [-18.6, 0, -12.4], scale: 0.45 }, { file: HI + "Shelf_Large.glb", pos: [-14.0, 0, -12.4], scale: 0.45 },
  ...[[-20.4, -10.6], [-15.9, -10.4], [-11.6, -10.6]].flatMap(([x, z]): Piece[] => [
    { file: HI + "Table_RoundSmall.glb", pos: [x, 0, z], scale: 0.6 },
    { file: HI + "Chair_1.glb", pos: [x - 0.75, 0, z], scale: 0.52, rotY: R }, { file: HI + "Chair_1.glb", pos: [x + 0.75, 0, z], scale: 0.52, rotY: -R },
    { file: HI + "Houseplant_1.glb", pos: [x, 0.69, z], scale: 0.4 }]),
];
/** where the approved cast stands (sidewalk in front of the cafe), and the two approved camera views */
export const SPOTS = { castA: new THREE.Vector3(-15.82, 0, -7.6), castB: new THREE.Vector3(-14.4, 0, -7.15), castC: new THREE.Vector3(-13.15, 0, -7.45) };
export const VIEWS = {
  eye: { pos: new THREE.Vector3(-14.35, 1.2, -2.0), look: new THREE.Vector3(-14.35, 1.6, -8.0), fov: 64 },
  wide: { pos: new THREE.Vector3(-1.5, 11.5, 15.5), look: new THREE.Vector3(-17, 4.0, -10), fov: 60 },
};

// ------------------------------------------------------------------ simple rounded pieces the library lacks
const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** park bench: wooden slats on two dark cast-iron frames, all rounded */
export const makeBench = () => {
  const g = new THREE.Group(), wood = std("#9a6a3e", { roughness: 0.8 }), iron = std("#2d3034", { roughness: 0.5, metalness: 0.4 });
  for (const s of [-1, 1]) { rbox(g, 0.08, 0.45, 0.5, 0.03, iron, s * 0.75, 0.225, 0); rbox(g, 0.08, 0.5, 0.08, 0.03, iron, s * 0.75, 0.68, -0.22); rbox(g, 0.08, 0.06, 0.48, 0.025, iron, s * 0.75, 0.66, 0.0); }
  for (let i = 0; i < 3; i++) rbox(g, 1.7, 0.05, 0.13, 0.02, wood, 0, 0.47, 0.17 - i * 0.16);
  for (let i = 0; i < 2; i++) rbox(g, 1.7, 0.12, 0.04, 0.02, wood, 0, 0.66 + i * 0.17, -0.25);
  return g;
};
/** fire hydrant: red lathed body, domed cap, side nozzles, chain-less, rounded */
export const makeHydrant = () => {
  const g = new THREE.Group(), red = std("#c8362c", { roughness: 0.45 }), cap = std("#d8b040", { roughness: 0.4, metalness: 0.3 });
  const prof = [[0, 0], [0.17, 0], [0.17, 0.06], [0.13, 0.08], [0.12, 0.5], [0.15, 0.53], [0.15, 0.58], [0.11, 0.6], [0.09, 0.68], [0.04, 0.73], [0, 0.74]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), red); body.castShadow = true; g.add(body);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), cap); top.position.y = 0.76; g.add(top);
  for (const a of [0, Math.PI]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.12, 16).rotateZ(R), red); n.position.set(Math.cos(a) * 0.15, 0.38, Math.sin(a) * 0.15); g.add(n);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16).rotateZ(R), cap); c.position.set(Math.cos(a) * 0.22, 0.38, 0); g.add(c); }
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.12, 16).rotateX(R), red); f.position.set(0, 0.38, 0.14); g.add(f);
  return g;
};
/** striped canvas awning (a curved shell) with a scalloped valance */
export const makeAwning = (w: number, depth = 1.3, drop = 0.65, cols: [string, string] = ["#2f6e4f", "#f1e7d0"]) => {
  const tex = canvasTex(1024, 256, (g) => { const n = Math.round(w / 0.32); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % 2]; g.fillRect((i * 1024) / n, 0, 1024 / n + 1, 256); }
    const sh = g.createLinearGradient(0, 0, 0, 256); sh.addColorStop(0, "rgba(255,255,255,0.12)"); sh.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = sh; g.fillRect(0, 0, 1024, 256); });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, w, 32, 1, true, 0, R), m);   // quarter tube: from the wall out and down
  shell.rotation.z = R; shell.scale.set(drop, 1, depth); shell.position.set(0, 0, 0); shell.castShadow = true;
  const g = new THREE.Group(); g.add(shell);
  // valance: scalloped strip hanging from the front edge
  const vt = canvasTex(1024, 128, (c) => { const n = Math.round(w / 0.32); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % 2]; c.beginPath(); const x0 = (i * 1024) / n, x1 = ((i + 1) * 1024) / n; c.moveTo(x0, 0); c.lineTo(x1, 0); c.lineTo(x1, 70); c.quadraticCurveTo((x0 + x1) / 2, 128, x0, 70); c.fill(); } });
  const val = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.22), new THREE.MeshStandardMaterial({ map: vt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 }));
  val.position.set(0, -0.11, depth); g.add(val);
  return g;
};
/** shop sign: rounded dark-green board, gold edge, cream lettering */
export const makeSign = (text: string, w = 5.2, h = 0.8) => {
  const g = new THREE.Group();
  rbox(g, w + 0.14, h + 0.14, 0.12, 0.05, std("#c9a24a", { roughness: 0.35, metalness: 0.5 }), 0, 0, 0);
  const t = canvasTex(2048, Math.round((2048 * h) / w), (c) => { const H = c.canvas.height; c.fillStyle = "#24503c"; c.fillRect(0, 0, 2048, H);
    c.font = `900 ${Math.round(H * 0.62)}px Georgia, "Times New Roman", serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f4ead2"; c.fillText(text, 1024, H * 0.54); });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); face.position.z = 0.065; g.add(face);
  return g;
};

// ------------------------------------------------------------------ loading
export type StreetCorner = { root: THREE.Group; spots: typeof SPOTS; views: typeof VIEWS; shopLights: THREE.PointLight[] };
/** load the whole set. url(file) -> a URL the browser can fetch (e.g. Remotion staticFile with public/ symlinks to the
 *  library folders). env = an environment map for reflections. */
export const loadStreetCorner = async (url: (file: string) => string, env?: THREE.Texture): Promise<StreetCorner> => {
  const ld = new GLTFLoader(), tl = new THREE.TextureLoader(), files = [...new Set(PIECES.map((p) => p.file))], lib = new Map<string, THREE.Group>();
  const [green] = await Promise.all([tl.loadAsync(url(NA + "Leaves_NormalTree_C.png")), ...files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene)))]) as [THREE.Texture];
  green.flipY = false; green.colorSpace = THREE.SRGBColorSpace;
  const root = new THREE.Group();
  for (const p of PIECES) {
    const src = lib.get(p.file); if (!src) continue;
    const o = src.clone(true); o.position.set(...p.pos); o.rotation.y = p.rotY ?? 0; o.scale.setScalar(p.scale ?? 1);
    const isMedium = p.file.includes("Building_Medium"), isTrimmed = isMedium || p.file.includes("Building_Small");
    o.traverse((m) => { const mm = m as THREE.Mesh; if (!mm.isMesh) return; mm.castShadow = mm.receiveShadow = true;
      const mats = (Array.isArray(mm.material) ? mm.material : [mm.material]).map((mt) => {
        let s = mt as THREE.MeshStandardMaterial;
        if (p.file.startsWith(DT)) { s.vertexColors = false; }           // downtown kit: COLOR_0 is a wear mask (renders red)
        if (p.file.includes("Bush_Common") && /Twisted/.test(s.name)) s.map = green;   // the bush leaf texture is red
        if (isTrimmed && /^MI_Trim(_Green)?$/.test(s.name)) { s = s.clone(); s.color.setRGB(2.15, 2.0, 2.05); }   // warm cream stone (note 10:19 #3)
        if (isMedium && /^MI_(FakeInterior|Glass)/.test(s.name)) {         // ground floor: see INTO the cafe (no flat black)
          s = s.clone();
          if (/Glass/.test(s.name)) { s.color.set("#b8ccd8"); s.opacity = 0.18; s.depthWrite = false; }
          s.onBeforeCompile = (sh) => {
            sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vLy;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLy = position.y;");
            sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLy;").replace("void main() {", `void main() {\n  if (${/Glass/.test(s.name) ? "false" : "vLy < 3.75"}) discard;`);
          };
          s.customProgramCacheKey = () => "shopfront" + s.name;
        }
        if (env && "envMap" in s) { s.envMap = env; s.envMapIntensity = 0.5; }
        s.needsUpdate = true; return s;
      });
      mm.material = Array.isArray(mm.material) ? mats : mats[0]; });
    root.add(o);
  }
  // the cafe room behind the storefront: warm walls, ceiling with lamps, warm lights (the building's own inner walls stay)
  const room = new THREE.Group(); room.position.set(-16.2, 0, -9.05); root.add(room);
  const wallT = canvasTex(1024, 256, (g) => { g.fillStyle = "#e9d3ae"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#8a5a36"; g.fillRect(0, 170, 1024, 86);
    for (let x = 0; x < 1024; x += 64) { g.fillStyle = "rgba(60,35,20,0.25)"; g.fillRect(x, 170, 3, 86); } });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.75), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 })); back.position.set(0, 1.875, -3.9); room.add(back);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), std("#f3eadb", { roughness: 0.9 })); ceil.rotation.x = R; ceil.position.set(0, 3.75, -2); room.add(ceil);
  const shopLights: THREE.PointLight[] = [];
  for (const x of [-4.5, 0, 4.5]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), new THREE.MeshStandardMaterial({ color: "#fff1d0", emissive: "#ffd99a", emissiveIntensity: 1.2 })); lamp.position.set(x, 3.3, -1.6); room.add(lamp);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), std("#222")); cord.position.set(x, 3.6, -1.6); room.add(cord);
    const L = new THREE.PointLight("#ffd9a8", 9, 9, 1.5); L.position.set(x, 3.0, -1.6); room.add(L); shopLights.push(L);
  }
  // awning + sign over the storefront, a bench and a fire hydrant on the sidewalk
  const aw = makeAwning(12.6); aw.position.set(-16.2, 3.0, -9.0); root.add(aw);
  const sign = makeSign("CORNER CAFE", 3.0, 0.62); sign.position.set(-14.35, 4.3, -8.82); root.add(sign);
  const bench = makeBench(); bench.position.set(-22.4, 0, -8.35); root.add(bench);
  const hyd = makeHydrant(); hyd.position.set(-9.9, 0, -6.45); root.add(hyd);
  return { root, spots: SPOTS, views: VIEWS, shopLights };
};
