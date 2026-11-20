// Seatbelt - realistic car bodies from CC-BY GLB models (Tesla Model 3 by Ameer Studio, BMW M3 E30 by Martin Trafas,
// both CC BY 4.0, via github.com/ahnuchen/auto-atlas). Every mesh is baked into one car frame (metres, ground y = 0,
// centred on x, nose toward +z) as float geometry so the crumple can bend real sheet metal. Logos/badges hidden.
import * as THREE from "three";

export type BakedPart = { mesh: THREE.Mesh; names: string; base: Float32Array; zoneIdx: Int32Array | null };
export type Car3 = { g: THREE.Group; parts: BakedPart[]; box: THREE.Box3; find: (re: RegExp) => BakedPart[]; boxOf: (re: RegExp) => THREE.Box3; setCrumple: (c: number) => void; paint: THREE.MeshPhysicalMaterial | null };

const chain = (o: THREE.Object3D) => { const n: string[] = []; let p: THREE.Object3D | null = o; while (p) { if (p.name) n.push(p.name); p = p.parent; } return n.join("/"); };
const toFloat = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, n: number) => { const out = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { out[i * n] = a.getX(i); if (n > 1) out[i * n + 1] = a.getY(i); if (n > 2) out[i * n + 2] = a.getZ(i); } return new THREE.BufferAttribute(out, n); };

export type Deform3 = (p: THREE.Vector3, c: number, names: string) => void;

export const bakeCar = (src: THREE.Object3D, o: { length: number; flip?: boolean; swapXZ?: boolean; hide?: RegExp; paintRe: RegExp; paint: string; env: THREE.Texture; zone?: (p: THREE.Vector3) => boolean; deform?: Deform3; envI?: number; glass?: number; fixed?: RegExp; only?: RegExp; roofY?: number }): Car3 => {
  src.updateMatrixWorld(true);
  const raw = new THREE.Box3().setFromObject(src);
  const size = raw.getSize(new THREE.Vector3()), ctr = raw.getCenter(new THREE.Vector3());
  const swap = o.swapXZ ?? size.x > size.z;
  const s = o.length / (swap ? size.x : size.z);
  // normalising matrix: translate centre/ground to origin, (rotate long axis to z), flip if the nose points -z, scale to length
  const M = new THREE.Matrix4().makeTranslation(-ctr.x, -raw.min.y, -ctr.z);
  if (swap) M.premultiply(new THREE.Matrix4().makeRotationY(Math.PI / 2));
  if (o.flip) M.premultiply(new THREE.Matrix4().makeRotationY(Math.PI));
  M.premultiply(new THREE.Matrix4().makeScale(s, s, s));
  const g = new THREE.Group(), parts: BakedPart[] = []; let paint: THREE.MeshPhysicalMaterial | null = null;
  const mats = new Map<THREE.Material | string, THREE.Material>();
  src.traverse((m) => {
    if (!(m as THREE.Mesh).isMesh) return; const mm = m as THREE.Mesh, names = chain(mm);
    const mname = (Array.isArray(mm.material) ? mm.material[0] : mm.material).name;
    if (o.hide && o.hide.test(names + "|" + mname)) return;
    if (!mm.visible) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", toFloat(mm.geometry.attributes.position, 3));
    if (mm.geometry.attributes.normal) geo.setAttribute("normal", toFloat(mm.geometry.attributes.normal, 3));
    if (mm.geometry.attributes.uv) geo.setAttribute("uv", toFloat(mm.geometry.attributes.uv, 2));
    if (mm.geometry.index) geo.setIndex(Array.from(mm.geometry.index.array as ArrayLike<number>));
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, mm.matrixWorld));
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const srcMat = Array.isArray(mm.material) ? mm.material[0] : mm.material;
    const isPaint = o.paintRe.test(srcMat.name + "|" + names), key = isPaint ? o.paint : srcMat;
    let mat = mats.get(key);
    if (!mat) {
      if (isPaint) { mat = new THREE.MeshPhysicalMaterial({ color: o.paint, metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, envMap: o.env, envMapIntensity: 1.3, side: THREE.DoubleSide }); paint = mat as THREE.MeshPhysicalMaterial; }
      else { mat = srcMat.clone(); const sm = mat as THREE.MeshStandardMaterial; if ("envMap" in sm) { sm.envMap = o.env; sm.envMapIntensity = o.envI ?? 1; } sm.side = THREE.DoubleSide; }
      if (/glass/i.test(srcMat.name) && o.glass !== undefined) { const gm = mat as THREE.MeshPhysicalMaterial; gm.transparent = true; gm.opacity = o.glass; if ('transmission' in gm) gm.transmission = 0; gm.depthWrite = false; gm.envMapIntensity = 0.8; }
      mats.set(key, mat);
    }
    if (o.roofY !== undefined && /glass/i.test(mname)) { geo.computeBoundingBox(); if (geo.boundingBox!.min.y > o.roofY) mat = new THREE.MeshPhysicalMaterial({ color: "#15171a", metalness: 0.2, roughness: 0.08, clearcoat: 1, envMap: o.env, envMapIntensity: 1.4, side: THREE.DoubleSide }); }
    const mesh = new THREE.Mesh(geo, mat); mesh.name = mm.name; mesh.castShadow = !(mat as THREE.MeshPhysicalMaterial).transparent; mesh.receiveShadow = true;
    if ((mat as THREE.Material).transparent) mesh.renderOrder = 2;
    g.add(mesh);
    const base = (geo.attributes.position.array as Float32Array).slice();
    let zoneIdx: Int32Array | null = null;
    if (o.zone && !(o.fixed && o.fixed.test(names)) && !(o.only && !o.only.test(names))) { const v = new THREE.Vector3(), idx: number[] = []; for (let i = 0; i < geo.attributes.position.count; i++) { v.fromArray(base, i * 3); if (o.zone(v)) idx.push(i); } if (idx.length) zoneIdx = Int32Array.from(idx); }
    parts.push({ mesh, names, base, zoneIdx });
  });
  const box = new THREE.Box3().setFromObject(g);
  const find = (re: RegExp) => parts.filter((p) => re.test(p.names));
  const boxOf = (re: RegExp) => { const b = new THREE.Box3(); find(re).forEach((p) => { p.mesh.geometry.computeBoundingBox(); b.union(p.mesh.geometry.boundingBox!); }); return b; };
  let lastC = -1;
  const setCrumple = (c: number) => {
    if (!o.deform) return; c = Math.round(c * 40) / 40; if (c === lastC) return; lastC = c; const v = new THREE.Vector3();
    for (const p of parts) { if (!p.zoneIdx) continue; const pa = p.mesh.geometry.attributes.position as THREE.BufferAttribute, arr = pa.array as Float32Array;
      for (const i of p.zoneIdx) { v.fromArray(p.base, i * 3); if (c > 0) o.deform(v, c, p.names); arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z; }
      pa.needsUpdate = true; if (p.mesh.geometry.index) p.mesh.geometry.computeVertexNormals(); p.mesh.geometry.computeBoundingSphere(); }
  };
  return { g, parts, box, find, boxOf, setCrumple, paint };
};
