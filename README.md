# Skelfen

A professional-grade NLE video editor that runs in the browser and as a Tauri desktop app, powered by WebGPU and Rust/WASM.

Skelfen is based on [Tooscut](https://github.com/mohebifar/tooscut) by [Mohamad Mohebifar](https://github.com/mohebifar), who wrote the editor, the WebGPU compositor and the Rust/WASM engine. Skelfen adds a Tauri desktop app, a release pipeline for Windows, macOS and Linux installers, and its own branding. See [NOTICE](./NOTICE).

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

[Elastic License 2.0](./LICENSE), the license of [Tooscut](https://github.com/mohebifar/tooscut), which Skelfen is based on. The licensor is the Tooscut author. See [NOTICE](./NOTICE) for what Skelfen changes.
