// Render a Remotion composition in resumable chunks (for Google Colab GPU, but works anywhere).
// usage: node render_colab.mjs   (all settings come from env vars, see the notebook)
//   PROJECT   folder with package.json + node_modules        ENTRY   entry file, relative to PROJECT (src/index.ts)
//   COMP      composition id                                  OUTDIR  folder for the chunks (on Drive = resumable)
//   PROPS     inputProps as JSON                              SCALE   Remotion scale (0.6666666666666666 = 720x1280)
//   GL        angle-egl (GPU) | swangle (CPU)                 CONC    tabs in parallel
//   CHUNK     frames per chunk (240)                          MAXFRAMES  only render the first N frames (quick test)
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { createRequire } from "node:module";
const env = process.env, PROJECT = path.resolve(env.PROJECT || "."), OUTDIR = path.resolve(env.OUTDIR || "render_chunks");
const req = createRequire(path.join(PROJECT, "package.json"));
const { bundle } = req("@remotion/bundler"), { renderMedia, selectComposition } = req("@remotion/renderer");
const inputProps = JSON.parse(env.PROPS || "{}"), chromiumOptions = { gl: env.GL || "angle-egl" };
const scale = Number(env.SCALE || 0.6666666666666666), concurrency = Number(env.CONC || os.cpus().length), CHUNK = Number(env.CHUNK || 240);
fs.mkdirSync(OUTDIR, { recursive: true });
console.log(`bundling ${env.ENTRY || "src/index.ts"} ...`);
const serveUrl = await bundle({ entryPoint: path.join(PROJECT, env.ENTRY || "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: env.COMP, inputProps, chromiumOptions });
const total = Math.min(composition.durationInFrames, Number(env.MAXFRAMES || Infinity));
const n = Math.ceil(total / CHUNK);
console.log(`${env.COMP}: ${composition.width}x${composition.height} @${composition.fps}fps, ${total} frames, ${n} chunks, gl=${chromiumOptions.gl}, scale=${scale}, conc=${concurrency}`);
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  const out = path.join(OUTDIR, `chunk_${String(i).padStart(3, "0")}.mp4`);
  if (fs.existsSync(out)) { console.log(`chunk ${i + 1}/${n} already done, skipping`); continue; }
  const a = i * CHUNK, b = Math.min(total, a + CHUNK) - 1, tmp = out.replace(/\.mp4$/, ".part.mp4"), t = Date.now(); let last = 0;
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: tmp, frameRange: [a, b], scale, inputProps,
    chromiumOptions, concurrency, muted: true, timeoutInMilliseconds: 600000,
    onProgress: ({ progress }) => { const k = Math.floor(progress * 10); if (k > last && k < 10) { last = k; console.log(`chunk ${i + 1}/${n}  ${k * 10}%`); } } });
  fs.renameSync(tmp, out);   // only a finished chunk gets its final name, so a crash never leaves a broken "done" chunk
  const s = (Date.now() - t) / 1000;
  console.log(`chunk ${i + 1}/${n} done in ${s.toFixed(0)}s (${((b - a + 1) / s).toFixed(1)} frames/s)`);
}
fs.writeFileSync(path.join(OUTDIR, "fps.txt"), String(composition.fps));
console.log(`ALL CHUNKS DONE in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
