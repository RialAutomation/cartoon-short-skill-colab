// The Disney Frogman - hand-built sets (warm storybook night look, Teleport Heist renderer). Units: metres, +y up.
// - makeLake: the dark lake (mirror reflections of every warm light, broken up by soft moving ripples) + far shore hills
//   with tiny warm lights. makeStars: painted night starfield for the kit sky.
// - makeSteamboat: a white stern-wheel riverboat restaurant (hull with a red boot stripe + gold trim, two decks of warm lit
//   arched windows, white posts + rails, gingerbread fascia, pilot house, two black smokestacks with gold crowns, red stern
//   paddle wheel, string lights looping from the stacks and along every deck edge, deck lanterns, the office door + security
//   camera on the lake-side promenade (the BACK DECK), crates at the stern end of it).
// - makeShore: the wooden dock, the shore, the EMPTY parking lot (painted bays, wheel stops, dim lamp posts), palms.
// - makeOffice: the manager's office (wood panelling, portholes, beams, rug, desk with a brass desk lamp + cash being
//   counted, the heavy open safe full of real banded $20 stacks, wall clock, filing cabinet, door).
// - makeUnderwater: the lake from below (warm lights glowing through the rippling surface, god rays, bubbles).
// - props: makeDryBag (black dive bag), makeTank (yellow air tank), makeFin, makeSecCam, makeSplash.
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { V, std, mesh, roundedBox, glow, signTex, rnd, lathe, tube, pool } from "./world";
import type { Tex } from "./world";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
const uvScale = (g: THREE.BufferGeometry, sx: number, sy = sx) => { const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return g; };
const box = (w: number, h: number, d: number, m: THREE.Material, r = 0.03) => mesh(r > 0 ? roundedBox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), 2) : new THREE.BoxGeometry(w, h, d), m);
export const WARM = "#ffbe6a";

// =============================================================== textures
export const frogTex = () => {
  // white painted riverboat siding: soft horizontal boards, faint grime at the bottom
  const siding = signTex(512, 512, (x, w, h) => { x.fillStyle = "#efe6d6"; x.fillRect(0, 0, w, h); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(150,130,100,${0.18 + r() * 0.08})`; x.fillRect(0, i * 32 + 28, w, 4); x.fillStyle = "rgba(255,255,250,0.35)"; x.fillRect(0, i * 32, w, 3); }
    for (let i = 0; i < 60; i++) { const px = r() * w, py = r() * h, rr = 20 + r() * 60; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, r() > 0.5 ? "rgba(220,205,180,0.25)" : "rgba(255,252,244,0.25)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } });
  // deck planks (warm honey wood, running along the boat)
  const deck = signTex(512, 512, (x, w, h) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const pal = ["#a8784a", "#9c6c40", "#b4845a", "#946238"];
    for (let i = 0; i < 8; i++) { x.fillStyle = pal[Math.floor(r() * 4)]; x.fillRect(0, i * 64, w, 64); for (let k = 0; k < 10; k++) { x.strokeStyle = `rgba(70,40,20,${0.1 + r() * 0.12})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const o = i * 64 + r() * 64; x.moveTo(0, o); x.bezierCurveTo(w * 0.3, o + 4, w * 0.6, o - 4, w, o); x.stroke(); }
      x.fillStyle = "rgba(40,22,10,0.7)"; x.fillRect(0, i * 64 + 60, w, 5); x.fillStyle = "rgba(40,22,10,0.55)"; x.fillRect(r() * w, i * 64, 4, 64); } });
  deck.wrapS = deck.wrapT = THREE.RepeatWrapping;
  // warm lit arched window (interior glow, mullions, curtains, a hint of a hanging lamp)
  const win = signTex(256, 512, (x, w, h) => { x.fillStyle = "#2a1a10"; x.fillRect(0, 0, w, h);
    const arch = () => { x.beginPath(); x.moveTo(24, h - 20); x.lineTo(24, 130); x.arc(w / 2, 130, w / 2 - 24, Math.PI, 0); x.lineTo(w - 24, h - 20); x.closePath(); };
    arch(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffd890"); g.addColorStop(0.5, "#ffb860"); g.addColorStop(1, "#e88a40"); x.fillStyle = g; x.fill();
    x.save(); arch(); x.clip(); const rg = x.createRadialGradient(w / 2, 170, 4, w / 2, 170, 120); rg.addColorStop(0, "rgba(255,250,220,0.95)"); rg.addColorStop(1, "rgba(255,220,150,0)"); x.fillStyle = rg; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(150,40,30,0.85)"; x.fillRect(24, 110, 34, h); x.fillRect(w - 58, 110, 34, h);   // red velvet curtains at the sides
    x.fillStyle = "rgba(90,40,20,0.45)"; x.fillRect(24, h - 150, w - 48, 130);                           // tables + diners' silhouettes low
    x.restore();
    x.strokeStyle = "#f4ece0"; x.lineWidth = 14; arch(); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(w / 2, 40); x.lineTo(w / 2, h - 20); x.moveTo(24, 260); x.lineTo(w - 24, 260); x.moveTo(24, 380); x.lineTo(w - 24, 380); x.stroke(); });
  const winE = signTex(256, 512, (x, w, h) => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.beginPath(); x.moveTo(24, h - 20); x.lineTo(24, 130); x.arc(w / 2, 130, w / 2 - 24, Math.PI, 0); x.lineTo(w - 24, h - 20); x.closePath();
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffd890"); g.addColorStop(1, "#c86a28"); x.fillStyle = g; x.fill(); x.fillStyle = "#000"; x.fillRect(w / 2 - 4, 40, 8, h); x.fillRect(0, 256, w, 8); x.fillRect(0, 376, w, 8); });
  // gingerbread fascia (scalloped white trim with round cut-outs; alpha)
  const ginger = signTex(512, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "#f6efe2"; x.fillRect(0, 0, w, 22);
    for (let i = 0; i < 8; i++) { const cx = i * 64 + 32; x.beginPath(); x.arc(cx, 22, 30, 0, Math.PI); x.fill(); } x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 64 + 32, 30, 9, 0, 7); x.fill(); x.beginPath(); x.arc(i * 64, 12, 4, 0, 7); x.fill(); } x.globalCompositeOperation = "source-over";
    x.fillStyle = "#d8b860"; x.fillRect(0, 0, w, 5); });
  // wood panelling (office): vertical tongue-and-groove in warm walnut + a wainscot
  const panel = signTex(512, 512, (x, w, h) => { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const pal = ["#7a4a2a", "#84522e", "#6e4226", "#8a5a34"];
    for (let i = 0; i < 6; i++) { x.fillStyle = pal[Math.floor(r() * 4)]; x.fillRect(i * 86, 0, 86, h); for (let k = 0; k < 9; k++) { x.strokeStyle = `rgba(40,20,8,${0.12 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; x.beginPath(); const o = i * 86 + r() * 86; x.moveTo(o, 0); x.bezierCurveTo(o + 6, h * 0.3, o - 6, h * 0.6, o + 3, h); x.stroke(); }
      x.fillStyle = "rgba(30,14,6,0.75)"; x.fillRect(i * 86, 0, 5, h); x.fillStyle = "rgba(255,210,160,0.12)"; x.fillRect(i * 86 + 5, 0, 4, h); } });
  panel.wrapS = panel.wrapT = THREE.RepeatWrapping;
  // patterned rug (deep red + navy + gold border)
  const rug = signTex(512, 384, (x, w, h) => { x.fillStyle = "#7a2a24"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8b060"; x.lineWidth = 10; x.strokeRect(18, 18, w - 36, h - 36); x.strokeStyle = "#24304e"; x.lineWidth = 18; x.strokeRect(40, 40, w - 80, h - 80);
    x.fillStyle = "#24304e"; x.beginPath(); x.ellipse(w / 2, h / 2, 110, 80, 0, 0, 7); x.fill(); x.strokeStyle = "#d8b060"; x.lineWidth = 6; x.stroke(); x.fillStyle = "#c86a40"; x.beginPath(); x.ellipse(w / 2, h / 2, 50, 36, 0, 0, 7); x.fill();
    for (let i = 0; i < 10; i++) { x.fillStyle = "#d8b060"; x.beginPath(); x.arc(70 + i * 41, 70, 6, 0, 7); x.fill(); x.beginPath(); x.arc(70 + i * 41, h - 70, 6, 0, 7); x.fill(); } });
  // asphalt (parking lot) + painted lines are separate meshes
  const asph = signTex(512, 512, (x, w, h) => { x.fillStyle = "#56565c"; x.fillRect(0, 0, w, h); let s = 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5000; i++) { x.fillStyle = r() > 0.5 ? "rgba(90,90,96,0.5)" : "rgba(20,20,24,0.5)"; x.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < 30; i++) { const px = r() * w, py = r() * h, rr = 30 + r() * 80; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, "rgba(20,20,22,0.25)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } });
  asph.wrapS = asph.wrapT = THREE.RepeatWrapping;
  const grass = signTex(512, 512, (x, w, h) => { x.fillStyle = "#2c3a22"; x.fillRect(0, 0, w, h); let s = 17; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4000; i++) { x.strokeStyle = r() > 0.5 ? "rgba(70,96,50,0.6)" : "rgba(20,30,14,0.5)"; x.lineWidth = 2; const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 8); x.stroke(); } });
  grass.wrapS = grass.wrapT = THREE.RepeatWrapping;
  // round wall clock face (cream, numerals, minute ticks)
  const clockF = signTex(512, 512, (x, w, h) => { x.fillStyle = "#f4ead2"; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); const g = x.createRadialGradient(256, 230, 20, 256, 256, 250); g.addColorStop(0, "rgba(255,255,240,0.5)"); g.addColorStop(1, "rgba(160,130,80,0.25)"); x.fillStyle = g; x.fill();
    x.fillStyle = "#2a2018"; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; x.save(); x.translate(256, 256); x.rotate(a); x.fillRect(-(i % 5 ? 2 : 5), -232, i % 5 ? 4 : 10, i % 5 ? 14 : 28); x.restore(); }
    x.font = "bold 62px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillText(String(i), 256 + Math.sin(a) * 170, 256 - Math.cos(a) * 170); } });
  // night view through a porthole (dark lake, far warm lights)
  const port = signTex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0c1430"); g.addColorStop(0.55, "#1a2448"); g.addColorStop(0.58, "#0a1020"); g.addColorStop(1, "#05080f"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    let s = 19; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,${190 + r() * 50},110,${0.6 + r() * 0.4})`; const px = r() * w, py = 140 + r() * 8; x.fillRect(px, py, 2 + r() * 3, 2); x.fillStyle = "rgba(255,190,100,0.25)"; x.fillRect(px, py + 10, 2, 10 + r() * 30); }
    for (let i = 0; i < 50; i++) { x.fillStyle = "rgba(255,255,240,0.8)"; x.fillRect(r() * w, r() * 120, 1.5, 1.5); } });
  return { siding, deck, win, winE, ginger, panel, rug, asph, grass, clockF, port };
};
export type FT = ReturnType<typeof frogTex>;

