// Seatbelt - the REAL world: sunny suburban street, the red compact sedan + silver SUV (CC0 Quaternius "Realistic Car
// Pack" bodies, smoothed + re-tessellated, clear-coat paint, chrome, glass, crumple deform), the car interior.
import * as THREE from "three";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as X from "./tex";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const std = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const sh = (m: THREE.Mesh, cast = true, rec = true) => { m.castShadow = cast; m.receiveShadow = rec; return m; };

// ---------------------------------------------------------------- STREET
export const ROAD_W = 8.4;
export const makeStreet = (env: THREE.Texture) => {
  const g = new THREE.Group();
  const A = X.asphalt(); A.map.repeat.set(3, 18); A.normalMap.repeat.set(3, 18); A.roughnessMap!.repeat.set(3, 18);
  const road = sh(new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, 72), new THREE.MeshStandardMaterial({ map: A.map, normalMap: A.normalMap, normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: A.roughnessMap, roughness: 1, envMap: env, envMapIntensity: 0.4 })), false);
  road.rotation.x = -Math.PI / 2; road.position.z = -6; g.add(road);
  // lane paint: worn double yellow centre line + white edge lines (own meshes, lifted + polygonOffset: no z-fight)
  const paintTex = (() => { const n = 64, c = document.createElement("canvas"); c.width = 16; c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, 16, 256);
    const im = x.getImageData(0, 0, 16, 256); for (let i = 0; i < 16 * 256; i++) { const w = X.rnd(i * 1.9) * 0.55 + X.rnd(Math.floor(i / 48) * 3.1) * 0.45; im.data[i * 4 + 3] = w > 0.32 ? 235 : 60; } x.putImageData(im, 0, 0); void n;
    const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); t.anisotropy = 8; return t; })();
  const line = (x: number, w: number, col: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 72), new THREE.MeshStandardMaterial({ color: col, roughness: 0.75, alphaMap: paintTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, -6); m.receiveShadow = true; g.add(m); };
  line(-0.09, 0.11, "#e0b020"); line(0.09, 0.11, "#e0b020"); line(ROAD_W / 2 - 0.35, 0.13, "#eeeae0"); line(-ROAD_W / 2 + 0.35, 0.13, "#eeeae0");
  // curbs (rounded concrete profile) + sidewalks + grass strips
  const C = X.concrete(0, 0.7); C.map.repeat.set(1, 20); C.normalMap.repeat.set(1, 20);
  const S = X.concrete(4, 0.76); S.map.repeat.set(1, 24); S.normalMap.repeat.set(1, 24);
  const G = X.grass(); G.map.repeat.set(2, 30); G.normalMap.repeat.set(2, 30);
  // real photo maps where we have them (concrete curb + sidewalk, lawn grass)
  const pc = X.photo("concrete2_col", 0.4, 24); if (pc) { C.map = pc; S.map = X.photo("concrete2_col", 1, 36)!; }
  const pg = X.photo("grass_col", 1.5, 40), pgn = X.photo("grass_nrm", 1.5, 40, false); if (pg && pgn) { G.map = pg; G.normalMap = pgn; }
  for (const s of [-1, 1]) {
    const prof = new THREE.Shape(); prof.moveTo(0, 0); prof.lineTo(0, 0.13); prof.quadraticCurveTo(0, 0.15, 0.02, 0.15); prof.lineTo(0.2, 0.15); prof.lineTo(0.2, 0); prof.lineTo(0, 0);
    const cg = new THREE.ExtrudeGeometry(prof, { depth: 72, bevelEnabled: false, steps: 1 }); cg.translate(0, 0, -42);
    const curb = sh(new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ map: C.map, normalMap: C.normalMap, roughness: 0.9 })));
    curb.position.x = s * ROAD_W / 2; if (s < 0) { curb.scale.x = -1; } g.add(curb);
    const gs = sh(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 72), new THREE.MeshStandardMaterial({ map: G.map, normalMap: G.normalMap, roughness: 0.95 })), false);
    gs.rotation.x = -Math.PI / 2; gs.position.set(s * (ROAD_W / 2 + 0.2 + 0.8), 0.14, -6); g.add(gs);
    const sw = sh(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 72), new THREE.MeshStandardMaterial({ map: S.map, normalMap: S.normalMap, roughness: 0.92 })), false);
    sw.rotation.x = -Math.PI / 2; sw.position.set(s * (ROAD_W / 2 + 1.8 + 0.75), 0.15, -6); g.add(sw);
    const lawn = sh(new THREE.Mesh(new THREE.PlaneGeometry(20, 72), new THREE.MeshStandardMaterial({ map: X.photo("grass_col", 12, 40) ?? G.map, normalMap: X.photo("grass_nrm", 12, 40, false) ?? G.normalMap, roughness: 0.95 })), false);
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(s * (ROAD_W / 2 + 3.3 + 10), 0.16, -6); g.add(lawn);
  }
  return g;
};

