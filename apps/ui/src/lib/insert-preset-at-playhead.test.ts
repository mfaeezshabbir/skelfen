import { beforeEach, describe, expect, it } from "vitest";

import { useVideoEditorStore } from "../state/video-editor-store";
import {
  insertLinePresetAtPlayhead,
  insertShapePresetAtPlayhead,
  insertTextPresetAtPlayhead,
} from "./insert-preset-at-playhead";

describe("insert presets at playhead", () => {
  beforeEach(() => {
    useVideoEditorStore.getState().resetStore();
    useVideoEditorStore.getState().addTrack();
    useVideoEditorStore.getState().setCurrentFrame(5);
  });

  it("inserts text at the playhead", () => {
    const id = insertTextPresetAtPlayhead({
      name: "Title",
      text: "Hello",
      style: {
        font_family: "Inter",
        font_size: 72,
        font_weight: 700,
        italic: false,
        color: [1, 1, 1, 1],
        text_align: "Center",
        vertical_align: "Middle",
        line_height: 1.2,
        letter_spacing: 0,
      },
      box: { x: 10, y: 40, width: 80, height: 20 },
      defaultDuration: 5,
    });
    const clip = useVideoEditorStore.getState().clips.find((c) => c.id === id);
    expect(clip?.type).toBe("text");
    expect(clip?.startTime).toBe(5);
  });

  it("inserts shape and line presets", () => {
    const shapeId = insertShapePresetAtPlayhead({
      name: "Rectangle",
      shape: "Rectangle",
      style: { fill: [1, 1, 1, 1], stroke_width: 0, corner_radius: 0 },
      box: { x: 30, y: 25, width: 40, height: 50 },
      defaultDuration: 5,
    });
    const lineId = insertLinePresetAtPlayhead({
      name: "Line",
      style: {
        stroke: [1, 1, 1, 1],
        stroke_width: 2,
        stroke_style: "Solid",
        start_head: { type: "None", size: 10 },
        end_head: { type: "None", size: 10 },
      },
      box: { x1: 25, y1: 50, x2: 75, y2: 50 },
      defaultDuration: 5,
    });
    const clips = useVideoEditorStore.getState().clips;
    expect(clips.find((c) => c.id === shapeId)?.type).toBe("shape");
    expect(clips.find((c) => c.id === lineId)?.type).toBe("line");
  });
});