// =============================================================== the lake (mirror + ripples) and the far shore
export const makeLake = (size = 900) => {
  const geo = new THREE.PlaneGeometry(size, size);
  const shader = {
    name: "LakeShader",
    uniforms: { color: { value: new THREE.Color(0x7f7f7f) }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uRip: { value: 1 },
      uRings: { value: [new THREE.Vector4(0, 0, -99, 0), new THREE.Vector4(0, 0, -99, 0)] }, uT: { value: 0 } },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){ vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse; uniform float uTime, uRip, uT; uniform vec3 uCam; uniform vec4 uRings[2]; varying vec4 vUv; varying vec3 vW;
      #include <logdepthbuf_pars_fragment>
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p = vW.xz; float d = length(vW - uCam);
        // soft wind ripples: two moving noise layers (scaled down with distance so far water stays calm, no shimmer)
        float fade = 1.0 / (1.0 + d * 0.035);
        vec2 r = vec2(n2(p * vec2(0.9, 2.2) + vec2(uTime * 0.25, 0.0)) - 0.5, n2(p * vec2(1.6, 0.8) - vec2(0.0, uTime * 0.3)) - 0.5);
        // splash rings (x, z, start time, strength)
        float ring = 0.0;
        for (int i = 0; i < 2; i++) { vec4 R = uRings[i]; float a = uT - R.z; if (a > 0.0 && a < 3.0) { float dd = length(p - R.xy); float rr = a * 1.6; float w = exp(-pow((dd - rr) * 3.0, 2.0)) * R.w * (1.0 - a / 3.0);
            float w2 = exp(-pow((dd - rr * 0.6) * 3.5, 2.0)) * R.w * 0.6 * (1.0 - a / 3.0); ring += w + w2; } }
        vec2 off = r * vec2(0.012, 0.05) * uRip * fade + vec2(0.0, ring * 0.03);
        vec4 c = texture2DProj(tDiffuse, vec4(vUv.xy + off * vUv.w, vUv.zw));
        vec3 base = vec3(0.012, 0.022, 0.05);
        float fres = 0.55 + 0.35 * smoothstep(4.0, 60.0, d);
        vec3 col = base + c.rgb * fres * vec3(1.0, 0.95, 0.88);
        col += vec3(0.05, 0.07, 0.11) * (r.x + 0.5) * fade * 0.25 + vec3(0.9, 0.85, 0.75) * ring * 0.08;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  };
  const refl = new Reflector(geo, { textureWidth: 540, textureHeight: 960, clipBias: 0.003, shader: shader as unknown as THREE.ShaderMaterialParameters & { name: string } } as ConstructorParameters<typeof Reflector>[1]);
  refl.rotation.x = -Math.PI / 2; refl.position.y = 0;
  const mat = refl.material as THREE.ShaderMaterial;
  return { mesh: refl, mat };
};

/** far shore: dark rolling tree-line hills all round the lake with tiny warm windows + lamp lights (Points) */
export const makeFarShore = () => {
  const g = new THREE.Group(); const hillM = std({ color: "#0e1410", roughness: 1 });
  const pts: number[] = [], cols: number[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, R = 170 + 25 * rnd(i * 3);
    const h = mesh(new THREE.SphereGeometry(30 + 20 * rnd(i * 5), 16, 10), hillM, false); h.scale.set(1.4, 0.32 + 0.15 * rnd(i * 7), 1); h.position.set(Math.cos(a) * R, -2, Math.sin(a) * R); h.lookAt(0, -2, 0); g.add(h);
    for (let k = 0; k < 14; k++) { const aa = a + (rnd(i * 31 + k) - 0.5) * 0.15, rr = R - 18 - 10 * rnd(i * 17 + k); pts.push(Math.cos(aa) * rr, 0.6 + 4 * rnd(i * 13 + k) * rnd(k), Math.sin(aa) * rr); const w = 0.6 + 0.4 * rnd(k * 9 + i); cols.push(1.0 * w, 0.72 * w, 0.4 * w); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const tex = glowDot(); const P = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.6, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }));
  g.add(P); return g;
};
let DOT: THREE.Texture | null = null;
const glowDot = () => { if (DOT) return DOT; DOT = signTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,0.8)"); g.addColorStop(0.6, "rgba(255,255,255,0.15)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }); return DOT; };

// =============================================================== string lights (bulbs + halos along sagging strands)
export const makeStrings = (strands: [THREE.Vector3, THREE.Vector3, number][], spacing = 0.45) => {
  const g = new THREE.Group(); const pos: THREE.Vector3[] = []; const wire: THREE.Vector3[][] = [];
  for (const [a, b, sag] of strands) { const L = a.distanceTo(b), n = Math.max(2, Math.round(L / spacing)); const line: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); line.push(p); if (i > 0 && i < n) pos.push(p.clone().add(V(0, -0.05, 0))); } wire.push(line); }
  const wm = std({ color: "#1a1612", roughness: 0.8 });
  for (const l of wire) g.add(tube(l, 0.008, wm, Math.max(8, l.length * 2), 4));
  const bulbM = new THREE.MeshBasicMaterial({ color: "#ffe2a0", toneMapped: false });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), bulbM, pos.length); const m = new THREE.Matrix4(); pos.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); }); g.add(im);
  const geo = new THREE.BufferGeometry().setFromPoints(pos);
  const halo = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.55, map: glowDot(), color: new THREE.Color("#ffb04a").multiplyScalar(0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }));
  g.add(halo); return { g, pos, halo };
};

// =============================================================== the steamboat restaurant
export const BOAT = { stern: -12, bow: 13, half: 4.2, deck: 1.2, d2: 4.1, d3: 6.3, cabZ: 3.0, wheelX: -14.4 };
export const OFFICE_DOOR = V(7.7, BOAT.deck, BOAT.cabZ + 0.02);    // the office door on the dock-side promenade (bow end)
export const SECCAM = V(6.75, 3.3, BOAT.cabZ + 0.05);               // on the wood-panelled wall beside the door
export const CRATES = V(11.6, BOAT.deck, 5.15);                     // on the dock near its end (boat side of the dock)
export const DOCK_END = 11.95;                                      // the dock ends here (he dives off it)
export const BOW_PORT = V(8.43, 2.65, 1.4);                         // brass porthole on the bow end wall (the camera flies in through it)
export const GATE = [4.6, 12.6];   // the open loading gate in the back-deck rail (x range): no rail crosses him there
const hullOutline = (inset = 0) => { const s = new THREE.Shape(); const H = BOAT.half - inset, st = BOAT.stern + inset, bw = BOAT.bow - inset * 1.6;
  s.moveTo(st, -H); s.lineTo(7.5, -H); s.bezierCurveTo(10.5, -H, bw, -1.6, bw, 0); s.bezierCurveTo(bw, 1.6, 10.5, H, 7.5, H); s.lineTo(st, H); s.lineTo(st, -H); return s; };
