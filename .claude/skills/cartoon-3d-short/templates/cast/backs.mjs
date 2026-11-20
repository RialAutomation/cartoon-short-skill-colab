// usage (repo root): node .claude/skills/cartoon-3d-short/templates/cast/backs.mjs <out.png> [backs|poses|outfits]
import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/");
const { build } = require("esbuild"); const { chromium } = require("playwright");
import fs from "node:fs"; import path from "node:path"; import url from "node:url";
const here = path.dirname(url.fileURLToPath(import.meta.url));
const [out = "backs.png", mode = "backs"] = process.argv.slice(2);
const res = await build({ entryPoints: [path.join(here, "backs.ts")], bundle: true, write: false, format: "iife", logLevel: "error" });
const browser = await chromium.launch(); const page = await browser.newPage();
page.on("pageerror", (e) => console.log("ERR", e.message));
await page.setContent("<html><body style='margin:0;background:#fff'></body></html>");
await page.evaluate((m) => { window.__mode = m; }, mode);
await page.addScriptTag({ content: res.outputFiles[0].text });
fs.writeFileSync(out, Buffer.from((await page.evaluate(() => window.__png)).split(",")[1], "base64"));
await browser.close(); console.log("wrote", out);
