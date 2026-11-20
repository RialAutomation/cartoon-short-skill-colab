// usage (from kit/test): SCENE=clip node scripts/render.mjs <out.mp4> [scale]   (low-res test clip, muted)
import fs from "node:fs"; import path from "node:path";
const tmp = path.resolve("../../../../../../remotion-tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");
const [out, scale = "0.5"] = process.argv.slice(2);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" }, inputProps = { scene: process.env.SCENE || "clip" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Kit", browserExecutable, chromiumOptions, inputProps });
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", crf: 20, outputLocation: out, scale: Number(scale), inputProps, browserExecutable, chromiumOptions, concurrency: Number(process.env.CONC || 4), timeoutInMilliseconds: 600000, muted: true });
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");