const outlinePts = (inset: number, n = 80) => hullOutline(inset).getSpacedPoints(n).map((p) => V(p.x, 0, -p.y));
export const makeSteamboat = (T: Tex, F: FT, env: THREE.Texture | null) => {
  const g = new THREE.Group();
  const white = std({ map: rep(F.siding, 3, 1), color: "#fbf4e8", roughness: 0.7, envMap: env, envMapIntensity: 0.15 });
  const whitePl = std({ color: "#f6efe2", roughness: 0.65, envMap: env, envMapIntensity: 0.15 });
  const red = std({ color: "#8e2a24", roughness: 0.6 }), gold = std({ color: "#d4a24e", roughness: 0.42, metalness: 0.5, envMap: env, envMapIntensity: 0.4 }), black = std({ color: "#1a1a1e", roughness: 0.55 });
  const deckM = std({ map: F.deck, color: "#ffffff", roughness: 0.75 });
  const extr = (inset: number, y0: number, h: number, m: THREE.Material, bevel = 0.08) => { const geo = new THREE.ExtrudeGeometry(hullOutline(inset), { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24 });
    const x = mesh(geo, m); x.rotation.x = -Math.PI / 2; x.position.y = y0; return x; };
  // hull: dark red below the boot line, white topsides, gold rub rail
  g.add(extr(0.1, -0.7, 0.85, red)); g.add(extr(0, 0.15, 0.95, std({ color: "#f4ecdc", roughness: 0.62, envMap: env, envMapIntensity: 0.15 })));
  { const rail = tube(outlinePts(-0.06, 120), 0.07, gold, 240, 6); rail.position.y = 1.08; g.add(rail); const r2 = tube(outlinePts(-0.04, 120), 0.045, std({ color: "#2a3a5a", roughness: 0.5 }), 240, 6); r2.position.y = 0.42; g.add(r2); }
  // main deck floor
  { const geo = new THREE.ShapeGeometry(hullOutline(0.02), 24); uvScale(geo, 0.5, 0.5); const d = mesh(geo, deckM, false); d.rotation.x = -Math.PI / 2; d.position.y = BOAT.deck + 0.005; g.add(d); }
  // ---- deck 1 cabin (the dining room) with tall warm arched windows all round
  const winM = new THREE.MeshStandardMaterial({ map: F.win, emissiveMap: F.winE, emissive: new THREE.Color("#ffb860"), emissiveIntensity: 1.5, roughness: 0.4 });
  const cab = (x0: number, x1: number, z: number, y0: number, h: number, wins: boolean, winH = 1.9, step = 1.5) => {
    const c = new THREE.Group(); const w = x1 - x0;
    const body = box(w, h, 2 * z, white, 0.06); uvScale(body.geometry, w / 3, h / 2.6); body.position.set((x0 + x1) / 2, y0 + h / 2, 0); c.add(body);
    const cap = box(w + 0.16, 0.12, 2 * z + 0.16, whitePl, 0.04); cap.position.set((x0 + x1) / 2, y0 + h - 0.02, 0); c.add(cap);
    const base = box(w + 0.1, 0.16, 2 * z + 0.1, std({ color: "#c8b8a0" }), 0.03); base.position.set((x0 + x1) / 2, y0 + 0.08, 0); c.add(base);
    if (wins) for (const sd of [-1, 1]) for (let x = x0 + step * 0.75; x < x1 - step * 0.4; x += step) {
      const wv = mesh(new THREE.PlaneGeometry(0.85, winH), winM, false); wv.position.set(x, y0 + 0.35 + winH / 2, sd * (z + 0.012)); if (sd < 0) wv.rotation.y = Math.PI; c.add(wv);
      const sill = box(1.0, 0.07, 0.1, whitePl, 0.02); sill.position.set(x, y0 + 0.32, sd * (z + 0.05)); c.add(sill);
      const hood = box(1.0, 0.1, 0.12, whitePl, 0.03); hood.position.set(x, y0 + 0.4 + winH, sd * (z + 0.06)); c.add(hood); }
    return c; };
  g.add(cab(-10.0, 8.4, BOAT.cabZ, BOAT.deck, BOAT.d2 - BOAT.deck - 0.05, true));
  // bow end wall windows (two) + stern end wall windows
  for (const [x, ry] of [[8.42, Math.PI / 2], [-10.02, -Math.PI / 2]] as [number, number][]) for (const z of [-1.4, 1.4]) { if (x > 0 && z > 0) continue; const wv = mesh(new THREE.PlaneGeometry(0.85, 1.9), winM, false); wv.position.set(x, BOAT.deck + 1.3, z); wv.rotation.y = ry; g.add(wv); }
  // deck-2 floor slab (overhangs the promenade) + gingerbread fascia + white posts holding it
  const slab = (inset: number, y: number) => { const s = extr(inset, y, 0.14, whitePl, 0.03); g.add(s);
    const pts = outlinePts(inset - 0.02, 140); const fasc: number[] = [], uvs: number[] = []; let acc = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (i) acc += p.distanceTo(pts[i - 1]); fasc.push(p.x, y + 0.02, p.z, p.x, y - 0.36, p.z); uvs.push(acc / 2.4, 1, acc / 2.4, 0); }
    const idx: number[] = []; for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fasc, 3)); fg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); fg.setIndex(idx); fg.computeVertexNormals();
    const gt = F.ginger.clone(); gt.wrapS = THREE.RepeatWrapping; gt.needsUpdate = true;
    const fm = mesh(fg, std({ map: gt, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, emissive: new THREE.Color("#a07040"), emissiveIntensity: 0.6 }), false); g.add(fm); };
  slab(0.05, BOAT.d2 - 0.06);
  const postM = whitePl;
  const posts = (inset: number, y0: number, h: number, every: number) => { const pts = outlinePts(inset, 400); let acc = 99; for (let i = 0; i < pts.length; i++) { if (i) acc += pts[i].distanceTo(pts[i - 1]); if (acc < every) continue; acc = 0;
    if (pts[i].z > 3.0 && pts[i].x > GATE[0] - 0.4 && pts[i].x < GATE[1] + 0.4) continue;   // no posts in the open back-deck gate stretch
    const p = mesh(new THREE.CylinderGeometry(0.06, 0.07, h, 10), postM); p.position.set(pts[i].x, y0 + h / 2, pts[i].z); g.add(p);
    const brk = box(0.06, 0.32, 0.32, postM, 0.01); brk.position.set(pts[i].x, y0 + h - 0.22, pts[i].z); brk.lookAt(0, y0 + h - 0.22, 0); g.add(brk); } };
  posts(0.32, BOAT.deck, BOAT.d2 - BOAT.deck - 0.06, 2.2);
  // railings (posts + top rail + mid rail; thick, no fine balusters)
  const rails = (inset: number, y0: number, skip?: (p: THREE.Vector3) => boolean) => { const pts = outlinePts(inset, 300).filter((p) => !skip || !skip(p));
    let seg: THREE.Vector3[] = []; const segs: THREE.Vector3[][] = []; for (let i = 0; i < pts.length; i++) { if (i && pts[i].distanceTo(pts[i - 1]) > 0.6) { segs.push(seg); seg = []; } seg.push(pts[i]); } segs.push(seg);
    for (const s of segs) { if (s.length < 2) continue; for (const [yy, r] of [[0.95, 0.04], [0.5, 0.025]] as [number, number][]) g.add(tube(s.map((p) => p.clone().setY(y0 + yy)), r, whitePl, s.length, 6));
      let acc = 99; for (let i = 0; i < s.length; i++) { if (i) acc += s[i].distanceTo(s[i - 1]); if (acc < 0.55) continue; acc = 0; const p = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.95, 6), whitePl); p.position.set(s[i].x, y0 + 0.475, s[i].z); g.add(p); } } };
  rails(0.18, BOAT.deck, (p) => p.x < BOAT.stern + 0.3 || (p.z > 3.5 && p.x > GATE[0] && p.x < GATE[1]));   // gaps = gangway to the dock + the open LOADING GATE on the back deck
  { const kb = box(GATE[1] - GATE[0], 0.1, 0.08, std({ color: "#8a6440", roughness: 0.7 }), 0.02); kb.position.set((GATE[0] + GATE[1]) / 2, BOAT.deck + 0.05, BOAT.half - 0.2); g.add(kb);
    for (const x of GATE) { const p = mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.1, 10), gold); p.position.set(x, BOAT.deck + 0.55, BOAT.half - 0.2); g.add(p); const b = mesh(new THREE.SphereGeometry(0.09, 10, 8), gold); b.position.set(x, BOAT.deck + 1.13, BOAT.half - 0.2); g.add(b); } }
  rails(0.18, BOAT.d2 + 0.08);
  // ---- deck 2 cabin, roof, pilot house
  g.add(cab(-7.5, 5.2, 2.3, BOAT.d2 + 0.08, BOAT.d3 - BOAT.d2 - 0.08, true, 1.4, 1.35));
  { const r = box(13.6, 0.14, 5.4, whitePl, 0.04); r.position.set(-1.15, BOAT.d3 + 0.06, 0); g.add(r); }
  { const ph = cab(1.4, 4.1, 1.25, BOAT.d3 + 0.13, 1.55, false); g.add(ph);
    for (const sd of [-1, 1]) for (const x of [2.1, 3.4]) { const wv = mesh(new THREE.PlaneGeometry(0.9, 0.8), winM, false); wv.position.set(x, BOAT.d3 + 0.95, sd * 1.262); if (sd < 0) wv.rotation.y = Math.PI; ph.add(wv); }
    const wv = mesh(new THREE.PlaneGeometry(1.8, 0.8), winM, false); wv.position.set(4.112, BOAT.d3 + 0.95, 0); wv.rotation.y = Math.PI / 2; ph.add(wv);
    const roof = mesh(lathe([[0, 0.38], [1.0, 0.3], [1.9, 0.12], [2.0, 0.0], [0, 0]], 24), whitePl); roof.scale.set(0.85, 1, 0.82); roof.position.set(2.75, BOAT.d3 + 1.68, 0); g.add(roof);
    const ball = mesh(new THREE.SphereGeometry(0.14, 14, 10), gold); ball.position.set(2.75, BOAT.d3 + 2.1, 0); g.add(ball); }
  // ---- two tall black smokestacks with gold crowns
  const stacks: THREE.Vector3[] = [];
  for (const sd of [-1, 1]) { const x = 6.3, z = sd * 1.75, y0 = BOAT.d2 + 0.08, h = 8.0;
    const s = mesh(new THREE.CylinderGeometry(0.36, 0.4, h, 20), black); s.position.set(x, y0 + h / 2, z); g.add(s);
    const crown = mesh(lathe([[0.36, 0], [0.42, 0.12], [0.62, 0.55], [0.7, 0.7], [0.64, 0.74], [0.4, 0.3], [0.33, 0.3]], 24), black); crown.position.set(x, y0 + h, z); g.add(crown);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const f = mesh(new THREE.ConeGeometry(0.08, 0.32, 6), gold); f.position.set(x + Math.cos(a) * 0.66, y0 + h + 0.86, z + Math.sin(a) * 0.66); g.add(f); }
    const band = mesh(new THREE.TorusGeometry(0.41, 0.04, 6, 24), gold); band.rotation.x = Math.PI / 2; band.position.set(x, y0 + h - 0.6, z); g.add(band);
    stacks.push(V(x, y0 + h + 0.2, z)); }
  { const bar = tube([stacks[0], stacks[1]], 0.035, gold, 4, 6); g.add(bar); }
  // jack staff + flag pole at the bow (no flag text)
  { const p = mesh(new THREE.CylinderGeometry(0.04, 0.05, 4.2, 8), whitePl); p.position.set(12.0, BOAT.deck + 2.1, 0); g.add(p); const b = mesh(new THREE.SphereGeometry(0.09, 10, 8), gold); b.position.set(12.0, BOAT.deck + 4.25, 0); g.add(b); }
  // ---- the red stern paddle wheel
  const wheel = new THREE.Group(); wheel.position.set(BOAT.wheelX, 1.25, 0); g.add(wheel);
  { const R = 2.6, Wz = 2.7, redW = std({ color: "#b43a2c", roughness: 0.55 });
    for (const sd of [-1, 1]) { const rim = mesh(new THREE.TorusGeometry(R, 0.07, 8, 48), redW); rim.position.z = sd * Wz; wheel.add(rim); const rim2 = mesh(new THREE.TorusGeometry(R * 0.55, 0.05, 8, 36), redW); rim2.position.z = sd * Wz; wheel.add(rim2);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const sp = box(0.08, R, 0.08, redW, 0.01); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, sd * Wz); sp.rotation.z = a - Math.PI / 2; wheel.add(sp); } }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const pd = box(0.7, 0.07, 2 * Wz + 0.1, std({ color: "#8a3428", roughness: 0.7 }), 0.02); pd.position.set(Math.cos(a) * (R - 0.32), Math.sin(a) * (R - 0.32), 0); pd.rotation.z = a + Math.PI / 2; wheel.add(pd); }
    const ax = mesh(new THREE.CylinderGeometry(0.16, 0.16, 2 * Wz + 0.8, 14), black); ax.rotation.x = Math.PI / 2; wheel.add(ax);
    for (const sd of [-1, 1]) { const arm = box(2.6, 0.22, 0.22, whitePl, 0.03); arm.position.set(BOAT.wheelX + 1.3, 1.35, sd * (Wz + 0.4)); g.add(arm);
      const arm2 = box(0.22, 4.8, 0.22, whitePl, 0.03); arm2.position.set(BOAT.stern - 0.2, 2.7, sd * (Wz + 0.4)); arm2.rotation.z = 0.38; g.add(arm2); } }
  // ---- deck lanterns on the posts (lit at night) + warm light pools on the promenade
  const lanterns: THREE.Object3D[] = [];
  const lantern = () => { const l = new THREE.Group(); const glass = new THREE.MeshStandardMaterial({ color: "#ffe0a0", emissive: new THREE.Color("#ffb050"), emissiveIntensity: 2.0, roughness: 0.3 });
    const body = mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.24, 6), glass, false); body.position.y = -0.18; l.add(body);
    const cap = mesh(new THREE.ConeGeometry(0.14, 0.12, 6), black, false); cap.position.y = -0.02; l.add(cap); const bot = mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.05, 6), black, false); bot.position.y = -0.32; l.add(bot);
    const h = glow(WARM, 1.0, 0.8); h.position.y = -0.18; l.add(h); return l; };
  for (const x of [-9.0, -7.2, -4.4, -2.2, 0.3, 2.6, 4.6, 5.7]) for (const sd of [-1, 1]) { const l = lantern(); l.position.set(x, BOAT.d2 - 0.42, sd * (BOAT.cabZ + 0.04)); g.add(l); lanterns.push(l);
    const pl = pool(1.4, "#ffb060", 0.42); pl.position.set(x, BOAT.deck + 0.012, sd * (BOAT.cabZ + 0.6)); g.add(pl); }
  // ---- string lights: stack tops down to the bow and to the stern, plus scalloped strands along deck 2's rail and deck 1's posts
  const S: [THREE.Vector3, THREE.Vector3, number][] = [];
  const mid = stacks[0].clone().lerp(stacks[1], 0.5);
  S.push([mid, V(12.0, BOAT.deck + 4.2, 0), 0.6], [mid, V(BOAT.stern + 0.2, BOAT.d3 + 0.2, 0), 1.0]);
  for (const sd of [-1, 1]) { const pts = outlinePts(0.12, 400).filter((p) => Math.sign(p.z) === sd && Math.abs(p.z) > 3.6).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < pts.length; i += 26) { const a = pts[i], b = pts[Math.min(pts.length - 1, i + 26)]; S.push([a.clone().setY(BOAT.d2 + 1.12), b.clone().setY(BOAT.d2 + 1.12), 0.22]); S.push([a.clone().setY(BOAT.d2 - 0.42), b.clone().setY(BOAT.d2 - 0.42), 0.18]); } }
  const strings = makeStrings(S, 0.42); g.add(strings.g);
  // ---- the lake-side promenade (BACK DECK): the office door, the security camera above it, crates at the stern end
  const door = new THREE.Group(); door.position.copy(OFFICE_DOOR); door.rotation.y = Math.PI; g.add(door);
  { const frm = std({ color: "#5a3a22", roughness: 0.6 }); for (const sx of [-1, 1]) { const j = box(0.1, 2.25, 0.14, frm, 0.02); j.position.set(sx * 0.53, 1.12, -0.03); door.add(j); } const hd = box(1.16, 0.12, 0.14, frm, 0.02); hd.position.set(0, 2.2, -0.03); door.add(hd);
    const dark = mesh(new THREE.PlaneGeometry(0.96, 2.12), new THREE.MeshBasicMaterial({ color: "#3a2210" }), false); dark.position.set(0, 1.06, 0.12); dark.rotation.y = Math.PI; door.add(dark);
    const lf = new THREE.Group(); lf.position.set(-0.47, 0, -0.06); door.add(lf); lf.name = "leaf";
    const lm = box(0.94, 2.1, 0.06, std({ color: "#7a4e2c", roughness: 0.55 }), 0.02); lm.position.set(0.47, 1.06, 0); lf.add(lm);
    const pw = mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshStandardMaterial({ color: "#ffd090", emissive: new THREE.Color("#ffb860"), emissiveIntensity: 1.2 }), false); pw.position.set(0.47, 1.55, -0.035); pw.rotation.y = Math.PI; lf.add(pw);
    const pr = mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 24), gold); pr.position.set(0.47, 1.55, -0.04); lf.add(pr);
    const kb = mesh(new THREE.SphereGeometry(0.04, 10, 8), gold); kb.position.set(0.85, 1.0, -0.05); lf.add(kb); }
  { const pm = std({ map: rep(F.panel, 2, 1), color: "#f0dcc4", roughness: 0.6 }); const wp = mesh(new THREE.PlaneGeometry(2.9, BOAT.d2 - BOAT.deck - 0.3), pm, false); wp.position.set(7.0, BOAT.deck + (BOAT.d2 - BOAT.deck - 0.3) / 2 + 0.16, BOAT.cabZ + 0.015); g.add(wp);
    const rail = box(2.9, 0.06, 0.05, std({ color: "#4a2a16" }), 0.01); rail.position.set(7.0, BOAT.deck + 0.95, BOAT.cabZ + 0.04); g.add(rail); }
  { const pt = new THREE.Group(); pt.position.copy(BOW_PORT); pt.rotation.y = Math.PI / 2; g.add(pt);
    const gl = mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ map: F.win, emissiveMap: F.winE, emissive: new THREE.Color("#ffb860"), emissiveIntensity: 1.4 }), false); gl.position.z = 0.01; pt.add(gl);
    const ring = mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 32), gold); ring.position.z = 0.03; pt.add(ring); }
  const cam = makeSecCam(); cam.g.position.copy(SECCAM); g.add(cam.g);
  const crates = new THREE.Group(); crates.position.copy(CRATES); crates.rotation.y = Math.PI; g.add(crates);
  { const cm = std({ color: "#b8864e", roughness: 0.8, map: T.planks }); const sm = std({ color: "#7a5230", roughness: 0.8 });
    const crate = (w: number, h: number, d: number) => { const c = new THREE.Group(); const b = box(w, h, d, cm, 0.02); b.position.y = h / 2; c.add(b);
      for (const sd of [-1, 1]) { const s1 = box(w + 0.02, 0.07, 0.05, sm, 0.01); s1.position.set(0, h / 2, sd * (d / 2 + 0.01)); s1.rotation.z = Math.atan2(h, w) * 0.85; c.add(s1);
        for (const yy of [0.04, h - 0.04]) { const e = box(w + 0.02, 0.07, 0.05, sm, 0.01); e.position.set(0, yy, sd * (d / 2 + 0.01)); c.add(e); } } return c; };
    const a = crate(0.85, 0.7, 0.6); a.position.set(0, 0, 0.1); crates.add(a); const b = crate(0.75, 0.6, 0.55); b.position.set(0.85, 0, 0.12); b.rotation.y = 0.08; crates.add(b);
    const c = crate(0.7, 0.55, 0.5); c.position.set(0.35, 0.7, 0.12); c.rotation.y = -0.1; crates.add(c);
    const coil = mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 20), std({ color: "#c8b088", roughness: 0.9 })); coil.rotation.x = Math.PI / 2; coil.position.set(1.55, 0.06, 0.2); crates.add(coil);
  }
  return { g, wheel, door, cam, crates, strings, lanterns, stacks };
};

