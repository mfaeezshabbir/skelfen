import { beforeEach, describe, expect, it } from "vitest";

import type { MediaAsset } from "../components/timeline/use-asset-store";

import { useVideoEditorStore } from "../state/video-editor-store";
import { insertAssetAtPlayhead } from "./insert-asset-at-playhead";

const sampleVideo = {
  id: "asset-1",
  name: "clip.mp4",
  type: "video" as const,
  size: 1024,
  duration: 2,
  width: 1920,
  height: 1080,
  createdAt: Date.now(),
} as unknown as MediaAsset;

describe("insertAssetAtPlayhead", () => {
  beforeEach(() => {
    useVideoEditorStore.getState().resetStore();
    useVideoEditorStore.getState().addTrack();
    useVideoEditorStore.getState().setCurrentFrame(10);
  });

  it("adds a video clip at the playhead and selects it", () => {
    const clipId = insertAssetAtPlayhead(sampleVideo);
    expect(clipId).toBeTruthy();

    const { clips, selectedClipIds, currentFrame } = useVideoEditorStore.getState();
    const video = clips.find((c) => c.id === clipId);
    expect(video?.type).toBe("video");
    expect(video?.startTime).toBe(currentFrame);
    expect(selectedClipIds).toEqual([clipId]);
    expect(clips.some((c) => c.type === "audio" && c.linkedClipId === clipId)).toBe(true);
  });
});
