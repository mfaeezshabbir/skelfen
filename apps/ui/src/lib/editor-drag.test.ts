import { afterEach, describe, expect, it } from "vitest";

import {
  clearEditorDrag,
  fakeDataTransferForPayload,
  getEditorDrag,
  setEditorDrag,
  writeEditorDragTransfer,
} from "./editor-drag";

describe("editor-drag", () => {
  afterEach(() => clearEditorDrag());

  it("keeps payload in memory for WebView2 drops", () => {
    setEditorDrag({
      kind: "asset",
      id: "a1",
      assetType: "video",
      duration: 12,
    });
    expect(getEditorDrag()).toMatchObject({ kind: "asset", id: "a1" });
  });

  it("writes text/plain asset marker into transfer", () => {
    const map = new Map<string, string>();
    writeEditorDragTransfer(
      {
        dataTransfer: {
          setData: (k, v) => map.set(k, v),
        },
      },
      { kind: "asset", id: "clip-9", assetType: "image", duration: 5 },
    );
    expect(map.get("text/plain")).toBe("skelfen-asset:clip-9");
    expect(getEditorDrag()).toMatchObject({ id: "clip-9" });
  });

  it("fakeDataTransferForPayload round-trips asset id", () => {
    const dt = fakeDataTransferForPayload({
      kind: "asset",
      id: "z",
      assetType: "audio",
      duration: 3,
    });
    expect(dt.getData("application/x-asset-id") || dt.getData("text/plain")).toContain("z");
  });
});
