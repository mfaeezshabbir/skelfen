import { useCallback, useEffect, useRef } from "react";

type Props = {
  scrub: number;
  onScrub: (t: number) => void;
};

export function InteractiveTimeline({ scrub, onScrub }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      onScrub(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)));
    },
    [onScrub],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      setFromClientX(e.clientX);
    };
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [setFromClientX]);

  return (
    <div
      role="slider"
      aria-label="Timeline playhead"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(scrub * 100)}
      tabIndex={0}
      className="flex touch-none gap-2 outline-none focus-visible:ring-1 focus-visible:ring-[var(--landing-cue)]"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") onScrub(Math.max(0, scrub - 0.02));
        if (e.key === "ArrowRight") onScrub(Math.min(1, scrub + 0.02));
      }}
    >
      <div className="flex w-8 shrink-0 flex-col justify-around py-1 font-[family-name:var(--font-display)] text-[10px] text-[var(--landing-steel)]">
        <span>V1</span>
        <span>A1</span>
      </div>
      <div
        ref={trackRef}
        className="relative min-w-0 flex-1 cursor-ew-resize space-y-2"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromClientX(e.clientX);
        }}
      >
        <div className="flex h-12 gap-1">
          {[
            { src: "/hero-asset-video.jpg", flex: 3 },
            { src: "/hero-asset-1.jpg", flex: 2 },
            { src: "/hero-asset-2.jpg", flex: 4 },
          ].map((c, i) => (
            <div
              key={i}
              className="relative min-w-0 overflow-hidden border border-[var(--landing-frost)]/10"
              style={{ flex: c.flex }}
            >
              <img
                src={c.src}
                alt=""
                className="size-full object-cover opacity-75"
                draggable={false}
              />
            </div>
          ))}
        </div>
        <div className="flex h-10 items-center border border-[var(--landing-splice)]/20 bg-[var(--landing-splice)]/10 px-2">
          <svg
            className="h-5 w-full text-[var(--landing-splice)]/60"
            viewBox="0 0 120 20"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,10 Q6,2 12,10 Q18,18 24,10 Q30,4 36,10 Q42,16 48,10 Q54,3 60,10 Q66,17 72,10 Q78,5 84,10 Q90,15 96,10 Q102,6 108,10 Q114,14 120,10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
        </div>
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--landing-splice)]"
          style={{ left: `${scrub * 100}%` }}
          aria-hidden="true"
        >
          <span className="absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-[var(--landing-splice)] shadow-[0_0_0_3px_rgba(255,90,69,0.25)]" />
        </div>
      </div>
    </div>
  );
}
