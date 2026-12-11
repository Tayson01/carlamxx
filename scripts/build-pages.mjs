// Turns the Worker build into a Cloudflare Pages "advanced mode" bundle: dist/client + dist/client/_worker.js.
// Run after `vite build` (see the build:pages script). Other hosts keep using `npm run build` unchanged.
import { cpSync, rmSync, writeFileSync, existsSync } from "node:fs";
if (!existsSync("dist/server/index.mjs")) throw new Error("Run `npm run build` first: dist/server/index.mjs is missing.");
rmSync("dist/client/_worker.js", { recursive: true, force: true });
cpSync("dist/server", "dist/client/_worker.js", { recursive: true });
rmSync("dist/client/_worker.js/wrangler.json", { force: true });
writeFileSync("dist/client/_worker.js/index.js", 'export { default } from "./index.mjs";\n');
console.log("Cloudflare Pages bundle ready in dist/client (with _worker.js)");
