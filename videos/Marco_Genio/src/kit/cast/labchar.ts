// Style-lab character card: our own bean-head drawn by toon.ts, rendered with SOFT GRADIENT shading.
// A "pillow" normal map is built from the blurred silhouette (each round shape bulges toward the camera), and the
// card is lit by the scene's practical lights in the shader: wrapped diffuse (soft 3-tone falloff), a warm rim on
// the key side, a soft specular sheen on round parts, and a cool ambient fill. Ink stays near-black.
import * as THREE from "three";
import { Pen, bodyFront, Outfit, FrontOpts } from "./toon";
import { NOINK } from "./ink";

export const SU = 0.00216;
/** card canvas width in design units (the drawing stays centred on x = 300; 800 leaves room for the FEMALE ponytail) */
export const CW = 800; // metres per design unit (1000 units = 2.16 m), same as the videos
const K = 1.2;      // canvas px per design unit
export type LabLight = { pos: THREE.Vector3; col: THREE.Color; range: number };

type HandsUnits = { l?: [number, number]; r?: [number, number] };
const drawCard = (o: Outfit, opts: FrontOpts, k = K) => {
  const cv = document.createElement("canvas"); cv.width = CW * k; cv.height = 1000 * k;
  const g = cv.getContext("2d")!; g.setTransform(k, 0, 0, k, ((CW - 600) / 2) * k, 0);   // wider card: room for a ponytail beside the head
  const hands: HandsUnits = {};
  const user = opts.extra;
  bodyFront(new Pen(g), o, { ...opts, extra: (p, rg) => { hands.l = rg.handL; hands.r = rg.handR; user?.(p, rg); } });
  return { cv, hands };
};
/** normal map from the silhouette: blur the alpha at two radii (big = body volume, small = rounded edges) */
const pillow = (src: HTMLCanvasElement, k = K) => {
  const w = src.width, h = src.height;
  const blur = (px: number) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d")!; g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0);
    return g.getImageData(0, 0, w, h).data;
  };
  const A = blur(46 * k), B = blur(12 * k);
  const out = document.createElement("canvas"); out.width = w; out.height = h;
  const og = out.getContext("2d")!, im = og.createImageData(w, h), d = im.data;
  const a = (x: number, y: number) => { x = Math.max(0, Math.min(w - 1, x)); y = Math.max(0, Math.min(h - 1, y)); const i = (y * w + x) * 4 + 3; return (0.65 * A[i] + 0.35 * B[i]) / 255; };
  const s = Math.max(1, Math.round(3 * k / K));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const gx = (a(x + s, y) - a(x - s, y)) * 14, gy = (a(x, y + s) - a(x, y - s)) * 14;
    let nx = -gx, ny = gy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; // canvas y down -> +y up
    const i = (y * w + x) * 4;
    d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = nz * 255; d[i + 3] = 255;
  }
  og.putImageData(im, 0, 0);
  return out;
};

const VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vW;
uniform float uPull;   // depth-only pull toward the camera (m): a seated card sits deep in the seat but its legs draw over the cushion front
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 v = viewMatrix * w; vec4 c = projectionMatrix * v;
  if (uPull > 0.0) { vec4 v2 = v; v2.z += uPull; vec4 c2 = projectionMatrix * v2; c.z = c2.z / c2.w * c.w; }
  gl_Position = c; }`;
const FRAG = /* glsl */ `
uniform sampler2D map; uniform sampler2D nmap;
uniform vec3 lp[3]; uniform vec3 lc[3]; uniform float lr[3];
uniform vec3 uRight; uniform vec3 uUp; uniform vec3 uFwd;
uniform vec3 uAmb; uniform vec3 uRim; uniform vec3 uRimDir; uniform float uSpec; uniform float uWrap;
uniform vec3 uHaze; uniform float uHazeK;
varying vec2 vUv; varying vec3 vW;
void main() {
  vec4 t = texture2D(map, vUv);
  if (t.a < 0.5) discard;
  vec3 n0 = texture2D(nmap, vUv).xyz * 2.0 - 1.0;
  vec3 N = normalize(uRight * n0.x + uUp * n0.y + uFwd * max(n0.z, 0.05));
  vec3 V = normalize(cameraPosition - vW);
  float ink = smoothstep(0.10, 0.03, dot(t.rgb, vec3(0.3333)));         // 1 on the drawn ink lines
  vec3 diff = uAmb * (0.6 + 0.4 * N.y);                                 // cool sky/room fill, a bit brighter on top
  vec3 spec = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    vec3 Lv = lp[i] - vW; float d = length(Lv); vec3 L = Lv / d;
    float fall = 1.0 / (1.0 + (d * d) / (lr[i] * lr[i]));
    float w = clamp((dot(N, L) + uWrap) / (1.0 + uWrap), 0.0, 1.0);
    w = w * w * (3.0 - 2.0 * w);                                         // soft gradient, no hard terminator
    diff += lc[i] * w * fall;
    vec3 H = normalize(L + V);
    spec += lc[i] * fall * pow(max(dot(N, H), 0.0), 36.0);
  }
  // rim: grazing normals on the key side
  float edge = pow(1.0 - max(dot(N, uFwd), 0.0), 2.2);
  float side = max(dot(normalize(N - uFwd * dot(N, uFwd) + 1e-4), uRimDir), 0.0);
  // Style target 5: warm gold on the side facing the key, cool navy-teal on the far side
  vec3 Lk = normalize(lp[0] - vW); float kw = smoothstep(-0.2, 0.6, dot(N, Lk));
  vec3 split = mix(vec3(0.94, 0.96, 1.02), vec3(1.03, 1.0, 0.96), kw);
  vec3 col = t.rgb * diff * mix(vec3(1.0), split, 1.0 - ink) + uSpec * spec * (1.0 - ink) * (0.3 + 0.7 * smoothstep(0.4, 0.9, dot(t.rgb, vec3(0.3333))))
    + uRim * edge * (0.35 + 0.65 * side) * (1.0 - ink);
  col = mix(col, uHaze, uHazeK);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