/** the far background (houses, trees, hedges) as soft, out-of-focus layers (= the depth of field of a real lens) */
export const makeBackdrop = (side: 1 | -1, seed: number) => {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const x = c.getContext("2d")!;
  x.clearRect(0, 0, 2048, 512);
  const house = (hx: number, w: number, hgt: number, wall: string, roof: string, k: number) => {
    const base = 470; x.fillStyle = wall; x.fillRect(hx, base - hgt, w, hgt);
    x.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < hgt; i += 9) x.fillRect(hx, base - hgt + i, w, 1.5);   // siding
    x.fillStyle = roof; x.beginPath(); x.moveTo(hx - 18, base - hgt); x.lineTo(hx + w / 2, base - hgt - hgt * 0.55); x.lineTo(hx + w + 18, base - hgt); x.fill();
    for (let i = 0; i < 3; i++) { const wx = hx + 22 + i * (w - 60) / 2; x.fillStyle = "#f6f2ea"; x.fillRect(wx - 3, base - hgt * 0.72 - 3, 40, 48); x.fillStyle = X.rnd(k + i) > 0.5 ? "#55657a" : "#6e7c8c"; x.fillRect(wx, base - hgt * 0.72, 34, 42); }
    x.fillStyle = "#7a4a30"; x.fillRect(hx + w * 0.5 - 16, base - 70, 32, 70);
  };
  const tree = (tx: number, r: number, k: number) => {
    x.fillStyle = "#4a3828"; x.fillRect(tx - 7, 470 - r * 1.4, 14, r * 1.4);
    for (let i = 0; i < 26; i++) { const a = X.rnd(k * 9 + i) * 6.28, d = X.rnd(k * 5 + i) * r * 0.7, rr = r * (0.3 + X.rnd(k * 3 + i) * 0.3);
      const cx = tx + Math.cos(a) * d, cy = 470 - r * 1.6 + Math.sin(a) * d * 0.8, lit = Math.sin(a) < 0 ? 1 : 0.6;
      x.fillStyle = `rgb(${Math.round(60 * lit + 20)},${Math.round(110 * lit + 25)},${Math.round(40 * lit + 10)})`; x.beginPath(); x.arc(cx, cy, rr, 0, 6.28); x.fill(); }
  };
  const walls = ["#e8e2d4", "#c9d2d6", "#e6d6b8", "#d8d0c6", "#b8c4b0"], roofs = ["#5a4e48", "#4a4a50", "#6a5040"];
  for (let i = 0; i < 6; i++) { const hx = 40 + i * 340 + X.rnd(seed + i) * 60; tree(hx - 20, 70 + X.rnd(seed * 2 + i) * 40, seed + i); house(hx + 40, 230, 150 + X.rnd(seed * 3 + i) * 40, walls[(i + seed) % 5], roofs[(i + seed) % 3], seed * 7 + i); tree(hx + 300, 90 + X.rnd(seed * 4 + i) * 50, seed * 3 + i); }
  x.fillStyle = "#3e6a2c"; for (let i = 0; i < 2048; i += 40) { x.beginPath(); x.arc(i + 20, 472, 26 + X.rnd(i) * 10, Math.PI, 0); x.fill(); }   // hedges
  // lens blur: render through a blur filter onto a second canvas
  const o = document.createElement("canvas"); o.width = 2048; o.height = 512; const ox = o.getContext("2d")!; ox.filter = "blur(5px)"; ox.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(64, 16), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: true }));
  m.position.set(side * 16, 7.3, -8); m.rotation.y = -side * Math.PI / 2; m.renderOrder = -5; return m;
};