/** wall-mounted bullet security camera: white housing + sun hood, black lens with a glint, red LED, wall bracket (pans) */
export const makeSecCam = () => {
  const g = new THREE.Group(); const body = std({ color: "#2c2f35", roughness: 0.4, metalness: 0.2 }), dk = std({ color: "#121316", roughness: 0.35 }), br = std({ color: "#3a3d44", roughness: 0.5 });
  const plate = box(0.2, 0.24, 0.04, br, 0.015); plate.position.z = -0.02; g.add(plate);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const sc = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8), std({ color: "#888" })); sc.rotation.x = Math.PI / 2; sc.position.set(sx * 0.07, sy * 0.09, 0.003); g.add(sc); }
  const arm = box(0.05, 0.05, 0.2, br, 0.01); arm.position.set(0, 0, 0.1); g.add(arm);
  const elbow = mesh(new THREE.SphereGeometry(0.04, 12, 8), br); elbow.position.set(0, 0, 0.2); g.add(elbow);
  const head = new THREE.Group(); head.position.set(0, -0.03, 0.22); g.add(head);
  const bodyM = mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 18), body); bodyM.rotation.x = Math.PI / 2; bodyM.position.z = 0.14; head.add(bodyM);
  const hood = box(0.22, 0.025, 0.36, body, 0.01); hood.position.set(0, 0.1, 0.17); head.add(hood);
  const ring = mesh(new THREE.TorusGeometry(0.062, 0.016, 10, 28), std({ color: "#5a5e66", metalness: 0.5, roughness: 0.3 })); ring.position.z = 0.335; head.add(ring);
  const lens = mesh(new THREE.CircleGeometry(0.058, 28), std({ color: "#0a0e18", roughness: 0.08, metalness: 0.5 })); lens.position.z = 0.34; head.add(lens);
  const iris = mesh(new THREE.CircleGeometry(0.028, 20), std({ color: "#1c3050", roughness: 0.05, metalness: 0.6 })); iris.position.z = 0.341; head.add(iris);
  const gl = mesh(new THREE.CircleGeometry(0.012, 10), new THREE.MeshBasicMaterial({ color: "#c8dcff", toneMapped: false })); gl.position.set(0.02, 0.02, 0.342); head.add(gl);
  const led = mesh(new THREE.SphereGeometry(0.013, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false })); led.position.set(0.055, 0.055, 0.31); head.add(led);
  const ledG = glow("#ff3a20", 0.16, 0.85); ledG.position.copy(led.position); head.add(ledG);
  const coneT = signTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,90,60,0.55)"); gr.addColorStop(1, "rgba(255,90,60,0)"); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 24, 1, true), new THREE.MeshBasicMaterial({ map: coneT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.16, toneMapped: false }));
  cone.rotation.x = -Math.PI / 2; cone.position.z = 0.34 + 0.55; head.add(cone);
  head.rotation.x = 0.3;
  return { g, head, led: [led, ledG] as THREE.Object3D[], cone };
};

