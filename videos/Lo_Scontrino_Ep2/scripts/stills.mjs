// usage (from videos/Lo_Scontrino): SHOT=hook node scripts/stills.mjs out/look/hook_ 0 [scale]
import fs from "node:fs"; import path from "node:path";
const tmp = path.resolve("out/.tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [prefix, frames, scale = "0.6666666666666666"] = process.argv.slice(2);
fs.mkdirSync(path.dirname(prefix), { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" };
const shots = (process.env.SHOT || "hook").split(",");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
for (const shot of shots) {
  const inputProps = { shot, ...(process.env.PROPS ? JSON.parse(process.env.PROPS) : {}) };
  const composition = await selectComposition({ serveUrl, id: process.env.COMP || "Film", browserExecutable, chromiumOptions, inputProps });
  for (const f of frames.split(",").map(Number)) {
    const t0 = Date.now();
    await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${shot}_${f}.jpg`, imageFormat: "jpeg", jpegQuality: 92, scale: Number(scale), browserExecutable, chromiumOptions, inputProps, timeoutInMilliseconds: 600000,
      onBrowserLog: (l) => { if (l.type === "error" || l.type === "warning") console.log("[" + l.type + "]", l.text.slice(0, 300)); } });
    console.log("still", shot, f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
  }
}
