import type { ReactNode } from "react";

import { useState } from "react";

import { LandingGradePanel } from "./landing-grade";
import { InteractiveTimeline } from "./landing-timeline";

const TRANSITIONS = [
  { src: "/transitions/Dissolve.webm", name: "Dissolve" },
  { src: "/transitions/WipeLeft.webm", name: "Wipe" },
  { src: "/transitions/ZoomIn.webm", name: "Zoom" },
  { src: "/transitions/SlideRight.webm", name: "Slide" },
  { src: "/transitions/FlipH.webm", name: "Flip" },
  { src: "/transitions/Fade.webm", name: "Fade" },
] as const;

export function FeatureSection() {
  const [scrub, setScrub] = useState(0.4);

  return (
    <div id="features" className="mx-auto w-full max-w-[1400px] scroll-mt-24 px-5 md:px-8">
      <section className="border-t border-[var(--landing-frost)]/10 pt-16 md:pt-24">
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
            Transitions that actually play
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
            Real WebM previews from the editor — not stock icons.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {TRANSITIONS.map((t) => (
            <figure key={t.src} className="group relative aspect-[4/3] overflow-hidden bg-black">
              <video
                src={t.src}
                className="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                autoPlay
                loop
                muted
                playsInline
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-2 font-[family-name:var(--font-display)] text-[11px] text-[var(--landing-frost)]">
                {t.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        id="signal"
        className="scroll-mt-24 border-t border-[var(--landing-frost)]/10 pt-16 md:pt-24"
      >
        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-16">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
              Scopes on the cut
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
              Waveform, RGB parade, and vectors for grade checks — same GPU path as preview.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ScopePanel title="Y waveform">
              <WaveformScope />
            </ScopePanel>
            <ScopePanel title="RGB parade">
              <RgbParade />
            </ScopePanel>
            <ScopePanel title="Vectors" className="sm:col-span-2">
              <VectorScope />
            </ScopePanel>
          </div>
        </div>
      </section>

      <section
        id="grade"
        className="scroll-mt-24 border-t border-[var(--landing-frost)]/10 pt-16 md:pt-24"
      >
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
              Wheels and curves
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
              Lift / Gamma / Gain wheels and RGB curves shaped like the grading panel in the editor.
            </p>
          </div>
          <LandingGradePanel />
        </div>
      </section>

      <section className="border-t border-[var(--landing-frost)]/10 pt-16 md:pt-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
              Frame-true timeline
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
              Multi-track A/V, linked clips, ripples, markers. Drag the playhead.
            </p>
            <div className="mt-8 border border-[var(--landing-frost)]/12 bg-[var(--landing-bay)] p-3">
              <InteractiveTimeline scrub={scrub} onScrub={setScrub} />
            </div>
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
              Media stays local
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
              Sources on disk. File handles in the project — no upload farm.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-2">
              <MediaTile src="/hero-asset-video.jpg" label="B-roll" video="/hero-preview.mp4" />
              <MediaTile src="/hero-asset-1.jpg" label="Still 01" />
              <MediaTile src="/hero-asset-2.jpg" label="Still 02" />
              <MediaTile src="/hero-preview.jpg" label="Plate" video="/transitions/ZoomIn.webm" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--landing-frost)]/10 py-16 md:py-24">
        <div className="grid items-end gap-8 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
              Export without a queue
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
              Hardware H.264 on the same compositor you previewed. Throughput stays on-device.
            </p>
          </div>
          <ExportGraph />
        </div>
      </section>
    </div>
  );
}

function ScopePanel({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border border-[var(--landing-frost)]/12 bg-[var(--landing-ink)] p-3 ${className}`}
    >
      <p className="mb-2 font-[family-name:var(--font-display)] text-[11px] text-[var(--landing-steel)]">
        {title}
      </p>
      {children}
    </div>
  );
}

function WaveformScope() {
  return (
    <svg viewBox="0 0 220 90" className="h-24 w-full" aria-hidden="true">
      <defs>
        <linearGradient id="wf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--landing-cue)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--landing-cue)" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {[22, 45, 68].map((y) => (
        <line
          key={y}
          x1="0"
          y1={y}
          x2="220"
          y2={y}
          stroke="var(--landing-frost)"
          strokeOpacity="0.08"
        />
      ))}
      <path
        className="landing-wave"
        d="M0 70 C18 40, 28 78, 44 52 S72 20, 90 48 S120 80, 140 42 S170 18, 190 50 S210 72, 220 38"
        fill="url(#wf)"
        stroke="var(--landing-cue)"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function RgbParade() {
  const channels = [
    { color: "#ff5a45", vals: [40, 55, 48, 72, 60, 44, 78, 52, 66, 38, 70, 58] },
    { color: "#5ec8d8", vals: [52, 42, 68, 50, 74, 46, 58, 80, 44, 62, 54, 70] },
    { color: "#7dcea0", vals: [35, 60, 42, 55, 48, 72, 40, 66, 58, 45, 76, 50] },
  ];
  return (
    <div className="flex h-24 gap-3">
      {channels.map((ch, ci) => (
        <div key={ci} className="flex flex-1 items-end gap-px">
          {ch.vals.map((v, i) => (
            <span
              key={i}
              className="landing-bar min-w-0 flex-1"
              style={{
                height: `${v}%`,
                background: ch.color,
                animationDelay: `${(ci * 12 + i) * 30}ms`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function VectorScope() {
  return (
    <svg viewBox="0 0 280 100" className="h-28 w-full" aria-hidden="true">
      <circle
        cx="140"
        cy="50"
        r="38"
        fill="none"
        stroke="var(--landing-frost)"
        strokeOpacity="0.12"
      />
      <circle
        cx="140"
        cy="50"
        r="22"
        fill="none"
        stroke="var(--landing-frost)"
        strokeOpacity="0.1"
      />
      <line x1="140" y1="12" x2="140" y2="88" stroke="var(--landing-frost)" strokeOpacity="0.1" />
      <line x1="102" y1="50" x2="178" y2="50" stroke="var(--landing-frost)" strokeOpacity="0.1" />
      <g className="landing-vector">
        {[
          [148, 34],
          [156, 42],
          [162, 55],
          [152, 62],
          [138, 58],
          [128, 46],
          [134, 36],
          [145, 40],
          [158, 50],
          [150, 28],
          [168, 48],
          [142, 66],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="1.6"
            fill="var(--landing-cue)"
            opacity={0.55 + (i % 4) * 0.1}
          />
        ))}
      </g>
    </svg>
  );
}

function MediaTile({ src, label, video }: { src: string; label: string; video?: string }) {
  return (
    <figure className="relative aspect-video overflow-hidden border border-[var(--landing-frost)]/12 bg-black">
      {video ? (
        <video
          src={video}
          className="size-full object-cover opacity-80"
          autoPlay
          loop
          muted
          playsInline
          poster={src}
        />
      ) : (
        <img src={src} alt="" className="size-full object-cover opacity-80" draggable={false} />
      )}
      <figcaption className="absolute bottom-1.5 left-2 font-[family-name:var(--font-display)] text-[10px] text-[var(--landing-frost)]">
        {label}
      </figcaption>
    </figure>
  );
}

function ExportGraph() {
  const points = [12, 28, 35, 48, 42, 60, 72, 68, 84, 90, 88, 96];
  const max = 100;
  const w = 320;
  const h = 120;
  const step = w / (points.length - 1);
  const line = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${i * step},${h - (p / max) * (h - 16)}`)
    .join(" ");

  return (
    <div className="border border-[var(--landing-frost)]/12 bg-[var(--landing-bay)] p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="font-[family-name:var(--font-display)] text-sm text-[var(--landing-frost)]">
          Encode throughput
        </p>
        <p className="font-mono text-xs text-[var(--landing-cue)]">~2.4× realtime</p>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-32 w-full" aria-hidden="true">
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={t}
            x1="0"
            y1={h * t}
            x2={w}
            y2={h * t}
            stroke="var(--landing-frost)"
            strokeOpacity="0.08"
          />
        ))}
        <path
          d={line}
          fill="none"
          stroke="var(--landing-cue)"
          strokeWidth="2"
          className="landing-graph-draw"
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={i * step}
            cy={h - (p / max) * (h - 16)}
            r="2.5"
            fill="var(--landing-frost)"
            className="landing-graph-dot"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </svg>
    </div>
  );
}