// =============================================================== dock, shore, the EMPTY parking lot
export const LOT = V(-6, 0.35, 21);   // centre of the parking lot
export const makeShore = (T: Tex, F: FT, env: THREE.Texture | null) => {
  const g = new THREE.Group(); const wood = std({ map: rep(F.deck, 1, 1), color: "#d8c0a0", roughness: 0.8 }), pile = std({ color: "#5a4030", roughness: 0.9 });
  // the dock along the shore side of the boat + the gangway onto it
  { const d = box(13 + DOCK_END, 0.16, 2.6, wood, 0.03); uvScale(d.geometry, 6, 1); d.position.set((DOCK_END - 13) / 2, 1.12, 5.65); g.add(d);
    for (let x = -12.5; x <= DOCK_END - 0.2; x += 2.5) for (const z of [4.45, 6.85]) { const p = mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 10), pile); p.position.set(x, -0.15, z); g.add(p); const c = mesh(new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), pile); c.position.set(x, 1.2, z); g.add(c); }
    const shore = box(60, 1.0, 40, std({ map: rep(F.grass, 14, 10), roughness: 1 }), 0.3); shore.position.set(0, 0.35 - 0.5, 7.2 + 20); g.add(shore);
    const bank = box(60, 1.4, 0.8, std({ color: "#5a5048", roughness: 1 }), 0.2); bank.position.set(0, -0.2, 7.4); g.add(bank); }
  // lamp posts (dock + lot): dark iron post, warm lantern head, light pool
  const lamps: THREE.Object3D[] = [];
  const lampPost = (h = 3.4) => { const l = new THREE.Group(); const ir = std({ color: "#1c1c20", roughness: 0.5 });
    const p = mesh(lathe([[0.12, 0], [0.1, 0.25], [0.05, 0.4], [0.045, h], [0, h]], 12), ir); l.add(p);
    const head = mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.36, 6), new THREE.MeshStandardMaterial({ color: "#ffe0a0", emissive: new THREE.Color("#ffb050"), emissiveIntensity: 2.2 }), false); head.position.y = h + 0.18; l.add(head);
    const cap = mesh(new THREE.ConeGeometry(0.24, 0.2, 6), ir); cap.position.y = h + 0.46; l.add(cap); const hl = glow(WARM, 2.0, 0.75); hl.position.y = h + 0.18; l.add(hl); lamps.push(l); return l; };
  for (const x of [-2.5, 3.0]) { const l = lampPost(2.4); l.position.set(x, 1.2, 6.8); g.add(l); const pl = pool(2.4, "#ffb060", 0.45); pl.position.set(x, 1.21, 5.9); g.add(pl); }
  // the parking lot: asphalt, painted bays, wheel stops, curbs, three dim lamps - NO cars
  const lot = new THREE.Group(); lot.position.copy(LOT); g.add(lot);
  { const a = mesh(new THREE.PlaneGeometry(30, 18), std({ map: rep(F.asph, 6, 4), roughness: 0.9 }), false); a.rotation.x = -Math.PI / 2; a.position.y = 0.01; lot.add(a);
    const pm = std({ color: "#e8e2cc", roughness: 0.8 }), stop = std({ color: "#b8b2a4", roughness: 0.9 });
    for (const zz of [-5.5, 5.5]) for (let x = -13; x <= 13; x += 2.8) { const ln = mesh(new THREE.PlaneGeometry(0.12, 5.0), pm, false); ln.rotation.x = -Math.PI / 2; ln.position.set(x, 0.02, zz); lot.add(ln);
      if (x < 12) { const ws = box(1.6, 0.13, 0.22, stop, 0.04); ws.position.set(x + 1.4, 0.07, zz + Math.sign(zz) * 2.1); lot.add(ws); } }
    for (const zz of [-8.6, 8.6]) { const c = box(30, 0.18, 0.3, std({ color: "#a8a49a" }), 0.05); c.position.set(0, 0.09, zz); lot.add(c); }
    for (const [x, z] of [[-9, 0], [1, 0], [11, 0]] as [number, number][]) { const l = lampPost(4.6); l.position.set(x, 0, z); lot.add(l); const pl = pool(3.2, "#ffb060", 0.42); pl.position.set(x, 0.03, z + 0.4); lot.add(pl); } }
  // palms + round shrubs along the shore and the lot
  const trunkM = std({ color: "#5e4a36", roughness: 0.9 }), frondM = std({ color: "#2f4a2a", roughness: 0.85, side: THREE.DoubleSide }), bushM = std({ color: "#253a22", roughness: 0.9 });
  const palm = (h: number, seed: number) => { const p = new THREE.Group(); const lean = (rnd(seed) - 0.5) * 0.5; const pts: THREE.Vector3[] = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push(V(lean * h * k * k, h * k, 0)); }
    p.add(tube(pts, 0.14, trunkM, 16, 8)); const top = pts[8];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + seed; const fr = mesh(new THREE.PlaneGeometry(2.0, 0.45, 6, 1), frondM, false); const pa = fr.geometry.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pa.count; k++) { const x = pa.getX(k) + 1.0; pa.setXYZ(k, x, -0.35 * x * x * 0.5, pa.getY(k) * (1 - x / 2.2)); } fr.geometry.computeVertexNormals();
      fr.position.copy(top); fr.rotation.y = a; fr.rotation.z = 0.25; p.add(fr); } return p; };
  for (let i = 0; i < 9; i++) { const x = -18 + i * 4.4 + rnd(i) * 1.5; if (x < 99) continue; const pl = palm(5 + 2 * rnd(i * 3), i); pl.position.set(x, 0.35, 9.5 + rnd(i * 7) * 1.5); g.add(pl); }
  for (let i = 0; i < 6; i++) { const pl = palm(6 + 2 * rnd(i * 5), i + 20); pl.position.set(LOT.x - 16 + i * 6.4, 0.35, LOT.z + 10.5); g.add(pl); }
  for (let i = 0; i < 4; i++) { const pl = palm(5.5 + 2 * rnd(i * 9), i + 40); pl.position.set(LOT.x + 16.5, 0.35, LOT.z - 7 + i * 4.5); g.add(pl); }
  for (let i = 0; i < 18; i++) { const b = mesh(new THREE.SphereGeometry(0.7 + 0.4 * rnd(i), 12, 8), bushM); b.scale.y = 0.7; b.position.set(-20 + i * 2.6, 0.5, 8.6 + rnd(i * 9)); g.add(b); }
  return { g, lamps };
};