export const makeSky = () => {
  const g = new THREE.Group();
  const st = new THREE.CanvasTexture(X.skyCanvas(false)); st.colorSpace = THREE.SRGBColorSpace; st.mapping = THREE.EquirectangularReflectionMapping;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.MeshBasicMaterial({ map: st, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -10; dome.rotation.y = 0.4; g.add(dome);
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: X.cloudTex(5 + i * 3), transparent: true, depthWrite: false, fog: false, opacity: 0.95 }));
    const a = -0.9 + i * 0.55, d = 260, s = 70 + X.rnd(i * 4) * 60; m.scale.set(s, s, 1);
    m.position.set(Math.sin(a) * d, 40 + X.rnd(i * 9) * 50, -Math.cos(a) * d); m.lookAt(0, m.position.y * 0.6, 0); m.renderOrder = -9; g.add(m);
  }
  return g;
};
export const envMap = (gl: THREE.WebGLRenderer) => { const t = new THREE.CanvasTexture(X.skyCanvas(true)); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(gl); const e = pm.fromEquirectangular(t).texture; pm.dispose(); return e; };

// ---------------------------------------------------------------- CARS
type Deform = (p: THREE.Vector3, c: number, h: number) => void;
/** split every triangle whose centroid passes `want` into 4, n times (gives the crumple zone enough vertices to fold) */
const subdivide = (geo: THREE.BufferGeometry, want: (c: THREE.Vector3) => boolean, n: number) => {
  let pos = Array.from(geo.attributes.position.array as Float32Array);
  for (let it = 0; it < n; it++) {
    const out: number[] = [];
    for (let i = 0; i < pos.length; i += 9) {
      const a = V(pos[i], pos[i + 1], pos[i + 2]), b = V(pos[i + 3], pos[i + 4], pos[i + 5]), c = V(pos[i + 6], pos[i + 7], pos[i + 8]);
      if (!want(a.clone().add(b).add(c).multiplyScalar(1 / 3))) { out.push(...pos.slice(i, i + 9)); continue; }
      const ab = a.clone().add(b).multiplyScalar(0.5), bc = b.clone().add(c).multiplyScalar(0.5), ca = c.clone().add(a).multiplyScalar(0.5);
      for (const [p, q, r] of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]) out.push(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z);
    }
    pos = out;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); return g;
};
const hash3 = (x: number, y: number, z: number) => X.rnd(Math.round(x * 97) * 1.31 + Math.round(y * 89) * 7.7 + Math.round(z * 83) * 3.3);

export type CarPart = { mesh: THREE.Mesh; base: THREE.BufferGeometry; kind: string };
export type Car = { g: THREE.Group; body: THREE.Group; parts: CarPart[]; mats: THREE.Material[]; setCrumple: (c: number) => void; len: number; front: number; rear: number; headlights: THREE.Mesh | null };

