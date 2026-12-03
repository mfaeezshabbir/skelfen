import {
  secondsToFrames,
  type LineBox,
  type LineStyle,
  type ShapeBox,
  type ShapeStyle,
  type ShapeType,
  type TextBox,
  type TextStyle,
} from "@skelfen/render-engine";

import { useVideoEditorStore } from "../state/video-editor-store";

function resolveVideoTrackId(durationFrames: number): string {
  const store = useVideoEditorStore.getState();
  const { tracks, clips, currentFrame, addTrack } = store;

  const candidateTracks = tracks
    .filter((t) => t.type === "video")
    .sort((a, b) => b.index - a.index);

  let targetTrack: (typeof candidateTracks)[number] | null = candidateTracks[0] ?? null;
  if (targetTrack) {
    const occupied = clips.some(
      (c) =>
        c.trackId === targetTrack!.id &&
        c.startTime < currentFrame + durationFrames &&
        c.startTime + c.duration > currentFrame,
    );
    if (occupied) targetTrack = null;
  }

  if (!targetTrack) {
    return addTrack().videoTrackId;
  }
  return targetTrack.id;
}

export function insertTextPresetAtPlayhead(template: {
  name: string;
  text: string;
  style: TextStyle;
  box: TextBox;
  defaultDuration: number;
}): string {
  const store = useVideoEditorStore.getState();
  const duration = secondsToFrames(template.defaultDuration, store.settings.fps);
  const trackId = resolveVideoTrackId(duration);
  const clipId = store.addClipToTrack({
    type: "text",
    trackId,
    startTime: store.currentFrame,
    duration,
    name: template.name,
    speed: 1,
    text: template.text,
    textStyle: template.style,
    textBox: template.box,
  });
  store.setSelectedClipIds([clipId]);
  return clipId;
}

export function insertShapePresetAtPlayhead(template: {
  name: string;
  shape: ShapeType;
  style: ShapeStyle;
  box: ShapeBox;
  defaultDuration: number;
}): string {
  const store = useVideoEditorStore.getState();
  const duration = secondsToFrames(template.defaultDuration, store.settings.fps);
  const trackId = resolveVideoTrackId(duration);
  const clipId = store.addClipToTrack({
    type: "shape",
    trackId,
    startTime: store.currentFrame,
    duration,
    name: template.name,
    speed: 1,
    shape: template.shape,
    shapeStyle: template.style,
    shapeBox: template.box,
  });
  store.setSelectedClipIds([clipId]);
  return clipId;
}

export function insertLinePresetAtPlayhead(template: {
  name: string;
  style: LineStyle;
  box: LineBox;
  defaultDuration: number;
}): string {
  const store = useVideoEditorStore.getState();
  const duration = secondsToFrames(template.defaultDuration, store.settings.fps);
  const trackId = resolveVideoTrackId(duration);
  const clipId = store.addClipToTrack({
    type: "line",
    trackId,
    startTime: store.currentFrame,
    duration,
    name: template.name,
    speed: 1,
    lineStyle: template.style,
    lineBox: template.box,
  });
  store.setSelectedClipIds([clipId]);
  return clipId;
}
