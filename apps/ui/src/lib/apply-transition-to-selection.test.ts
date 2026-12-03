import { beforeEach, describe, expect, it } from "vitest";

import { useVideoEditorStore } from "../state/video-editor-store";
import { applyTransitionToSelection } from "./apply-transition-to-selection";
import { insertTextPresetAtPlayhead } from "./insert-preset-at-playhead";

describe("applyTransitionToSelection", () => {
  beforeEach(() => {
    useVideoEditorStore.getState().resetStore();
    useVideoEditorStore.getState().addTrack();
  });

  it("returns false with no selection", () => {
    expect(
      applyTransitionToSelection({
        type: "Fade",
        defaultDuration: 0.5,
        defaultEasing: "EaseInOut",
      }),
    ).toBe(false);
  });

  it("applies an out transition on the selected clip", () => {
    const clipId = insertTextPresetAtPlayhead({
      name: "Title",
      text: "Hi",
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

    expect(
      applyTransitionToSelection({
        type: "Fade",
        defaultDuration: 0.5,
        defaultEasing: "EaseInOut",
      }),
    ).toBe(true);

    const clip = useVideoEditorStore.getState().clips.find((c) => c.id === clipId);
    expect(clip && "transitionOut" in clip ? clip.transitionOut?.type : undefined).toBe("Fade");
  });
});