export const makeCar = (src: THREE.Object3D, o: { paint: string; scale: [number, number, number]; zone: "front" | "rear"; deform: Deform; env: THREE.Texture; metallic?: number }): Car => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = new THREE.MeshPhysicalMaterial({ color: o.paint, metalness: o.metallic ?? 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMap: o.env, envMapIntensity: 1.25, vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.FrontSide });
  const trim = new THREE.MeshPhysicalMaterial({ color: "#3a3c40", metalness: 0.6, roughness: 0.38, envMap: o.env, envMapIntensity: 1, clearcoat: 0.4, side: THREE.DoubleSide });
  const rubber = new THREE.MeshStandardMaterial({ color: "#1d1d1f", roughness: 0.82, envMap: o.env, envMapIntensity: 0.3 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#2a3036", metalness: 0, roughness: 0.03, transparent: true, opacity: 0.12, envMap: o.env, envMapIntensity: 1.1, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const head = new THREE.MeshPhysicalMaterial({ color: "#fff8ec", emissive: "#fff2d8", emissiveIntensity: 0.25, metalness: 0.2, roughness: 0.05, envMap: o.env, envMapIntensity: 2, clearcoat: 1 });
  const tail = new THREE.MeshPhysicalMaterial({ color: "#b0141a", emissive: "#600808", emissiveIntensity: 0.4, roughness: 0.1, envMap: o.env, envMapIntensity: 1.5, clearcoat: 1 });
  const parts: CarPart[] = []; let headlights: THREE.Mesh | null = null;
  const S = new THREE.Matrix4().makeScale(...o.scale);
  const zoneTest = (c: THREE.Vector3) => (o.zone === "front" ? c.z > 0.95 : c.z < -1.25);
  src.traverse((m) => {
    if (!(m as THREE.Mesh).isMesh) return; const mm = m as THREE.Mesh; const name = mm.name || mm.parent?.name || "";
    let geo = (mm.geometry.index ? mm.geometry.toNonIndexed() : mm.geometry.clone()); geo.applyMatrix4(mm.matrixWorld); geo.applyMatrix4(S);
    const kind = /Window/i.test(name) ? "glass" : /Head/i.test(name) ? "head" : /Tail/i.test(name) ? "tail" : /Black/i.test(name) ? "rubber" : /Grey/i.test(name) ? "trim" : "paint";
    geo.deleteAttribute("normal"); geo.deleteAttribute("uv");
    geo = subdivide(geo, zoneTest, kind === "paint" ? 3 : kind === "trim" ? 2 : 1);
    const base = mergeVertices(geo, 1e-4);
    const mat = { glass, head, tail, rubber, trim, paint }[kind] as THREE.Material;
    const mesh = sh(new THREE.Mesh(toCreasedNormals(base, 0.6), mat), kind !== "glass", kind !== "glass");
    if (kind === "glass") mesh.renderOrder = 2;
    if (kind === "head") headlights = mesh;
    body.add(mesh); parts.push({ mesh, base, kind });
  });
  const box = new THREE.Box3().setFromObject(body);
  const paintRGB = new THREE.Color(o.paint), bare = new THREE.Color("#9a9a96"), dark = new THREE.Color("#3a3432");
  let lastC = -1;
  const setCrumple = (c: number) => {
    c = Math.round(c * 40) / 40; if (c === lastC) return; lastC = c;
    for (const p of parts) {
      const geo = p.base.clone(), pa = geo.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
      const col = p.kind === "paint" ? new Float32Array(pa.count * 3) : null;
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i); const h = hash3(v.x, v.y, v.z), inZone = zoneTest(v);
        if (c > 0) o.deform(v, c, h); pa.setXYZ(i, v.x, v.y, v.z);
        if (col) { let cc = paintRGB; if (inZone && c > 0.3 && o.zone === "front") { const u = Math.min(1, (pa.getZ(i) - 1.02) / 1.25), crest = tri(u * 2.6 + 0.25); cc = paintRGB.clone().lerp(dark, 0.55 * Math.pow(1 - crest, 3) * c); if (crest > 0.9 && v.y > 0.8) cc = paintRGB.clone().lerp(bare, 0.75); } col.set([cc.r, cc.g, cc.b], i * 3); }
      }
      if (col) { geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); }
      const out = toCreasedNormals(geo, c > 0.05 ? 0.42 : 0.6); p.mesh.geometry.dispose(); p.mesh.geometry = out;
    }
  };
  setCrumple(0);
  return { g, body, parts, mats: [paint, trim, rubber, glass, head, tail], setCrumple, len: box.max.z - box.min.z, front: box.max.z, rear: box.min.z, headlights };
};

