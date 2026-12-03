import { initCompositorWasm } from "@skelfen/render-engine";

/** Kick off workspace chunk downloads so Suspense rarely blocks. */
export function prefetchEditorWorkspaceChunks() {
  void import("../components/editor/preview-panel");
  void import("../components/editor/timeline-panel");
  void import("../components/editor/asset-panel");
  void import("../components/editor/properties-panel");
  void import("../components/editor/playback-controls");
  void import("../components/editor/toolbar");
}

/**
 * Download + compile compositor WASM on the main thread so the later worker
 * fetch hits cache. Safe to call without a canvas.
 */
export function warmCompositorWasm() {
  return initCompositorWasm().catch((err: unknown) => {
    console.warn("[warm-editor-boot] compositor WASM warm failed:", err);
  });
}
