import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const uiRoot = join(root, "../ui");
const uiPublic = join(uiRoot, ".output/public");

// Build UI in desktop SPA mode (static shell + client router).
const env = {
  ...process.env,
  TAURI_ENV_PLATFORM: process.env.TAURI_ENV_PLATFORM || process.platform,
};
const build = spawnSync("pnpm", ["--filter", "@skelfen/ui", "build"], {
  cwd: join(root, "../.."),
  env,
  stdio: "inherit",
  shell: true,
});
if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

if (existsSync(uiPublic)) {
  cpSync(uiPublic, dist, { recursive: true });
}

// TanStack SPA shell is `_shell.html`; Tauri expects `index.html`.
const shell = join(dist, "_shell.html");
const indexHtml = join(dist, "index.html");
if (existsSync(shell) && !existsSync(indexHtml)) {
  renameSync(shell, indexHtml);
} else if (existsSync(shell) && existsSync(indexHtml)) {
  rmSync(indexHtml);
  renameSync(shell, indexHtml);
}

if (!existsSync(indexHtml)) {
  const assetsDir = join(dist, "assets");
  const entry =
    existsSync(assetsDir) && readdirSync(assetsDir).find((f) => /^index-.*\.js$/.test(f));
  writeFileSync(
    indexHtml,
    `<!doctype html>
<html lang="en" class="dark desktop-shell">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Skelfen</title>
    ${entry ? `<script type="module" src="./assets/${entry}"></script>` : ""}
  </head>
  <body>
    <div id="root"></div>
    ${
      entry
        ? ""
        : `<main style="font-family: system-ui; padding: 2rem">
      <h1>Skelfen</h1>
      <p>Frontend build produced no SPA shell.</p>
    </main>`
    }
  </body>
</html>
`,
  );
}

// Prerender emits broken `/./assets/...` (and sometimes `/assets/...`) with relative base.
// Tauri custom-protocol needs true relative URLs.
let html = readFileSync(indexHtml, "utf8");
html = html
  .replaceAll('"/./assets/', '"./assets/')
  .replaceAll("'././assets/", "'./assets/")
  .replaceAll('"/assets/', '"./assets/')
  .replaceAll("'/assets/", "'./assets/");
writeFileSync(indexHtml, html);

console.log(`Prepared frontend at ${dist}`);
