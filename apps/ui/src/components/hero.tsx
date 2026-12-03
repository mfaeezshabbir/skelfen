import { GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { usePostHog } from "@posthog/react";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { GITHUB_URL } from "@/lib/download-links";
import { isDesktopApp } from "@/lib/is-desktop-app";

import { InteractiveTimeline } from "./landing-timeline";

export function HeroSection() {
  const posthog = usePostHog();
  const desktop = isDesktopApp();
  const [scrub, setScrub] = useState(0.28);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    try {
      v.currentTime = scrub * v.duration;
    } catch {
      /* seek before metadata */
    }
  }, [scrub]);

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-[var(--landing-ink)]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(94,200,216,0.07),transparent_50%)]" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-end gap-8 px-5 pt-24 pb-8 md:px-8 md:pb-12">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-display)] text-[clamp(3.5rem,10vw,7.5rem)] leading-[0.84] font-extrabold tracking-[-0.04em] text-[var(--landing-frost)]">
            Skelfen
          </p>
          <h1 className="mt-4 max-w-lg font-[family-name:var(--font-body)] text-lg leading-relaxed text-[var(--landing-frost)]/85 md:text-xl">
            Local timeline. GPU composite. Export on the same machine that cut it.
          </h1>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              to="/projects"
              onClick={() =>
                posthog.capture("get_started_clicked", {
                  source: "hero",
                  desktop,
                })
              }
              className="inline-flex items-center bg-[var(--landing-cue)] px-5 py-3 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--landing-ink)] transition-opacity hover:opacity-90"
            >
              {desktop ? "Open in app" : "Start a project"}
            </Link>
            {!desktop && (
              <a
                href="#download"
                className="inline-flex items-center border border-[var(--landing-frost)]/25 px-5 py-3 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--landing-frost)] transition-colors hover:border-[var(--landing-cue)]/50"
              >
                Download desktop
              </a>
            )}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[var(--landing-frost)]/25 px-5 py-3 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--landing-frost)] transition-colors hover:border-[var(--landing-cue)]/50"
            >
              <HugeiconsIcon icon={GithubIcon} size={16} strokeWidth={1.75} />
              GitHub
            </a>
            <a
              href="#grade"
              className="text-sm text-[var(--landing-steel)] underline-offset-4 hover:text-[var(--landing-frost)] hover:underline"
            >
              Grade tools
            </a>
          </div>
        </div>

        <div className="overflow-hidden border border-[var(--landing-frost)]/12 bg-[var(--landing-bay)] shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
          <div className="flex h-9 items-center gap-2 border-b border-[var(--landing-frost)]/10 px-3">
            <span className="size-2 rounded-full bg-[var(--landing-splice)]/80" />
            <span className="size-2 rounded-full bg-[var(--landing-cue)]/50" />
            <span className="size-2 rounded-full bg-[var(--landing-frost)]/25" />
            <span className="ml-2 font-[family-name:var(--font-display)] text-[11px] text-[var(--landing-steel)]">
              Untitled Project — preview
            </span>
            <span className="ml-auto font-mono text-[10px] text-[var(--landing-frost)]/70">
              {formatTc(scrub)}
            </span>
          </div>

          <div className="grid md:grid-cols-[1fr_200px]">
            <div className="relative aspect-video bg-black md:aspect-auto md:min-h-[320px]">
              <video
                ref={videoRef}
                src="/hero-preview.mp4"
                className="size-full object-cover"
                muted
                playsInline
                poster="/hero-editor-poster.jpg"
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  v.currentTime = scrub * v.duration;
                }}
              />
              {/* Product chrome chrome — stand-in until a dedicated editor capture lands in public/ */}
              <div className="pointer-events-none absolute inset-0 ring-1 ring-white/5 ring-inset" />
              <div className="pointer-events-none absolute top-3 left-3 rounded bg-black/55 px-2 py-1 font-mono text-[10px] text-[var(--landing-cue)]">
                PREVIEW · WebGPU
              </div>
            </div>

            <aside className="hidden border-l border-[var(--landing-frost)]/10 bg-[var(--landing-ink)] p-3 md:block">
              <p className="mb-2 font-[family-name:var(--font-display)] text-[10px] text-[var(--landing-steel)]">
                Media
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  "/hero-asset-video.jpg",
                  "/hero-asset-1.jpg",
                  "/hero-asset-2.jpg",
                  "/hero-preview.jpg",
                ].map((src) => (
                  <div
                    key={src}
                    className="aspect-video overflow-hidden border border-[var(--landing-frost)]/10"
                  >
                    <img
                      src={src}
                      alt=""
                      className="size-full object-cover opacity-80"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
              <p className="mt-4 mb-2 font-[family-name:var(--font-display)] text-[10px] text-[var(--landing-steel)]">
                Transition
              </p>
              <div className="aspect-video overflow-hidden border border-[var(--landing-frost)]/10">
                <video
                  src="/transitions/Dissolve.webm"
                  className="size-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              </div>
            </aside>
          </div>

          <div className="border-t border-[var(--landing-frost)]/10 bg-[var(--landing-ink)] p-3">
            <InteractiveTimeline scrub={scrub} onScrub={setScrub} />
            <p className="mt-2 text-[11px] text-[var(--landing-steel)]">
              Drag the playhead to scrub the preview.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function formatTc(t: number) {
  const total = Math.floor(t * 30 * 12);
  const f = total % 30;
  const s = Math.floor(total / 30) % 60;
  const m = Math.floor(total / 1800) % 60;
  return `00:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
}
