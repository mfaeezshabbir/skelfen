# Skelfen

A professional-grade NLE video editor that runs in the browser and as a Tauri desktop app, powered by WebGPU and Rust/WASM.

## Features

- **GPU-Accelerated Rendering** — WebGPU compositing via Rust/WASM
- **Multi-Track Timeline** — Canvas-rendered timeline with video and audio tracks
- **Keyframe Animation** — Animate properties with bezier easing
- **Local-First** — Media stays on your machine
- **Desktop + Web** — Tauri shell and browser editor

## Getting Started

```bash
pnpm install
pnpm build:wasm   # requires Rust + wasm-pack
pnpm --filter @skelfen/render-engine build
pnpm dev
```

UI: [http://localhost:4200](http://localhost:4200). Desktop: `pnpm dev:desktop`.

### Downloads

- **Web:** Vercel deployment / local UI → Start a project
- **Desktop:** [GitHub Releases](https://github.com/mfaeezshabbir/skelfen/releases/latest)

Pipeline details: [docs/PIPELINE.md](./docs/PIPELINE.md).

## License

[Skelfen Attribution License](./LICENSE) — Copyright © 2026 Muhammad Faeez Shabbir.

You may copy, modify, and redistribute Skelfen. You must always credit **Muhammad Faeez Shabbir** as the original author, and you may not present this software as your original work without that credit. See [NOTICE](./NOTICE).
