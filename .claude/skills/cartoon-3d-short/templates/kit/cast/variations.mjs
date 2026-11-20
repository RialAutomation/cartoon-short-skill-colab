// usage: node variations.mjs <out.png>   (bundles variations.ts with esbuild, draws it in headless Chromium, saves the PNG)
import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/");   // run from the repo root (esbuild comes from its node_modules)
const { build } = require("esbuild"); const { chromium } = require("playwright");
import fs from "node:fs"; import path from "node:path"; import url from "node:url";
const here = path.dirname(url.fileURLToPath(import.meta.url));
const out = process.argv[2] || "kit_cast_sheet.png";
const res = await build({ entryPoints: [path.join(here, "variations.ts")], bundle: true, write: false, format: "iife", logLevel: "error" });
const browser = await chromium.launch(); const page = await browser.newPage();
await page.setContent("<html><body style='margin:0;background:#fff'></body></html>");
await page.addScriptTag({ content: res.outputFiles[0].text });
const data = await page.evaluate(() => window.__png);
fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
await browser.close(); console.log("wrote", out);