const sst = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** sedan front crumple: hood buckles UP in folds, bumper + grille cave in, sides pinch, sheet metal creases */
export const tri = (x: number) => { const f = x - Math.floor(x); return 1 - Math.abs(f * 2 - 1); };
export const sedanCrumple: Deform = (p, c, h) => {
  const zs = 1.02, zf = 2.27; if (p.z <= zs) return;
  const u = Math.min(1, (p.z - zs) / (zf - zs)), up = sst(0.6, 0.86, p.y), low = 1 - sst(0.45, 0.7, p.y);
  p.z = zs + (p.z - zs) * (1 - 0.36 * c) - c * 0.14 * u * u - c * 0.14 * u * low;
  const xs = Math.abs(p.x) / 0.85;   // the hood buckles highest in the middle, creases run across it
  p.y += c * up * ((0.2 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.11 * (tri(u * 3.0 + 0.25) - 0.5)) * (1 - 0.35 * xs * xs)) + c * 0.012 * (h - 0.5) * u;
  p.x *= 1 - 0.06 * c * u * (0.5 + up * 0.5);
};
/** SUV rear crush: bumper + tailgate pushed in, panel creases */
export const suvCrumple: Deform = (p, c, h) => {
  const z0 = -1.35, zr = -2.4; if (p.z >= z0) return;
  const u = Math.min(1, (z0 - p.z) / (z0 - zr)), low = 1 - sst(0.55, 1.0, p.y);
  p.z = z0 - (z0 - p.z) * (1 - 0.24 * c) + c * 0.14 * u * u * (0.4 + low);
  p.y += c * 0.04 * Math.sin(u * Math.PI * 4) * u + c * 0.02 * (h - 0.5) * u;
  p.x *= 1 - 0.03 * c * u;
};

