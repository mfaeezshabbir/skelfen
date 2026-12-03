import { useCallback, type DragEvent, type PointerEvent as ReactPointerEvent } from "react";

import {
  clearEditorDrag,
  startPointerEditorDrag,
  writeEditorDragTransfer,
  type EditorDragPayload,
} from "./editor-drag";
import { isDesktopApp } from "./is-desktop-app";

/** HTML5 drag on web; pointer-drag on desktop WebView2. */
export function useEditorDraggable(
  buildPayload: () => EditorDragPayload,
  opts?: { label?: string; thumbUrl?: string },
) {
  const onDragStart = useCallback(
    (e: DragEvent) => {
      writeEditorDragTransfer(e, buildPayload());
    },
    [buildPayload],
  );

  const onDragEnd = useCallback(() => clearEditorDrag(), []);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent) => {
      if (!isDesktopApp()) return;
      // Keep native button/link clicks working; only primary button starts a drag.
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button,a,input,textarea,[role='button']")) return;
      startPointerEditorDrag(buildPayload(), e.nativeEvent, opts);
    },
    [buildPayload, opts],
  );

  return {
    draggable: !isDesktopApp(),
    onDragStart,
    onDragEnd,
    onPointerDown: isDesktopApp() ? onPointerDown : undefined,
  };
}
