// Style-lab character card: our own bean-head drawn by toon.ts, rendered with SOFT GRADIENT shading.
// A "pillow" normal map is built from the blurred silhouette (each round shape bulges toward the camera), and the
// card is lit by the scene's practical lights in the shader: wrapped diffuse (soft 3-tone falloff), a warm rim on
// the key side, a soft specular sheen on round parts, and a cool ambient fill. Ink stays near-black.
import * as THREE from "three";
import { Pen, bodyFront, Outfit, FrontOpts } from "./toon";
import { NOINK } from "./ink";

const SU = 0.00216; // metres per design unit (1000 units = 2.16 m), same as the videos
const K = 1.2;      // canvas px per design unit
export type LabLight = { pos: THREE.Vector3; col: THREE.Color; range: number };

const drawCard = (o: Outfit, opts: FrontOpts) => {
  const cv = document.createElement("canvas"); cv.width = 600 * K; cv.height = 1000 * K;
  const g = cv.getContext("2d")!; g.setTransform(K, 0, 0, K, 0, 0);
  bodyFront(new Pen(g), o, opts);
  return cv;
};
/** normal map from the silhouette: blur the alpha at two radii (big = body volume, small = rounded edges) */
const pillow = (src: HTMLCanvasElement) => {
  const w = src.width, h = src.height;
  const blur = (px: number) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d")!; g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0);
    return g.getImageData(0, 0, w, h).data;
  };
  const A = blur(46 * K), B = blur(12 * K);
  const out = document.createElement("canvas"); out.width = w; out.height = h;
  const og = out.getContext("2d")!, im = og.createImageData(w, h), d = im.data;
  const a = (x: number, y: number) => { x = Math.max(0, Math.min(w - 1, x)); y = Math.max(0, Math.min(h - 1, y)); const i = (y * w + x) * 4 + 3; return (0.65 * A[i] + 0.35 * B[i]) / 255; };
  const s = 3;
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
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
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
  vec3 col = t.rgb * diff + uSpec * spec * (1.0 - ink) * (0.3 + 0.7 * smoothstep(0.4, 0.9, dot(t.rgb, vec3(0.3333))))
    + uRim * edge * side * (1.0 - ink);
  col = mix(col, uHaze, uHazeK);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

type Look = { tex: THREE.CanvasTexture; ntex: THREE.CanvasTexture };
export class LabActor {
  /** the feet position as placed (face() tilts the card about its mid-height and moves the mesh pivot) */
  base = new THREE.Vector3();
  mesh: THREE.Mesh; mat: THREE.ShaderMaterial; o: Outfit; cache = new Map<string, Look>(); dist: THREE.MeshDistanceMaterial; depth: THREE.MeshDepthMaterial;
  constructor(parent: THREE.Object3D, o: Outfit, opts: FrontOpts, lights: LabLight[]) {
    this.o = o;
    const first = this.look(opts);
    const L = [0, 1, 2].map((i) => lights[i] ?? { pos: new THREE.Vector3(), col: new THREE.Color(0), range: 1 });
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
      uniforms: {
        map: { value: first.tex }, nmap: { value: first.ntex },
        lp: { value: L.map((l) => l.pos) }, lc: { value: L.map((l) => new THREE.Vector3(l.col.r, l.col.g, l.col.b)) }, lr: { value: L.map((l) => l.range) },
        uRight: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uFwd: { value: new THREE.Vector3(0, 0, 1) },
        uAmb: { value: new THREE.Vector3(0.10, 0.12, 0.26) }, uRim: { value: new THREE.Vector3(1.6, 0.95, 0.45) }, uRimDir: { value: new THREE.Vector3(1, 0.3, 0).normalize() },
        uSpec: { value: 0.35 }, uWrap: { value: 0.35 }, uHaze: { value: new THREE.Vector3(0.05, 0.05, 0.12) }, uHazeK: { value: 0.0 },
      },
    });
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU); geo.translate(0, (975 - 500) * SU, 0); // soles at local y = 0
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
      // bounded cache: evict the least recently used drawings and FREE their GPU textures (an unbounded cache ran the
      // renderer out of graphics memory -> blank / white frames and black, untextured ground)
      while (this.cache.size >= 24) {
        const [k0, old] = this.cache.entries().next().value as [string, Look];
        this.cache.delete(k0); old.tex.dispose(); old.ntex.dispose();
      }
      const cv = drawCard(this.o, opts), nv = pillow(cv);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
      const ntex = new THREE.CanvasTexture(nv); ntex.colorSpace = THREE.NoColorSpace;
      l = { tex, ntex }; this.cache.set(key, l);
    }
    return l;
  }
  /** change the drawing (pose / expression / prop); cached per distinct pose */
  pose(opts: FrontOpts) {
    const l = this.look(opts);
    this.mat.uniforms.map.value = l.tex; this.mat.uniforms.nmap.value = l.ntex;
    this.dist.map = l.tex; this.depth.map = l.tex;
  }
  /** FULL billboard (rule, user 2026-11-06): the card turns to face the camera every frame, yaw AND pitch, about the
   *  middle of the drawn body, so it is never seen edge-on or at a steep angle (shafts, overhead shots). */
  face(cam: THREE.Camera) {
    const p = this.mesh.position, c = cam.position, s = this.mesh.scale.y;
    // turn about the card's mid-height point (0.95 m up), keeping the feet where they were when seen level
    const mid = new THREE.Vector3(p.x, this.base.y + 0.95 * s, p.z);
    const d = new THREE.Vector3().subVectors(c, mid), yaw = Math.atan2(d.x, d.z), pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
    this.mesh.rotation.set(pitch, yaw, 0, "YXZ");
    // the pivot is the soles (local y = 0): place them so the mid-point stays at `mid`
    const up = new THREE.Vector3(0, 1, 0).applyEuler(this.mesh.rotation);
    this.mesh.position.copy(mid).addScaledVector(up, -0.95 * s);
    this.mesh.updateMatrixWorld();
    const e = this.mesh.matrixWorld.elements;
    (this.mat.uniforms.uRight.value as THREE.Vector3).set(e[0], e[1], e[2]).normalize();
    (this.mat.uniforms.uUp.value as THREE.Vector3).set(e[4], e[5], e[6]).normalize();
    (this.mat.uniforms.uFwd.value as THREE.Vector3).set(e[8], e[9], e[10]).normalize();
  }
}