// ---------------------------------------------------------------- INTERIOR (sedan, car-local metres; driver = +x side)
export const SEAT = { x: 0.37, y: 0.6, z: 0.33 };      // driver cushion top centre (Tesla frame)
export const WHEEL = V(0.37, 0.92, 0.6);
export const DRING = V(0.7, 1.12, -0.18);                 // the belt's shoulder anchor on the B-pillar
export const makeInterior = (env: THREE.Texture) => {
  const g = new THREE.Group();
  const F = X.fabric(), Gr = X.grain(), Gl = X.grain([96, 90, 84]);
  const pf = X.photo("fabric_col", 1.2), pfn = X.photo("fabric_nrm", 1.2, 1.2, false);
  const seatM = new THREE.MeshStandardMaterial({ map: pf ?? F.map, normalMap: pfn ?? F.normalMap, color: pf ? "#7a7a80" : "#ffffff", roughness: 0.95 });
  const dashM = new THREE.MeshStandardMaterial({ map: Gr.map, normalMap: Gr.normalMap, normalScale: new THREE.Vector2(0.15, 0.15), color: "#8a8784", roughness: 0.7, envMap: env, envMapIntensity: 0.5 });
  const trimM = new THREE.MeshStandardMaterial({ map: Gl.map, normalMap: Gl.normalMap, normalScale: new THREE.Vector2(0.12, 0.12), color: "#d8d2c8", roughness: 0.6, envMap: env, envMapIntensity: 0.5 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#d8dadc", metalness: 1, roughness: 0.15, envMap: env });
  const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material) => { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 4, curveSegments: 6 }); geo.translate(0, 0, -(d - 2 * r) / 2); return sh(new THREE.Mesh(geo, m)); };
  const roofIn = sh(new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.9), new THREE.MeshStandardMaterial({ color: "#cfc8bc", roughness: 0.95, map: X.fabric([210, 204, 192]).map, side: THREE.DoubleSide })), false); roofIn.rotation.x = Math.PI / 2; roofIn.position.set(0, 1.2, -0.45); void roofIn;
  // floor carpet
  const fl = sh(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshStandardMaterial({ map: X.fabric([48, 46, 46]).map, roughness: 1 })), false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.3, -0.2); g.add(fl);
  // seats (driver + passenger): cushion, back, headrest, side bolsters, stitched seams
  for (const sx of [SEAT.x, -SEAT.x]) {
    const cu = rbox(0.5, 0.14, 0.52, 0.05, seatM); cu.position.set(sx, SEAT.y - 0.07, SEAT.z + 0.02); cu.rotation.y = Math.PI / 2; cu.rotation.z = 0.08; g.add(cu);
    const bk = rbox(0.5, 0.66, 0.14, 0.05, seatM); bk.position.set(sx, SEAT.y + 0.33, SEAT.z - 0.27); bk.rotation.x = -0.2; g.add(bk);
    const hr = rbox(0.26, 0.17, 0.1, 0.04, seatM); hr.position.set(sx, SEAT.y + 0.6, SEAT.z - 0.36); hr.rotation.x = -0.15; g.add(hr);
    for (const s of [-1, 1]) { const b = rbox(0.07, 0.6, 0.16, 0.03, seatM); b.position.set(sx + s * 0.25, SEAT.y + 0.32, SEAT.z - 0.24); b.rotation.x = -0.2; g.add(b); }
  }
  // dashboard: one moulded, curved piece across the car, a hood over the gauges, a centre stack
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.42, 0.0); s.quadraticCurveTo(0.5, 0.18, 0.44, 0.36); s.quadraticCurveTo(0.2, 0.46, -0.02, 0.4); s.quadraticCurveTo(-0.08, 0.2, 0, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -0.75); geo.rotateY(-Math.PI / 2);
    geo.scale(1, 0.8, 1); const d = sh(new THREE.Mesh(geo, dashM)); d.position.set(0, 0.56, 0.5); g.add(d);
    const hood = rbox(0.42, 0.08, 0.2, 0.035, dashM); hood.position.set(WHEEL.x, 0.93, 0.52); g.add(hood);
    // gauge cluster: two lit dials
    const gc = document.createElement("canvas"); gc.width = 256; gc.height = 128; const x = gc.getContext("2d")!; x.fillStyle = "#101114"; x.fillRect(0, 0, 256, 128);
    for (const cx of [68, 188]) { x.strokeStyle = "#d8dde4"; x.lineWidth = 3; x.beginPath(); x.arc(cx, 70, 48, Math.PI * 0.8, Math.PI * 2.2); x.stroke();
      for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.8 + (k / 10) * Math.PI * 1.4; x.beginPath(); x.moveTo(cx + Math.cos(a) * 40, 70 + Math.sin(a) * 40); x.lineTo(cx + Math.cos(a) * 47, 70 + Math.sin(a) * 47); x.stroke(); }
      x.strokeStyle = "#ff5a2a"; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, 70); x.lineTo(cx + Math.cos(-0.5) * 40, 70 + Math.sin(-0.5) * 40); x.stroke(); }
    const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), new THREE.MeshStandardMaterial({ map: gt, emissive: "#ffffff", emissiveMap: gt, emissiveIntensity: 0.6, roughness: 0.3 }));
    gm.position.set(WHEEL.x, 0.88, 0.46); gm.rotation.y = Math.PI; gm.rotation.x = 0.25; g.add(gm);
    const cs = rbox(0.3, 0.36, 0.1, 0.03, trimM); cs.position.set(0, 0.78, 0.45); cs.rotation.x = 0.3; g.add(cs);
    for (const vx of [-0.06, 0.06]) { const vent = rbox(0.1, 0.05, 0.03, 0.01, new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.5 })); vent.position.set(vx, 0.94, 0.41); g.add(vent); }
  }
  // steering wheel (rim, 3 spokes, hub = the airbag cover), column
  const wheel = new THREE.Group(); wheel.position.copy(WHEEL); wheel.rotation.x = -0.5 - Math.PI / 2 + Math.PI / 2; g.add(wheel);
  { const rimM = new THREE.MeshStandardMaterial({ map: X.grain([30, 30, 32]).map, roughness: 0.6 });
    const rim = sh(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 14, 48), rimM)); wheel.add(rim);
    for (const a of [Math.PI / 2 + 0.0, Math.PI * 1.15, Math.PI * 1.85]) { const sp = sh(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.02), rimM)); sp.position.set(Math.cos(a) * 0.095, -Math.sin(a) * 0.095 * 0 + Math.sin(a + Math.PI) * 0.095, -0.01); sp.rotation.z = a; wheel.add(sp); }
    const hub = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.05, 28), rimM)); hub.rotation.x = Math.PI / 2; hub.position.z = -0.02; wheel.add(hub);
    const col = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.32, 16), dashM)); col.rotation.x = Math.PI / 2; col.position.z = 0.17; wheel.add(col); }
  // B-pillar trim (driver side) with the belt's D-ring + slot; door-panel scraps at the cut edge
  const pillar = rbox(0.06, 0.92, 0.14, 0.02, trimM); pillar.position.set(DRING.x + 0.04, 0.82, DRING.z); g.add(pillar);
  const dring = sh(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 20), chrome)); dring.position.copy(DRING); dring.rotation.y = Math.PI / 2; g.add(dring);
  // the airbag: a soft fabric pillow that blooms out of the hub (scaled by bloom 0..1)
  const bagM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, emissive: "#ece8e0", emissiveIntensity: 0.25 });
  const bagGeo = new THREE.SphereGeometry(0.3, 32, 20); { const p = bagGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const w = 1 + 0.035 * Math.sin(v.x * 30) * Math.sin(v.y * 26); p.setXYZ(i, v.x * w, v.y * w * 0.95, v.z * 0.55 * w); } bagGeo.computeVertexNormals(); }
  const bag = sh(new THREE.Mesh(bagGeo, bagM)); bag.visible = false; g.add(bag);
  const setBag = (k: number) => { bag.visible = k > 0.01; if (!bag.visible) return; const s = Math.max(0.05, k); bag.scale.set(s * 0.85, s * 0.8, s * 0.65);
    bag.position.copy(WHEEL).add(V(0, -0.32, 0.04 - 0.06 * s)); bag.rotation.x = -0.3; };
  return { g, wheel, bag, setBag, pillar, trimM };
};