// =============================================================== the manager's office (separate place, origin OF)
export const PEEK = V(0, 1.68, -0.5);   // office right-wall porthole (y, z) the frogman peeks through
export const makeOffice = (T: Tex, F: FT, env: THREE.Texture | null) => {
  const g = new THREE.Group(); const RW = 2.9, RD = 2.4, RH = 2.75;
  const panelM = std({ map: rep(F.panel, 3, 1), color: "#f2e0cc", roughness: 0.6, envMap: env, envMapIntensity: 0.12 });
  const trim = std({ color: "#4a2a16", roughness: 0.5 }), brass = std({ color: "#d8a850", roughness: 0.32, metalness: 0.6, envMap: env, envMapIntensity: 0.6 });
  const floorM = std({ map: rep(F.deck, 3, 3), color: "#d0a878", roughness: 0.7 });
  const fl = mesh(new THREE.PlaneGeometry(2 * RW, 2 * RD + 4), floorM, false); fl.rotation.x = -Math.PI / 2; fl.position.z = 2; g.add(fl);
  const rug = mesh(new THREE.PlaneGeometry(3.2, 2.3), std({ map: F.rug, roughness: 0.95 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.006, 0.3); g.add(rug);
  const walls: THREE.Mesh[] = [];
  const wall = (w: number, x: number, z: number, ry: number) => { const wg = new THREE.Group(); g.add(wg); const m = mesh(new THREE.PlaneGeometry(w, RH), panelM, false); uvScale(m.geometry, w / 2.2, 1); m.position.set(x, RH / 2, z); m.rotation.y = ry; wg.add(m); walls.push(m);
    const dado = box(w, 0.06, 0.05, trim, 0.01); dado.position.set(x, 0.95, z); dado.rotation.y = ry; dado.translateZ(0.025); wg.add(dado);
    const skirt = box(w, 0.16, 0.04, trim, 0.01); skirt.position.set(x, 0.08, z); skirt.rotation.y = ry; skirt.translateZ(0.02); wg.add(skirt);
    const crown = box(w, 0.12, 0.08, trim, 0.02); crown.position.set(x, RH - 0.06, z); crown.rotation.y = ry; crown.translateZ(0.04); wg.add(crown); return wg; };
  wall(2 * RW, 0, -RD, 0); wall(2 * RD, -RW, 0, Math.PI / 2); const rw = wall(2 * RD, RW, 0, -Math.PI / 2); const front = wall(2 * RW, 0, RD, Math.PI);
  { const m = rw.children[0] as THREE.Mesh; const sh = new THREE.Shape(); sh.moveTo(-RD, -RH / 2); sh.lineTo(RD, -RH / 2); sh.lineTo(RD, RH / 2); sh.lineTo(-RD, RH / 2); sh.lineTo(-RD, -RH / 2);
    const hole = new THREE.Path(); hole.absarc(PEEK.z, PEEK.y - RH / 2, 0.24, 0, Math.PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ShapeGeometry(sh, 32); const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + RD) / 2.2, (uv.getY(i) + RH / 2) / RH); m.geometry = geo;
    const night = mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: F.port, toneMapped: false }), false); night.position.set(RW + 1.2, 1.5, PEEK.z); night.rotation.y = -Math.PI / 2; g.add(night); }
  const ceil = mesh(new THREE.PlaneGeometry(2 * RW, 2 * RD), std({ color: "#c8a07a", roughness: 0.8 }), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; g.add(ceil);
  for (let x = -RW + 0.6; x < RW; x += 1.2) { const b = box(0.16, 0.16, 2 * RD, trim, 0.02); b.position.set(x, RH - 0.08, 0); g.add(b); }
  // portholes: brass ring + night lake view (back wall + right wall)
  const portM = new THREE.MeshStandardMaterial({ map: F.port, emissiveMap: F.port, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.55, roughness: 0.15 });
  for (const [x, y, z, ry] of [[-0.35, 1.75, -RD + 0.01, 0], [0.95, 1.75, -RD + 0.01, 0], [RW - 0.01, PEEK.y, PEEK.z, -Math.PI / 2]] as number[][]) {
    const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = ry; g.add(p);
    if (Math.abs(z - PEEK.z) > 0.01) { const gl = mesh(new THREE.CircleGeometry(0.24, 28), portM, false); gl.position.z = 0.01; p.add(gl); }
    else { const gl = mesh(new THREE.CircleGeometry(0.24, 28), new THREE.MeshStandardMaterial({ color: "#c8dcf0", transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false }), false); gl.position.z = 0.01; p.add(gl); }
    const ring = mesh(new THREE.TorusGeometry(0.26, 0.05, 10, 32), brass); ring.position.z = 0.03; p.add(ring);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const bo = mesh(new THREE.SphereGeometry(0.018, 8, 6), brass); bo.position.set(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.03); p.add(bo); } }
  // framed pictures (a paddle steamer painting, a lake map) - no text
  const pic = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) => { const p = new THREE.Group(); const fr = box(w + 0.1, h + 0.1, 0.04, std({ color: "#b8863a", metalness: 0.4, roughness: 0.4 }), 0.01); p.add(fr);
    const c = mesh(new THREE.PlaneGeometry(w, h), std({ map: signTex(256, Math.round(256 * h / w), draw), roughness: 0.8 }), false); c.position.z = 0.022; p.add(c); return p; };
  { const p = pic(0.75, 0.5, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, "#e8a868"); gg.addColorStop(0.6, "#f0d098"); gg.addColorStop(0.62, "#5a7088"); gg.addColorStop(1, "#3a4a60"); x.fillStyle = gg; x.fillRect(0, 0, w, h);
      x.fillStyle = "#f4f0e8"; x.fillRect(60, h * 0.42, 140, h * 0.2); x.fillRect(90, h * 0.3, 80, h * 0.12); x.fillStyle = "#222"; x.fillRect(150, h * 0.08, 10, h * 0.24); x.fillRect(170, h * 0.08, 10, h * 0.24); x.fillStyle = "#b03a2c"; x.beginPath(); x.arc(52, h * 0.55, 22, 0, 7); x.fill(); });
    p.position.set(-RW + 0.03, 1.75, -0.9); p.rotation.y = Math.PI / 2; g.add(p); }
  // the wall clock (brass bezel, cream face, hands)
  const clock = new THREE.Group(); clock.position.set(RW - 0.04, 2.02, 0.55); clock.rotation.y = -Math.PI / 2; g.add(clock);
  { const bez = mesh(new THREE.TorusGeometry(0.3, 0.045, 12, 40), brass); clock.add(bez); const back = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 40), trim); back.rotation.x = Math.PI / 2; back.position.z = -0.02; clock.add(back);
    const face = mesh(new THREE.CircleGeometry(0.29, 40), std({ map: F.clockF, roughness: 0.6, emissive: new THREE.Color("#3a2a14"), emissiveIntensity: 0.4 }), false); face.position.z = 0.012; clock.add(face);
    const glass = mesh(new THREE.CircleGeometry(0.29, 40), std({ color: "#ffffff", transparent: true, opacity: 0.08, roughness: 0.05, envMap: env, envMapIntensity: 0.8 }), false); glass.position.z = 0.05; clock.add(glass); }
  const hand = (len: number, w: number) => { const h = new THREE.Group(); const m = box(w, len, 0.008, std({ color: "#1a1410", roughness: 0.5 }), 0); m.position.y = len / 2 - 0.03; h.add(m); h.position.z = 0.025; clock.add(h); return h; };
  const hourH = hand(0.17, 0.026), minH = hand(0.25, 0.018); const pin = mesh(new THREE.SphereGeometry(0.018, 10, 8), brass); pin.position.z = 0.035; clock.add(pin);
  // the desk (heavy wood, drawers, brass pulls) + chair
  const desk = new THREE.Group(); desk.position.set(1.95, 0, 0.55); desk.rotation.y = Math.PI / 2; g.add(desk);
  const dw = std({ color: "#6a3e22", roughness: 0.5, envMap: env, envMapIntensity: 0.15 });
  { const top = box(1.75, 0.07, 0.85, dw, 0.025); top.position.y = 0.76; desk.add(top); const leather = mesh(new THREE.PlaneGeometry(1.2, 0.55), std({ color: "#2e4a32", roughness: 0.8 }), false); leather.rotation.x = -Math.PI / 2; leather.position.set(0, 0.797, 0.02); desk.add(leather);
    for (const sd of [-1, 1]) { const ped = box(0.5, 0.73, 0.8, dw, 0.03); ped.position.set(sd * 0.6, 0.365, 0); desk.add(ped);
      for (let i = 0; i < 3; i++) { const dr = box(0.44, 0.2, 0.02, std({ color: "#7a4a2a", roughness: 0.5 }), 0.01); dr.position.set(sd * 0.6, 0.15 + i * 0.22, 0.405); desk.add(dr); const pl = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), brass); pl.rotation.z = Math.PI / 2; pl.position.set(sd * 0.6, 0.17 + i * 0.22, 0.425); desk.add(pl); } }
    const mod = box(0.7, 0.55, 0.03, dw, 0.01); mod.position.set(0, 0.45, -0.38); desk.add(mod); }
  // brass desk lamp (round base, arm, bell shade glowing inside) + a warm point light
  const lamp = new THREE.Group(); lamp.position.set(0.62, 0.8, -0.25); desk.add(lamp);
  { const b = mesh(lathe([[0, 0], [0.12, 0], [0.11, 0.03], [0.04, 0.05], [0, 0.05]], 24), brass); lamp.add(b);
    const st = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), brass); st.position.y = 0.25; lamp.add(st);
    const arm = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), brass); arm.rotation.z = 1.2; arm.position.set(-0.09, 0.47, 0); lamp.add(arm);
    const sh = mesh(lathe([[0.03, 0.12], [0.06, 0.1], [0.12, 0.02], [0.14, 0], [0.13, 0.0]], 24), new THREE.MeshStandardMaterial({ color: "#d8a850", metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.6 })); sh.position.set(-0.2, 0.4, 0); sh.rotation.z = 0.35; lamp.add(sh);
    const bulb = mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff0c8", toneMapped: false }), false); bulb.position.set(-0.19, 0.43, 0); lamp.add(bulb);
    const hl = glow(WARM, 0.9, 0.75); hl.position.set(-0.19, 0.42, 0); lamp.add(hl); }
  const lampLight = new THREE.PointLight("#ffb860", 3.0, 5, 1.5); lampLight.position.set(2.2, 1.15, -0.1); g.add(lampLight);
  const pl = pool(1.6, "#ffb060", 0.35); pl.position.set(1.9, 0.802, 0.4); pl.scale.set(0.5, 1, 0.7); g.add(pl);
  // a ledger + adding machine on the desk
  { const led = box(0.32, 0.03, 0.24, std({ color: "#3a2a5a", roughness: 0.7 }), 0.005); led.position.set(-0.55, 0.81, -0.1); led.rotation.y = 0.2; desk.add(led);
    const pg = mesh(new THREE.PlaneGeometry(0.3, 0.22), std({ color: "#f4ecd8" }), false); pg.rotation.x = -Math.PI / 2; pg.position.set(-0.55, 0.828, -0.1); pg.rotation.z = 0.2; desk.add(pg); }
  // chair behind the desk
  const chair = new THREE.Group(); chair.position.set(2.62, 0, 0.55); chair.rotation.y = -Math.PI / 2; g.add(chair);
  { const cm = std({ color: "#5a2a1e", roughness: 0.6 }); const seat = box(0.5, 0.08, 0.48, cm, 0.04); seat.position.y = 0.5; chair.add(seat); const bk = box(0.5, 0.6, 0.08, cm, 0.04); bk.position.set(0, 0.84, -0.22); chair.add(bk);
    const post = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), brass); post.position.y = 0.25; chair.add(post); }
  // filing cabinet + coat rack + a shelf of ledgers (right wall)
  { const fc = box(0.5, 1.3, 0.6, std({ color: "#5a6a5a", roughness: 0.45, metalness: 0.2 }), 0.03); fc.position.set(-RW + 0.32, 0.65, 1.3); g.add(fc);
    for (let i = 0; i < 4; i++) { const h = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8), brass); h.rotation.x = Math.PI / 2; h.rotation.z = Math.PI / 2; h.position.set(-RW + 0.58, 0.25 + i * 0.3, 1.3); g.add(h); }
    const sh = box(0.3, 0.04, 1.2, trim, 0.01); sh.position.set(-RW + 0.16, 1.95, 1.3); g.add(sh);
    for (let i = 0; i < 8; i++) { const b = box(0.22, 0.26 + 0.05 * rnd(i), 0.06, std({ color: ["#6a2a24", "#24304e", "#2e4a32", "#6a4a24"][i % 4], roughness: 0.7 }), 0.01); b.position.set(-RW + 0.18, 2.1 + 0.025 * rnd(i), 0.8 + i * 0.13); g.add(b); } }
  // the door (left wall, front corner): wood leaf with a porthole, swings inward
  const door = new THREE.Group(); door.position.set(1.75, 0, RD - 0.02); door.rotation.y = Math.PI / 2; g.add(door);
  { const night = mesh(new THREE.PlaneGeometry(1.0, 2.15), new THREE.MeshBasicMaterial({ map: F.port, toneMapped: false }), false); night.position.set(-0.12, 1.07, 0); night.rotation.y = Math.PI / 2; door.add(night); }
  const leaf = new THREE.Group(); leaf.position.set(0, 0, 0.47); door.add(leaf);
  { for (const sz of [-1, 1]) { const j = box(0.14, 2.25, 0.1, trim, 0.02); j.position.set(0, 1.12, sz * 0.53); door.add(j); } const hd = box(0.14, 0.12, 1.16, trim, 0.02); hd.position.set(0, 2.2, 0); door.add(hd);
    const lm = box(0.06, 2.1, 0.94, std({ color: "#7a4e2c", roughness: 0.55 }), 0.02); lm.position.set(0.05, 1.06, -0.47); leaf.add(lm);
    const pw = mesh(new THREE.CircleGeometry(0.16, 24), portM, false); pw.position.set(0.085, 1.55, -0.47); pw.rotation.y = Math.PI / 2; leaf.add(pw);
    const pr = mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), brass); pr.position.set(0.09, 1.55, -0.47); pr.rotation.y = Math.PI / 2; leaf.add(pr);
    const kb = mesh(new THREE.SphereGeometry(0.04, 10, 8), brass); kb.position.set(0.1, 1.0, -0.85); leaf.add(kb); }
  // the SAFE (back-left corner): heavy steel body, thick door hinged on its left, shelves full of banded $20 stacks
  const safe = new THREE.Group(); safe.position.set(-1.7, 0, -1.75); g.add(safe);
  const sW = 0.95, sH = 1.2, sD = 0.8, steel = std({ color: "#3e4a48", roughness: 0.4, metalness: 0.45, envMap: env, envMapIntensity: 0.5 });
  { const sides = [[sW, sH, 0.08, 0, sH / 2, -sD / 2 + 0.04], [0.09, sH, sD, -sW / 2 + 0.045, sH / 2, 0], [0.09, sH, sD, sW / 2 - 0.045, sH / 2, 0], [sW, 0.09, sD, 0, sH - 0.045, 0], [sW, 0.14, sD, 0, 0.07, 0]];
    for (const [w, h, d, x, y, z] of sides) { const b = box(w, h, d, steel, 0.03); b.position.set(x, y, z); safe.add(b); }
    const inner = std({ color: "#7a5a3a", roughness: 0.8 }); const ib = box(sW - 0.2, sH - 0.25, 0.02, inner, 0); ib.position.set(0, sH / 2, -sD / 2 + 0.09); safe.add(ib);
    for (const y of [0.42, 0.78]) { const s = box(sW - 0.18, 0.025, sD - 0.12, std({ color: "#8a8a80", metalness: 0.4, roughness: 0.4 }), 0.005); s.position.set(0, y, 0.02); safe.add(s); }
    const trimB = mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 4), brass); void trimB;
    const feet = std({ color: "#202020" }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = box(0.12, 0.06, 0.12, feet, 0.02); f.position.set(sx * 0.36, 0.0, sz * 0.28); safe.add(f); } }
  const sdoor = new THREE.Group(); sdoor.position.set(-sW / 2, 0, sD / 2); safe.add(sdoor);
  { const d = box(sW, sH, 0.14, steel, 0.04); d.position.set(sW / 2, sH / 2, 0.07); sdoor.add(d);
    const dp = box(sW - 0.2, sH - 0.25, 0.03, std({ color: "#506060", roughness: 0.35, metalness: 0.5 }), 0.01); dp.position.set(sW / 2, sH / 2, 0.145); sdoor.add(dp);
    const dial = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 32), brass); dial.rotation.x = Math.PI / 2; dial.position.set(sW / 2, sH * 0.66, 0.17); sdoor.add(dial);
    const knob = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.05, 12), std({ color: "#1a1a1a" })); knob.rotation.x = Math.PI / 2; knob.position.set(sW / 2, sH * 0.66, 0.2); sdoor.add(knob);
    const hdl = box(0.04, 0.3, 0.04, brass, 0.015); hdl.position.set(sW / 2, sH * 0.4, 0.2); sdoor.add(hdl); for (let i = -1; i <= 1; i++) { const sp = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 8), brass); sp.rotation.z = (i * Math.PI) / 3; sp.position.set(sW / 2, sH * 0.4, 0.22); sdoor.add(sp); }
    for (let i = 0; i < 3; i++) { const bolt = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), brass); bolt.rotation.z = Math.PI / 2; bolt.position.set(sW + 0.03, 0.25 + i * 0.35, 0.07); sdoor.add(bolt); }
    for (let i = 0; i < 2; i++) { const hg = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 10), steel); hg.position.set(0, 0.25 + i * 0.7, 0.07); sdoor.add(hg); } }
  sdoor.rotation.y = -1.9;   // swung wide open
  const safeLight = new THREE.PointLight("#ffd090", 0.7, 1.6, 2); safeLight.position.set(-1.7, 0.95, -1.5); g.add(safeLight);
  return { g, walls, front, clock, hourH, minH, desk, lamp, door, leaf, safe, sdoor, chair, RW, RD, RH };
};

