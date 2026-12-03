// Render the film (no audio; the voice is muxed after by render_runpod.sh).
//   node scripts/render.mjs out/video.mp4            full film, 1440x2560
//   GL=angle-egl|egl|vulkan|swangle                  WebGL backend (GPU: angle-egl; CPU fallback: swangle)
//   SCALE=0.25 FRAMES=170-200 CONCURRENCY=4          quick tests
//   TEST_STILL=1 node scripts/render.mjs out/test.jpg   one still (frame 1965) to test the GL backend
import fs from "node:fs"; import path from "node:path";
const tmp = path.resolve("out/.tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");
const out = path.resolve(process.argv[2] ?? "out/Lo_Scontrino_Ep2_video.mp4"); fs.mkdirSync(path.dirname(out), { recursive: true });
const gl = process.env.GL ?? "angle-egl", scale = Number(process.env.SCALE ?? 1), concurrency = Number(process.env.CONCURRENCY ?? 4);
const frameRange = process.env.FRAMES ? process.env.FRAMES.split("-").map(Number) : null;
const browserExecutable = process.env.REMOTION_CHROME || null;
const chromiumOptions = { gl };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Film", browserExecutable, chromiumOptions, timeoutInMilliseconds: 600000 });
const onBrowserLog = (l) => { if (l.type === "error") console.log("[browser]", l.text.slice(0, 300)); };
if (process.env.TEST_STILL) {
  await renderStill({ composition, serveUrl, frame: Number(process.env.TEST_FRAME ?? 1965), output: out, imageFormat: "jpeg", jpegQuality: 92, scale: 0.5, browserExecutable, chromiumOptions, timeoutInMilliseconds: 600000, onBrowserLog });
  console.log("test still", gl, out); process.exit(0);
}
const t0 = Date.now(); let last = -1;
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: out, crf: 16, x264Preset: "slow", pixelFormat: "yuv420p", imageFormat: "jpeg", jpegQuality: 95,
  scale, concurrency, frameRange, browserExecutable, chromiumOptions, timeoutInMilliseconds: 600000, muted: true, onBrowserLog,
  onProgress: ({ renderedFrames, progress }) => { const p = Math.floor(progress * 100); if (p !== last && p % 2 === 0) { last = p; const s = (Date.now() - t0) / 1000;
    console.log(`${p}%  frames ${renderedFrames}/${composition.durationInFrames}  ${Math.round(s / 60)} min`); } },
});
console.log("done", out, Math.round((Date.now() - t0) / 60000) + " min");
