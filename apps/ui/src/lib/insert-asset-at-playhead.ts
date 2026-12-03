import { secondsToFrames } from "@skelfen/render-engine";

import type { MediaAsset } from "../components/timeline/use-asset-store";

import { useVideoEditorStore } from "../state/video-editor-store";

/** Place an asset on the timeline at the playhead (new track if occupied). */
export function insertAssetAtPlayhead(asset: MediaAsset): string | null {
  const store = useVideoEditorStore.getState();
  const {
    tracks,
    clips,
    currentFrame,
    addClipToTrack,
    addTrack,
    linkClipPair,
    setSelectedClipIds,
  } = store;

  if (asset.type === "lut") return null;

  const isAudio = asset.type === "audio";
  const requiredType = isAudio ? "audio" : "video";

  const candidateTracks = tracks
    .filter((t) => t.type === requiredType)
    .sort((a, b) => b.index - a.index);

  let targetTrack: (typeof candidateTracks)[number] | null = candidateTracks[0] ?? null;
  const durationFrames = secondsToFrames(asset.duration, store.settings.fps);

  if (targetTrack) {
    const occupied = clips.some(
      (c) =>
        c.trackId === targetTrack!.id &&
        c.startTime < currentFrame + durationFrames &&
        c.startTime + c.duration > currentFrame,
    );
    if (occupied) targetTrack = null;
  }

  let videoTrackId: string | undefined;
  let audioTrackId: string | undefined;
  if (!targetTrack) {
    const pair = addTrack();
    videoTrackId = pair.videoTrackId;
    audioTrackId = pair.audioTrackId;
  }

  const trackId = targetTrack?.id ?? (isAudio ? audioTrackId! : videoTrackId!);
  const clipType = asset.type === "audio" ? "audio" : asset.type === "image" ? "image" : "video";

  let transform: { scale_x: number; scale_y: number } | undefined;
  if ((asset.type === "video" || asset.type === "image") && asset.width && asset.height) {
    const scaleX = store.settings.width / asset.width;
    const scaleY = store.settings.height / asset.height;
    const scale = Math.min(scaleX, scaleY);
    transform = { scale_x: scale, scale_y: scale };
  }

  const clipId = addClipToTrack({
    type: clipType,
    trackId,
    startTime: currentFrame,
    duration: durationFrames,
    name: asset.name,
    assetId: asset.id,
    speed: 1,
    assetDuration: clipType === "image" ? undefined : durationFrames,
    transform,
  });

  if (asset.type === "video") {
    const pairedAudioTrackId = targetTrack?.pairedTrackId ?? audioTrackId;
    if (pairedAudioTrackId) {
      const audioClipId = addClipToTrack({
        type: "audio",
        trackId: pairedAudioTrackId,
        startTime: currentFrame,
        duration: durationFrames,
        name: `${asset.name} (Audio)`,
        assetId: asset.id,
        speed: 1,
        assetDuration: durationFrames,
      });
      linkClipPair(clipId, audioClipId);
    }
  }

  setSelectedClipIds([clipId]);
  return clipId;
}
