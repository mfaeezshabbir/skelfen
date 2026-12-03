import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
/**
 * Smoke-test the packaged SPA in apps/desktop/dist (no full installer).
 * - index.html exists and asset refs resolve on disk
 * - static server returns 200 for shell + JS entry + wasm
 */
import { createServer } from "node:http";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const indexPath = join(dist, "index.html");

function fail(msg) {
  console.error(`SMOKE FAIL: ${msg}`);
  process.exit(1);
}

if (!existsSync(indexPath)) fail("missing dist/index.html — run prepare-frontend.mjs first");

const html = readFileSync(indexPath, "utf8");
if (!html.includes("<!DOCTYPE html") && !html.includes("<!doctype html")) {
  fail("index.html is not HTML");
}

const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const localRefs = refs.filter((r) => r.startsWith("./") || r.startsWith("assets/"));
const badAbs = refs.filter((r) => r.startsWith("/./") || r.startsWith("/assets/"));
if (badAbs.length) fail(`absolute asset URLs break Tauri: ${badAbs.slice(0, 5).join(", ")}`);

for (const ref of localRefs) {
  const rel = ref.replace(/^\.\//, "");
  const full = join(dist, rel);
  if (!existsSync(full)) fail(`missing asset ${ref}`);
}

const entry = localRefs.find((r) => /assets\/index-.*\.js$/.test(r));
if (!entry) fail("no module entry script in index.html");

const assetFiles = readdirSync(join(dist, "assets"));
const wasmName = assetFiles.find((f) => f.startsWith("compositor_bg") && f.endsWith(".wasm"));
if (!wasmName) fail("missing compositor wasm in dist/assets");

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".wasm": "application/wasm",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const filePath = join(dist, urlPath === "/" ? "index.html" : urlPath.replace(/^\//, ""));
  if (!filePath.startsWith(dist) || !existsSync(filePath) || statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("missing");
    return;
  }
  res.writeHead(200, {
    "content-type": mime[extname(filePath)] || "application/octet-stream",
    "cross-origin-opener-policy": "same-origin",
    "cross-origin-embedder-policy": "credentialless",
  });
  res.end(readFileSync(filePath));
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

async function check(path) {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) fail(`${path} → HTTP ${res.status}`);
  return res;
}

const indexRes = await check("/");
const indexBody = await indexRes.text();
if (!indexBody.includes("Skelfen")) fail("shell HTML missing Skelfen title/brand");

const entryPath = "/" + entry.replace(/^\.\//, "");
const jsRes = await check(entryPath);
const jsType = jsRes.headers.get("content-type") || "";
if (!jsType.includes("javascript")) fail(`entry content-type ${jsType}`);

await check(`/assets/${wasmName}`);
await check("/hero-preview.mp4");

server.close();
console.log("SMOKE OK: SPA shell + entry + wasm + media resolve");
console.log(`  entry: ${entry}`);
console.log(`  wasm:  ${wasmName}`);
console.log(`  refs:  ${localRefs.length} local assets on disk`);
