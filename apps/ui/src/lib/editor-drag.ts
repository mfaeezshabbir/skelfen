/**
 * In-app drag payload stored in memory.
 * WebView2 (Tauri) often drops custom `application/x-*` MIME types from dataTransfer,
 * so timeline dragover/drop must not rely on those alone.
 *
 * Desktop also uses pointer-drag (see startPointerEditorDrag) because HTML5 DnD
 * remains flaky even with dragDropEnabled: false.
 */

export type EditorDragPayload =
  | {
      kind: "asset";
      id: string;
      assetType: "video" | "audio" | "image" | "lut";
      duration: number;
    }
  | {
      kind: "text-template";
      data: string;
      duration: number;
    }
  | {
      kind: "shape-template";
      data: string;
      duration: number;
    }
  | {
      kind: "line-template";
      data: string;
      duration: number;
    }
  | {
      kind: "transition";
      data: string;
      duration: number;
    }
  | {
      kind: "cross-transition";
      data: string;
      duration: number;
    };

export const POINTER_DROP_EVENT = "skelfen-pointer-drop";

export type PointerDropDetail = {
  clientX: number;
  clientY: number;
  payload: EditorDragPayload;
};

let activeDrag: EditorDragPayload | null = null;

export function setEditorDrag(payload: EditorDragPayload | null) {
  activeDrag = payload;
}

export function getEditorDrag(): EditorDragPayload | null {
  return activeDrag;
}

export function clearEditorDrag() {
  activeDrag = null;
}

/** Call once from the editor shell so dragend always clears stale payloads. */
export function installEditorDragClearListener() {
  const onEnd = () => clearEditorDrag();
  window.addEventListener("dragend", onEnd);
  return () => window.removeEventListener("dragend", onEnd);
}

type TransferLike = {
  setData: (format: string, data: string) => void;
  effectAllowed?: string;
};

/** Fill dataTransfer for web HTML5 path; also always set memory. */
export function writeEditorDragTransfer(
  e: { dataTransfer: TransferLike | null },
  payload: EditorDragPayload,
) {
  setEditorDrag(payload);
  const dt = e.dataTransfer;
  if (!dt) return;
  dt.effectAllowed = "copy";
  switch (payload.kind) {
    case "asset":
      dt.setData("text/plain", `skelfen-asset:${payload.id}`);
      dt.setData("application/x-asset-id", payload.id);
      dt.setData(`application/x-asset-type-${payload.assetType}`, "");
      dt.setData(`application/x-asset-duration-${payload.duration}`, "");
      break;
    case "text-template":
      dt.setData("text/plain", `skelfen-text:${payload.data}`);
      dt.setData("application/x-text-template", payload.data);
      break;
    case "shape-template":
      dt.setData("text/plain", `skelfen-shape:${payload.data}`);
      dt.setData("application/x-shape-template", payload.data);
      break;
    case "line-template":
      dt.setData("text/plain", `skelfen-line:${payload.data}`);
      dt.setData("application/x-line-template", payload.data);
      break;
    case "transition":
      dt.setData("text/plain", `skelfen-transition:${payload.data}`);
      dt.setData("application/x-transition-type", "");
      dt.setData("application/x-transition-data", payload.data);
      dt.setData(`application/x-transition-duration-${payload.duration}`, "");
      break;
    case "cross-transition":
      dt.setData("text/plain", `skelfen-cross-transition:${payload.data}`);
      dt.setData("application/x-cross-transition-type", "");
      dt.setData("application/x-cross-transition-data", payload.data);
      dt.setData(`application/x-transition-duration-${payload.duration}`, "");
      break;
  }
}

/**
 * Pointer-based drag for desktop WebView2. After a small move threshold, shows a
 * ghost and on pointerup dispatches POINTER_DROP_EVENT over the timeline.
 */
export function startPointerEditorDrag(
  payload: EditorDragPayload,
  e: Pick<PointerEvent, "clientX" | "clientY" | "pointerId" | "button">,
  opts?: { label?: string; thumbUrl?: string },
) {
  if (e.button !== 0) return;

  const startX = e.clientX;
  const startY = e.clientY;
  let active = false;
  let ghost: HTMLDivElement | null = null;

  const cleanup = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    ghost?.remove();
    ghost = null;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  };

  const ensureGhost = (x: number, y: number) => {
    if (ghost) return;
    ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, {
      position: "fixed",
      left: "0",
      top: "0",
      zIndex: "99999",
      pointerEvents: "none",
      width: "120px",
      borderRadius: "6px",
      overflow: "hidden",
      border: "1px solid rgba(215,226,234,0.25)",
      background: "#10161c",
      boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
      transform: `translate(${x + 12}px, ${y + 12}px)`,
      opacity: "0.95",
    } as CSSStyleDeclaration);
    if (opts?.thumbUrl) {
      const img = document.createElement("img");
      img.src = opts.thumbUrl;
      Object.assign(img.style, {
        width: "100%",
        height: "68px",
        objectFit: "cover",
        display: "block",
      });
      ghost.appendChild(img);
    }
    const label = document.createElement("div");
    label.textContent = opts?.label ?? payload.kind;
    Object.assign(label.style, {
      padding: "4px 6px",
      fontSize: "10px",
      color: "#d7e2ea",
      fontFamily: "system-ui,sans-serif",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    });
    ghost.appendChild(label);
    document.body.appendChild(ghost);
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
  };

  const onMove = (ev: PointerEvent) => {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (!active && dx * dx + dy * dy < 25) return;
    if (!active) {
      active = true;
      setEditorDrag(payload);
      ensureGhost(ev.clientX, ev.clientY);
    }
    if (ghost) {
      ghost.style.transform = `translate(${ev.clientX + 12}px, ${ev.clientY + 12}px)`;
    }
  };

  const onUp = (ev: PointerEvent) => {
    const wasActive = active;
    cleanup();
    if (!wasActive) {
      clearEditorDrag();
      return;
    }
    const detail: PointerDropDetail = {
      clientX: ev.clientX,
      clientY: ev.clientY,
      payload,
    };
    window.dispatchEvent(new CustomEvent(POINTER_DROP_EVENT, { detail }));
    // Leave payload until timeline consumes it; clear on next tick if unused.
    void Promise.resolve().then(() => {
      if (getEditorDrag() === payload) clearEditorDrag();
    });
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}

/** Build a DataTransfer-like object for pointer drops (memory is source of truth). */
export function fakeDataTransferForPayload(payload: EditorDragPayload): DataTransfer {
  const map = new Map<string, string>();
  const types: string[] = [];
  const dt = {
    getData: (format: string) => map.get(format) ?? "",
    setData: (format: string, data: string) => {
      map.set(format, data);
      if (!types.includes(format)) types.push(format);
    },
    clearData: () => map.clear(),
    get types() {
      return types;
    },
    files: [] as unknown as FileList,
    items: [] as unknown as DataTransferItemList,
    effectAllowed: "all" as DataTransfer["effectAllowed"],
    dropEffect: "copy" as DataTransfer["dropEffect"],
    setDragImage: () => {},
  };
  writeEditorDragTransfer({ dataTransfer: dt }, payload);
  return dt as unknown as DataTransfer;
}
