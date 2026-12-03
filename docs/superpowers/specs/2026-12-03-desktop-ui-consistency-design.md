# Desktop UI Consistency (Plan C)

Date: 2026-12-03

## Goal

Keep the lightweight Tauri shell (no Electron). Make the desktop app feel consistent: remove web-only friction, then tighten editor/projects typography and control chrome. Verify asset add via + / double-click in the running desktop app.

## Non-goals

- Electron or alternative web shells
- Native UI rewrite / custom titlebar
- Full editor rebrand / landing telecine colors in the NLE
- Pointer-based in-app DnD rewrite (HTML5 path restored via `dragDropEnabled: false`)

## Phase A — Desktop shell

1. `isDesktopApp()` helper (Tauri globals).
2. Hide mobile + “designed for desktop” banners when `isDesktopApp()`.
3. Projects header uses Syne wordmark; denser layout closer to editor toolbar.
4. Manual test: import → drag to timeline (HTML5; `dragDropEnabled: false`) and + / double-click → clip at playhead.

## Phase B — Editor consistency (tight)

1. Body font IBM Plex Sans; display/titles Syne via `--font-body` / `--font-display`.
2. Align asset/text/shape card chrome and toolbar icon button sizes with the asset + control.
3. No new abstraction layers beyond the desktop helper.

## Success

- Desktop app opens without web mobile banner.
- Projects + editor share Syne / IBM Plex.
- + / double-click inserts at playhead in Tauri WebView.
- Asset drag → timeline: `dragDropEnabled: false` + memory payload + desktop pointer-drag fallback.
- Packaged builds: SPA shell (`_shell.html` → `index.html`) via `prepare-frontend.mjs`.

## Startup performance (desktop)

Keep Tauri (lightweight). Do **not** rewrite native UI for speed — bottlenecks are WebView loads.

- Skip react-scan + TanStack devtools under `TAURI_ENV_PLATFORM`
- Skip Google Fonts network; use system UI fonts (`.desktop-shell`)
- Quiet PostHog when no token; defer audio WASM until A/V clips or play
- **Editor open:** `hydrate` → full `workspace` immediately (no chrome-only stage); Projects page still prefetches chunks/WASM
- Side tabs (text/shape/transition/color/curves) stay lazy until opened
- Preview still needs WebGPU WASM after workspace mounts — that cost is the compositor, not the shell
- Production `tauri build` will still feel faster than `tauri dev` (unoptimized Rust + Vite)
