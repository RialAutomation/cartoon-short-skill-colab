// stills: node scripts/stills.mjs <outPrefix> <frame,frame,...> [scale]   (PROPS='{"cam":{...}}' for a camera override)
// Bundles once, renders each frame as a JPG. Run from the video folder.
import fs from "node:fs"; import path from "node:path";
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [prefix, frames = "0", scale = "1"] = process.argv.slice(2);
fs.mkdirSync(path.dirname(path.resolve(prefix)), { recursive: true });
const chromiumOptions = { gl: process.env.GL || "swangle" }, inputProps = JSON.parse(process.env.PROPS || "{}");
const serveUrl = process.env.SERVE || await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "MarcoGenio", inputProps, chromiumOptions });
const cams = process.env.CAMS ? JSON.parse(process.env.CAMS) : [null];
for (const fr of frames.split(",").map(Number)) for (let ci = 0; ci < cams.length; ci++) {
  const t0 = Date.now(), out = `${prefix}${String(fr).padStart(4, "0")}${cams[ci] ? "_c" + ci : ""}.jpg`;
  const ip = cams[ci] ? { ...inputProps, cam: cams[ci] } : inputProps;
  await renderStill({ composition, serveUrl, frame: fr, output: out, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), inputProps: ip, chromiumOptions, timeoutInMilliseconds: 240000 });
  console.log(out, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
