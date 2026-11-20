// usage (from kit/test): node scripts/check.mjs   -> automatic "nothing passes through the car" test for the clip
import { createRequire } from "node:module"; import path from "node:path"; import url from "node:url"; import fs from "node:fs";
const here = path.dirname(url.fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(here, "../../../../../../../package.json"));
const { build } = require("esbuild");
const out = path.join(here, "../.check.mjs");
await build({ entryPoints: [path.join(here, "../src/choreo.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error", nodePaths: [path.resolve(here, "../../../../../../../node_modules")] });
const m = await import(url.pathToFileURL(out).href); fs.unlinkSync(out);
const bad = m.check(0.95, 1.0);
console.log(bad.length ? `FAIL ${bad.length}\n` + bad.slice(0, 40).join("\n") : "PASS: 90 frames, nobody inside the car body or the door swing");
process.exit(bad.length ? 1 : 0);
