import { secondsToFrames, type EasingPreset, type TransitionType } from "@skelfen/render-engine";

import { useVideoEditorStore } from "../state/video-editor-store";

/** Apply a clip transition to the selected non-audio clip (out edge by default). */
export function applyTransitionToSelection(template: {
  type: TransitionType;
  defaultDuration: number;
  defaultEasing: EasingPreset;
}): boolean {
  const store = useVideoEditorStore.getState();
  const clip = store.clips.find((c) => store.selectedClipIds.includes(c.id) && c.type !== "audio");
  if (!clip) return false;

  store.setClipTransitionOut(clip.id, {
    type: template.type,
    duration: secondsToFrames(template.defaultDuration, store.settings.fps),
    easing: { preset: template.defaultEasing },
  });
  return true;
}