type Look = { tex: THREE.CanvasTexture; ntex: THREE.CanvasTexture; hands: HandsUnits; used: number };
/** frame stamp: drawings used in the current frame are never evicted (shared crowd caches) */
export const LAB_TICK = { n: 0 };
/** drawings shared by every actor with the same share key (crowds reuse a few outfits): bounded LRU, textures freed */
const SHARED = new Map<string, Map<string, Look>>();
export class LabActor {
  mesh: THREE.Mesh; mat: THREE.ShaderMaterial; o: Outfit; cache: Map<string, Look>; dist: THREE.MeshDistanceMaterial; depth: THREE.MeshDepthMaterial;
  res: number; limit: number;
  constructor(parent: THREE.Object3D, o: Outfit, opts: FrontOpts, lights: LabLight[], res = K, share?: string, limit = 24) {
    this.o = o; this.res = res; this.limit = limit;
    this.cache = share ? (SHARED.get(share) ?? SHARED.set(share, new Map()).get(share)!) : new Map();
    const first = this.look(opts);
    const L = [0, 1, 2].map((i) => lights[i] ?? { pos: new THREE.Vector3(), col: new THREE.Color(0), range: 1 });
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
      uniforms: {
        map: { value: first.tex }, nmap: { value: first.ntex },
        lp: { value: L.map((l) => l.pos) }, lc: { value: L.map((l) => new THREE.Vector3(l.col.r, l.col.g, l.col.b)) }, lr: { value: L.map((l) => l.range) },
        uRight: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uFwd: { value: new THREE.Vector3(0, 0, 1) },
        uAmb: { value: new THREE.Vector3(0.10, 0.12, 0.26) }, uRim: { value: new THREE.Vector3(1.6, 0.95, 0.45) }, uRimDir: { value: new THREE.Vector3(1, 0.3, 0).normalize() },
        uPull: { value: 0 }, uSpec: { value: 0.35 }, uWrap: { value: 0.35 }, uHaze: { value: new THREE.Vector3(0.05, 0.05, 0.12) }, uHazeK: { value: 0.0 },
      },
    });
    const geo = new THREE.PlaneGeometry(CW * SU, 1000 * SU); geo.translate(0, (975 - 500) * SU, 0); // soles at local y = 0
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.layers.set(NOINK);
    this.mesh.castShadow = true;
    this.dist = new THREE.MeshDistanceMaterial({ map: first.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.depth = new THREE.MeshDepthMaterial({ map: first.tex, alphaTest: 0.5, side: THREE.DoubleSide, depthPacking: THREE.RGBADepthPacking });
    this.mesh.customDistanceMaterial = this.dist; this.mesh.customDepthMaterial = this.depth;
    parent.add(this.mesh);
  }
  private look(opts: FrontOpts): Look {
    const key = JSON.stringify(opts, (k, v) => (typeof v === "function" ? undefined : v));
    let l = this.cache.get(key);
    if (l) { this.cache.delete(key); this.cache.set(key, l); }   // most recently used last
    if (!l) {
      // bounded cache: evict the least recently used drawing and FREE its GPU textures (Prison Jogger OOM rule)
      let guard = this.cache.size;
      while (this.cache.size >= this.limit && guard-- > 0) {
        const [k0, old] = this.cache.entries().next().value as [string, Look];
        if (old === this.cur || old.used >= LAB_TICK.n) { this.cache.delete(k0); this.cache.set(k0, old); continue; }
        this.cache.delete(k0); old.tex.dispose(); old.ntex.dispose();
      }
      const { cv, hands } = drawCard(this.o, opts, this.res), nv = pillow(cv, this.res);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
      const ntex = new THREE.CanvasTexture(nv); ntex.colorSpace = THREE.NoColorSpace;
      l = { tex, ntex, hands, used: 0 }; this.cache.set(key, l);
    }
    return l;
  }
  /** change the drawing (pose / expression / prop); cached per distinct pose */
  cur: Look | null = null;
  /** world position of a hand of the current pose (side l = screen left), pushed `dz` toward the camera */
  hand(side: "l" | "r", dz = 0.03) {
    const h = this.cur?.hands[side] ?? [300, 600];
    return this.mesh.localToWorld(new THREE.Vector3((h[0] - 300) * SU, (975 - h[1]) * SU, dz));
  }
  /** per-character defaults (Style target 6: three-quarter turn, a lean), merged under every pose */
  defaults: Partial<FrontOpts> = {};
  pose(o: FrontOpts) {
    const opts = { ...this.defaults, ...o, tilt: (o.tilt ?? 0) + (this.defaults.tilt ?? 0) };
    const l = this.look(opts); this.cur = l; l.used = LAB_TICK.n;
    this.mat.uniforms.map.value = l.tex; this.mat.uniforms.nmap.value = l.ntex;
    this.dist.map = l.tex; this.depth.map = l.tex;
  }
  /** the feet position as placed (face() tilts the card about its mid-height and moves the mesh pivot) */
  base = new THREE.Vector3();
  /** FULL billboard (rule, user 2026-11-06): the card turns to face the camera every frame, yaw AND pitch, about the
   *  middle of the drawn body, so it is never seen edge-on or at a steep angle (overhead / low shots). */
  /** put the feet at p (world) and face the camera */
  placeAt(p: THREE.Vector3, cam: THREE.Camera) { this.base.copy(p); this.mesh.position.copy(p); this.face(cam); }
  face(cam: THREE.Camera) {
    const p = this.mesh.position, c = cam.position, s = this.mesh.scale.y;
    const mid = new THREE.Vector3(this.base.x, this.base.y + 0.95 * s, this.base.z); void p;
    const d = new THREE.Vector3().subVectors(c, mid), yaw = Math.atan2(d.x, d.z), pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
    this.mesh.rotation.set(pitch, yaw, 0, "YXZ");
    const up = new THREE.Vector3(0, 1, 0).applyEuler(this.mesh.rotation);
    this.mesh.position.copy(mid).addScaledVector(up, -0.95 * s);
    this.mesh.updateMatrixWorld();
    const e = this.mesh.matrixWorld.elements;
    (this.mat.uniforms.uRight.value as THREE.Vector3).set(e[0], e[1], e[2]).normalize();
    (this.mat.uniforms.uUp.value as THREE.Vector3).set(e[4], e[5], e[6]).normalize();
    (this.mat.uniforms.uFwd.value as THREE.Vector3).set(e[8], e[9], e[10]).normalize();
  }
}
