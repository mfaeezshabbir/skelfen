# Skelfen Desktop App Design

Date: 2026-12-03

## Goal

Ship a native desktop window for Skelfen that reuses the existing editor (`apps/ui` + `@skelfen/render-engine` WASM) instead of rewriting the NLE UI.

## Approaches considered

1. **Tauri 2 shell (chosen)** — Rust host + WebView2 loads the existing React/Vite UI. Smallest path to a real desktop app; keeps WebGPU/WebCodecs path intact.
2. **Native Rust UI** — egui/iced rewrite of timeline/panels. Years of UI work; rejects reuse of the current editor.
3. **Hybrid later** — Same as (1) for v1, with optional Rust commands for file/export later. Deferred until a concrete native gap appears.

## Decision

**v1 = Tauri 2 shell wrapping `apps/ui`.** Identifier: `app.skelfen.desktop`.

## Architecture

```
apps/desktop/                 # pnpm package @skelfen/desktop
  package.json                # tauri CLI scripts
  src-tauri/                  # standalone Cargo project (NOT in WASM workspace)
    tauri.conf.json
    src/{main,lib}.rs
    capabilities/default.json
apps/ui/                      # existing editor (unchanged product surface)
packages/render-engine/       # WASM compositor (unchanged)
crates/                       # WASM crates (unchanged)
```

Dev flow:

1. `pnpm --filter @skelfen/desktop tauri dev`
2. Tauri runs `pnpm --filter @skelfen/ui dev` (port 4200, strict)
3. WebView loads `http://localhost:4200`

Prod flow:

1. Build UI static/client assets
2. Tauri bundles `frontendDist` and produces a Windows installer/exe

## Boundaries

- **In v1:** window chrome, app identity, load existing editor, basic capability allowlist.
- **Out of v1:** native file dialogs replacing File System Access API, moving compositor off WASM, custom menus beyond defaults, auto-update, code signing.

## Data flow

- UI state stays in the web layer (Zustand/Dexie) as today.
- GPU compositing stays in WASM/WebGPU inside the WebView.
- Rust side is a thin host; no editor domain logic in v1.

## Risks

- Windows build needs MSVC + Windows SDK (`kernel32.lib`) and WebView2.
- TanStack Start/Nitro production output has no static `index.html`; `tauri build` currently packages a placeholder under `apps/desktop/dist`. `pnpm dev:desktop` (Vite on :4200) is the v1 success gate for the real editor.
- COOP/COEP headers required for workers must remain set in the served UI.
