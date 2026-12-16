import { build } from "esbuild";
await build({ entryPoints: ["dev/harness.ts"], bundle: true, format: "esm", target: "es2022", outfile: "dev/dist/harness.js", sourcemap: true, logLevel: "warning", loader: { ".json": "json" } });