// =============================================================== props
/** big black rubberized dive bag (duffel): body, end panels, zip, two handles, shoulder strap; open() shows its mouth */
export const makeDryBag = () => {
  const g = new THREE.Group(); const bm = std({ color: "#202226", roughness: 0.45, envMapIntensity: 0.3 }), sm = std({ color: "#121316", roughness: 0.7 }), zm = std({ color: "#c8a050", roughness: 0.4, metalness: 0.5 });
  const body = mesh(new THREE.CapsuleGeometry(0.23, 0.55, 8, 20), bm); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.82); body.position.y = 0.21; g.add(body);
  const zip = tube([V(-0.4, 0.4, 0), V(0, 0.415, 0), V(0.4, 0.4, 0)], 0.012, zm, 8, 6); g.add(zip);
  for (const sd of [-1, 1]) { const h = tube([V(-0.15, 0.36, sd * 0.1), V(0, 0.58, sd * 0.06), V(0.15, 0.36, sd * 0.1)], 0.02, sm, 10, 6); g.add(h);
    const band = mesh(new THREE.TorusGeometry(0.235, 0.012, 6, 24), sm); band.rotation.y = Math.PI / 2; band.position.set(sd * 0.3, 0.21, 0); g.add(band); }
  const mouth = mesh(new THREE.CircleGeometry(0.16, 20), std({ color: "#050506", roughness: 1 }), false); mouth.rotation.x = -Math.PI / 2; mouth.scale.set(2.2, 0.7, 1); mouth.position.y = 0.425; mouth.visible = false; g.add(mouth);
  return { g, mouth };
};
/** yellow aluminium scuba tank with a black boot, valve + regulator hose */
export const makeTank = () => {
  const g = new THREE.Group(); const y = std({ color: "#f2c230", roughness: 0.35, metalness: 0.25 }), k = std({ color: "#1a1a1c", roughness: 0.5 }), ch = std({ color: "#b8bcc0", metalness: 0.7, roughness: 0.3 });
  const b = mesh(new THREE.CapsuleGeometry(0.09, 0.45, 6, 20), y); b.position.y = 0.32; g.add(b);
  const boot = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.1, 20), k); boot.position.y = 0.05; g.add(boot);
  const band = mesh(new THREE.TorusGeometry(0.093, 0.014, 6, 24), k); band.rotation.x = Math.PI / 2; band.position.y = 0.42; g.add(band);
  const v = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), ch); v.position.y = 0.62; g.add(v);
  const knob = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12), k); knob.position.y = 0.67; g.add(knob);
  const hose = tube([V(0.02, 0.62, 0), V(0.12, 0.66, 0.02), V(0.16, 0.5, 0.06)], 0.012, k, 10, 6); g.add(hose);
  return g;
};
/** a black dive fin with a blue blade */
export const makeFin = () => {
  const g = new THREE.Group(); const k = std({ color: "#1a1a1e", roughness: 0.5 }), bl = std({ color: "#3a62b0", roughness: 0.45, side: THREE.DoubleSide });
  const foot = mesh(new THREE.CapsuleGeometry(0.05, 0.16, 6, 12), k); foot.rotation.x = Math.PI / 2; foot.scale.set(1.1, 1, 0.7); g.add(foot);
  const sh = new THREE.Shape(); sh.moveTo(-0.06, 0); sh.lineTo(0.06, 0); sh.quadraticCurveTo(0.13, 0.25, 0.11, 0.42); sh.quadraticCurveTo(0, 0.38, -0.11, 0.42); sh.quadraticCurveTo(-0.13, 0.25, -0.06, 0); const blade = mesh(new THREE.ShapeGeometry(sh, 8), bl, false); blade.rotation.x = -Math.PI / 2; blade.position.z = 0.08; g.add(blade);
  return g;
};
/** splash: white-water droplet sprites thrown up on arcs + a foam crown (pure function of time since impact) */
export const makeSplash = (n = 140) => {
  const g = new THREE.Group(); const tex = signTex(64, 64, (x) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.5, "rgba(230,240,255,0.6)"); gr.addColorStop(1, "rgba(220,235,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
  const sp: THREE.Sprite[] = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: "#e8eef6", transparent: true, depthWrite: false })); g.add(s); sp.push(s); }
  // the white-water CROWN (an open, ragged see-through sheet rising and falling) + a foam ring spreading on the surface
  const ragT = signTex(256, 128, (x, w, h) => { const gr = x.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.7, "rgba(235,242,250,0.55)"); gr.addColorStop(1, "rgba(235,242,250,0)"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 26; i++) { const px = (i / 26) * w + 5; x.beginPath(); x.ellipse(px, 0, 5, 40 + 50 * rnd(i * 3), 0, 0, 7); x.fill(); } });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.32, 0.8, 32, 1, true), new THREE.MeshBasicMaterial({ map: ragT, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: "#e6eef8" })); g.add(crown);
  const foamT = signTex(256, 256, (x) => { const gr = x.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.6, "rgba(240,246,255,0.7)"); gr.addColorStop(0.8, "rgba(240,246,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); });
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false, color: "#dfe8f2" })); foam.rotation.x = -Math.PI / 2; g.add(foam);
  const tick = (a: number, at: THREE.Vector3, k = 1) => { g.visible = a > 0 && a < 1.6; if (!g.visible) return;
    { const c = cl(a / 0.45), h = Math.sin(Math.PI * Math.min(1, a / 0.7)); crown.visible = a < 0.7; crown.position.set(at.x, at.y + 0.4 * h * k, at.z); crown.scale.set((0.6 + 1.4 * c) * k, Math.max(0.01, h * 1.1) * k, (0.6 + 1.4 * c) * k); (crown.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - cl((a - 0.3) / 0.35));
      foam.position.set(at.x, at.y + 0.01, at.z); foam.scale.setScalar((0.5 + 1.6 * cl(a / 1.2)) * k); (foam.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - cl((a - 0.6) / 1.0)); }
    sp.forEach((s, i) => { const r1 = rnd(i * 3 + 1), r2 = rnd(i * 7 + 2), r3 = rnd(i * 11 + 5); const ang = r1 * Math.PI * 2, crown = i < n * 0.55;
      const v = crown ? 1.8 + 1.6 * r2 : 0.4 + 1.0 * r2, up = crown ? 2.4 + 2.4 * r3 : 4.5 + 3.0 * r3; const tt = a - (crown ? 0 : 0.08 * r2);
      if (tt <= 0) { s.visible = false; return; } const y = up * tt - 4.9 * tt * tt; s.visible = y > -0.05;
      s.position.set(at.x + Math.cos(ang) * v * tt * k, at.y + Math.max(0, y) * k, at.z + Math.sin(ang) * v * tt * k);
      s.scale.setScalar((0.035 + 0.07 * r3) * k * (crown ? 1 : 0.8)); (s.material as THREE.SpriteMaterial).opacity = 0.6 * (1 - cl(tt / 1.2)); }); };
  return { g, tick };
};
/** bubbles rising (underwater) */
export const makeBubbles = (n = 80) => {
  const g = new THREE.Group(); const tex = signTex(64, 64, (x) => { x.strokeStyle = "rgba(220,240,255,0.9)"; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 24, 0, 7); x.stroke(); x.fillStyle = "rgba(255,255,255,0.85)"; x.beginPath(); x.arc(24, 24, 6, 0, 7); x.fill(); x.fillStyle = "rgba(200,230,255,0.15)"; x.beginPath(); x.arc(32, 32, 22, 0, 7); x.fill(); });
  const sp: THREE.Sprite[] = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); g.add(s); sp.push(s); }
  const tick = (t: number, at: THREE.Vector3, spread = 0.4) => { sp.forEach((s, i) => { const t0 = rnd(i * 5) * 1.2, life = 1.2 + rnd(i * 3), a = ((t + t0) % life) / life; const r = 0.015 + 0.04 * rnd(i * 9);
    s.position.set(at.x + (rnd(i * 7) - 0.5) * spread + 0.05 * Math.sin(t * 6 + i), at.y + a * 1.6, at.z + (rnd(i * 13) - 0.5) * spread); s.scale.setScalar(r * 2); (s.material as THREE.SpriteMaterial).opacity = 0.9 * (1 - a); }); };
  return { g, tick };
};
/** the lake from below: deep blue-green volume, the rippling surface glowing with warm blurred lights + god rays */
export const makeUnderwater = () => {
  const g = new THREE.Group();
  const surfM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: { value: 0 } }, vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vP;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec2 p = vP; vec2 w = p + 0.5 * vec2(n2(p * 0.8 + uTime * 0.6), n2(p * 0.8 - uTime * 0.5));
        vec3 col = vec3(0.03, 0.08, 0.12);
        // the restaurant's warm lights seen through the surface: soft blurred blobs, wobbling with the ripples
        for (int i = 0; i < 9; i++) { float fi = float(i); vec2 c = vec2(-6.0 + fi * 1.6, 2.0 + 1.2 * sin(fi * 1.7)); float d = length(w - c); col += vec3(1.0, 0.66, 0.3) * 0.55 * exp(-d * d * 0.5); }
        col += vec3(1.0, 0.8, 0.5) * 0.12 * exp(-length(w - vec2(0.0, 3.0)) * 0.25);
        float caust = pow(n2(w * 2.4 + uTime), 3.0) * 0.25; col += vec3(0.4, 0.5, 0.45) * caust;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`, toneMapped: false });
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 1, 1), surfM); surf.rotation.x = Math.PI / 2; surf.position.y = 3.0; g.add(surf);
  // the deep: a big back-side sphere with a vertical gradient (lighter up, black-blue below)
  const deep = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vD; void main(){ float h = vD.y; vec3 c = mix(vec3(0.005, 0.02, 0.035), vec3(0.04, 0.12, 0.15), smoothstep(-0.6, 0.6, h)); gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`, toneMapped: false })); deep.renderOrder = -5; g.add(deep);
  // god rays slanting down from the lights
  const rayT = signTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,210,150,0.55)"); gr.addColorStop(1, "rgba(255,210,150,0)"); x.fillStyle = gr; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, "rgba(0,0,0,1)"); g2.addColorStop(0.5, "rgba(0,0,0,0)"); g2.addColorStop(1, "rgba(0,0,0,1)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = g2; x.fillRect(0, 0, w, h); });
  const rays: THREE.Mesh[] = []; for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 6), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35, toneMapped: false, side: THREE.DoubleSide })); r.position.set(-4 + i * 1.6, 0.2, -2 + rnd(i) * 1.5); r.rotation.z = 0.25; g.add(r); rays.push(r); }
  return { g, surfM, rays };
};