/** a flat woven webbing strip between two points (the belt from the D-ring to his shoulder), width w, slight sag */
export class Strap {
  mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial;
  constructor(parent: THREE.Object3D, w = 0.05) {
    const W = X.webbing(); W.map.repeat.set(1, 6); W.normalMap.repeat.set(1, 6);
    this.mat = new THREE.MeshStandardMaterial({ map: W.map, normalMap: W.normalMap, roughness: 0.85, side: THREE.DoubleSide, emissive: "#ffb040", emissiveIntensity: 0 });
    const geo = new THREE.PlaneGeometry(w, 1, 1, 12); this.mesh = sh(new THREE.Mesh(geo, this.mat)); parent.add(this.mesh);
  }
  set(a: THREE.Vector3, b: THREE.Vector3, sag: number, normal: THREE.Vector3) {
    const p = this.mesh.geometry.attributes.position as THREE.BufferAttribute, d = b.clone().sub(a), side = d.clone().cross(normal).normalize().multiplyScalar(0.025);
    for (let i = 0; i < p.count; i++) { const k = (12 - Math.floor(i / 2)) / 12, s = i % 2 ? 1 : -1; const pt = a.clone().addScaledVector(d, k).add(V(0, -sag * 4 * k * (1 - k), 0)).addScaledVector(side, s); p.setXYZ(i, pt.x, pt.y, pt.z); }
    p.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); this.mesh.geometry.computeBoundingSphere();
  }
}

