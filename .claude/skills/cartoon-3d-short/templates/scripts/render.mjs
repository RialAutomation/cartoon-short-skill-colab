// usage: node scripts/render.mjs <out.mp4> [scale] [dpr] [from-to] [concurrency]
// Renders the composition with Remotion on this CPU box (WebGL via SwiftShader). Draft: scale 0.5, dpr 0.5.
// Final: scale 1, dpr 1.5 (renders the WebGL buffer at 1620x2880 and downsamples to 1080x1920: supersampled edges).
import fs from "node:fs";
import path from "node:path";
const tmp = path.resolve("remotion-tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");
const [out, scale = "0.5", dpr = "0.5", range, conc = "2"] = process.argv.slice(2);
fs.mkdirSync(path.dirname(out), { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" };
const inputProps = Number(dpr) !== 1 ? { post: { dpr: Number(dpr) } } : {};
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "BlimpShort", browserExecutable, chromiumOptions, inputProps });
const frameRange = range ? range.split("-").map(Number) : null;
const t0 = Date.now(); let last = 0;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: out, scale: Number(scale), inputProps, browserExecutable, chromiumOptions,
  concurrency: Number(conc), frameRange, timeoutInMilliseconds: 600000, muted: true,
  onProgress: ({ renderedFrames }) => { if (renderedFrames - last >= 30) { last = renderedFrames; console.log(`${renderedFrames} frames, ${((Date.now() - t0) / 1000 / renderedFrames).toFixed(2)} s/frame`); } } });
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");
