// Travel blur for the fly-across stretches (and whip-like swings): a directional blur along the screen-space motion
// of the frame centre between this frame and the previous one (shutter 0.5), capped. Zero during station holds, so
// characters stay crisp; it only appears when the camera really travels.
import { Effect, BlendFunction } from "postprocessing";
import { Uniform, Vector2 } from "three";

const frag = /* glsl */ `
uniform vec2 dir;     // directional blur vector in uv units (full length)
uniform float radial; // zoom blur: relative scale change across the shutter
uniform float spin;   // roll blur: radians across the shutter
uniform float aspect; // width / height
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (dot(dir, dir) < 1e-8 && abs(radial) < 1e-4 && abs(spin) < 1e-4) { outputColor = inputColor; return; }
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 20; i++) {
    float k = (float(i) / 19.0 - 0.5);
    vec2 c = uv - 0.5; c.x *= aspect;
    float a = spin * k, cs = cos(a), sn = sin(a);
    c = mat2(cs, sn, -sn, cs) * c * (1.0 + radial * k);
    c.x /= aspect;
    acc += texture2D(inputBuffer, clamp(c + 0.5 + dir * k, 0.0, 1.0));
  }
  outputColor = acc / 20.0;
}`;
export class MotionBlurEffect extends Effect {
  constructor() { super("MotionBlurEffect", frag, { blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, Uniform>([["dir", new Uniform(new Vector2())], ["radial", new Uniform(0)], ["spin", new Uniform(0)], ["aspect", new Uniform(1080 / 1920)]]) }); }
  set dir(v: Vector2) { (this.uniforms.get("dir")!.value as Vector2).copy(v); }
  set radial(v: number) { this.uniforms.get("radial")!.value = v; }
  set spin(v: number) { this.uniforms.get("spin")!.value = v; }
}