/** Tesla (car3 frame) front crumple: bonnet buckles UP into creases, bumper + nose cave in, wings pinch */
export const teslaCrumple = (p: THREE.Vector3, c: number, names = "") => {
  const zs = 1.15, zf = 2.36; if (p.z <= zs) return;
  const u = Math.min(1, (p.z - zs) / (zf - zs)), low = 1 - sst(0.4, 0.62, p.y), xs = Math.abs(p.x) / 0.8;
  const hood = /bonnet/.test(names);
  p.z = zs + (p.z - zs) * (1 - 0.22 * c) - c * 0.06 * u * u - c * 0.05 * u * low;
  if (hood) {   // the bonnet folds up into a sharp tent ridge + two creases, highest in the middle
    const uu = u < 0.6 ? u / 0.6 * 0.5 : 0.5 + (u - 0.6) / 0.4 * 0.5, ridge = 1 - Math.abs(2 * uu - 1), cr = tri(u * 3.2 + 0.1) - 0.5;
    p.y += c * (0.17 * Math.pow(ridge, 0.8) + 0.05 * cr) * (1 - 0.45 * Math.min(1, xs * xs));
    p.x += c * 0.015 * Math.sin(u * 23 + p.x * 9);
  } else p.y += c * 0.015 * Math.sin(u * 17 + p.x * 13) * u;
  p.x *= 1 - 0.02 * c * u;
};
/** BMW (car3 frame) rear crush */
export const bmwCrumple = (p: THREE.Vector3, c: number) => {
  const z0 = -1.3, zr = -2.18; if (p.z >= z0) return;
  const u = Math.min(1, (z0 - p.z) / (z0 - zr)), low = 1 - sst(0.5, 0.9, p.y);
  p.z = z0 - (z0 - p.z) * (1 - 0.22 * c) + c * 0.1 * u * u * (0.4 + low);
  p.y += c * 0.035 * Math.sin(u * Math.PI * 4) * u;
  p.x *= 1 - 0.03 * c * u;
};

/** a REAL woven seatbelt strap (~5 cm, dark charcoal) through a list of world points; the flat side faces `toward` */
export class Belt3D {
  mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; private n = 64;
  constructor(parent: THREE.Object3D, public w = 0.05) {
    const W = X.webbing([58, 60, 66], 0.6); W.map.repeat.set(1, 18); W.normalMap.repeat.set(1, 18);
    this.mat = new THREE.MeshStandardMaterial({ map: W.map, normalMap: W.normalMap, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.85, side: THREE.DoubleSide, emissive: "#ffc060", emissiveIntensity: 0 });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(this.n * 2 * 3), 3));
    const uv: number[] = [], idx: number[] = []; for (let i = 0; i < this.n; i++) { uv.push(0, i / (this.n - 1), 1, i / (this.n - 1)); if (i < this.n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false; parent.add(this.mesh);
  }
  set(pts: THREE.Vector3[], toward: THREE.Vector3) {
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.2), p = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const L = curve.getLength(); (this.mat.map as THREE.Texture).repeat.set(1, L / 0.05); (this.mat.normalMap as THREE.Texture).repeat.set(1, L / 0.05);
    for (let i = 0; i < this.n; i++) { const k = i / (this.n - 1), c = curve.getPointAt(k), d = curve.getTangentAt(k), side = d.clone().cross(toward.clone().sub(c).normalize()).normalize().multiplyScalar(this.w / 2);
      p.setXYZ(i * 2, c.x - side.x, c.y - side.y, c.z - side.z); p.setXYZ(i * 2 + 1, c.x + side.x, c.y + side.y, c.z + side.z); }
    p.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
}
/** belt hardware: D-ring anchor plate on the pillar, latch plate + red-button buckle on a stalk, floor anchor plate */
export const beltHardware = (env: THREE.Texture) => {
  const steel = new THREE.MeshStandardMaterial({ color: "#c8cacc", metalness: 1, roughness: 0.25, envMap: env });
  const black = new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.5, envMap: env, envMapIntensity: 0.4 });
  const red = new THREE.MeshStandardMaterial({ color: "#c81e1e", roughness: 0.4 });
  const dring = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.07), black); dring.add(pl);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 8, 24), steel); ring.position.y = -0.03; ring.rotation.y = Math.PI / 2; dring.add(ring);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 6), steel); bolt.rotation.z = Math.PI / 2; bolt.position.set(-0.02, 0.02, 0); dring.add(bolt); }
  const buckle = new THREE.Group(); { const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.03), black); buckle.add(body);
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.008), red); btn.position.set(0, 0.006, 0.017); buckle.add(btn);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.006), steel); latch.position.set(0, 0.035, 0.0); buckle.add(latch);
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.02), black); stalk.position.set(0, -0.09, -0.005); buckle.add(stalk); }
  const floor = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.012), steel); floor.add(pl); const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 6), black); bolt.rotation.x = Math.PI / 2; bolt.position.z = 0.008; floor.add(bolt); }
  return { dring, buckle, floor };
};
