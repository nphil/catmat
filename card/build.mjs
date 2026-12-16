// Builds the single-file card bundle that the integration serves at /catmat_static/catmat-card.js.
import { mkdirSync, statSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const out = new URL("../custom_components/catmat/www/catmat-card.js", import.meta.url).pathname;
mkdirSync(new URL("../custom_components/catmat/www/", import.meta.url), { recursive: true });

await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  format: "esm",
  target: "es2021",
  minify: true,
  legalComments: "none",
  outfile: out,
  logLevel: "warning",
});

const raw = statSync(out).size;
const gz = gzipSync(readFileSync(out)).length;
console.log(`catmat-card.js ${(raw / 1024).toFixed(1)} KiB raw, ${(gz / 1024).toFixed(1)} KiB gzip`);
const budget = 150 * 1024;
if (gz > budget) {
  console.error(`over the ${budget / 1024} KiB gzip budget`);
  process.exit(1);
}
