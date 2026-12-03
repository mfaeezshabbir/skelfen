import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import {
  DOWNLOAD_OPTIONS,
  RELEASES_LATEST_URL,
  resolveDownloadFormats,
  type DownloadFormat,
  type DownloadPlatform,
  type ResolvedDownloads,
} from "@/lib/download-links";
import { isDesktopApp } from "@/lib/is-desktop-app";

const INITIAL: ResolvedDownloads = {
  windows: [{ id: "fallback", label: "Latest release", href: RELEASES_LATEST_URL }],
  macos: [{ id: "fallback", label: "Latest release", href: RELEASES_LATEST_URL }],
  linux: [{ id: "fallback", label: "Latest release", href: RELEASES_LATEST_URL }],
  web: [{ id: "web", label: "Open editor", href: "/projects" }],
};

export function DownloadSection() {
  const desktop = isDesktopApp();
  const [formats, setFormats] = useState<ResolvedDownloads>(INITIAL);

  useEffect(() => {
    if (desktop) return;
    void resolveDownloadFormats().then(setFormats);
  }, [desktop]);

  if (desktop) return null;

  return (
    <section
      id="download"
      className="scroll-mt-24 border-t border-[var(--landing-frost)]/10 py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1400px] px-5 md:px-8">
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
            Get Skelfen
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--landing-steel)] md:text-lg">
            Pick an installer for your platform, or cut in the browser.
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DOWNLOAD_OPTIONS.map((opt) => {
            const choices = formats[opt.id];
            return (
              <PlatformCard
                key={opt.id}
                platform={opt.id}
                label={opt.label}
                hint={opt.hint}
                formats={choices}
              />
            );
          })}
        </div>

        <p className="mt-6 text-sm text-[var(--landing-steel)]">
          All desktop assets:{" "}
          <a
            href={RELEASES_LATEST_URL}
            className="text-[var(--landing-cue)] underline-offset-4 hover:underline"
          >
            latest release
          </a>
        </p>
      </div>
    </section>
  );
}

function PlatformCard({
  platform,
  label,
  hint,
  formats,
}: {
  platform: DownloadPlatform;
  label: string;
  hint: string;
  formats: DownloadFormat[];
}) {
  const className =
    "flex flex-col border border-[var(--landing-frost)]/12 bg-[var(--landing-bay)] px-5 py-4";

  if (platform === "web") {
    return (
      <div className={className}>
        <span className="font-[family-name:var(--font-display)] text-lg text-[var(--landing-frost)]">
          {label}
        </span>
        <span className="mt-1 text-sm text-[var(--landing-steel)]">{hint}</span>
        <Link
          to="/projects"
          className="mt-4 inline-flex w-fit text-sm text-[var(--landing-cue)] underline-offset-4 hover:underline"
        >
          Open editor
        </Link>
      </div>
    );
  }

  return (
    <div className={className}>
      <span className="font-[family-name:var(--font-display)] text-lg text-[var(--landing-frost)]">
        {label}
      </span>
      <span className="mt-1 text-sm text-[var(--landing-steel)]">{hint}</span>
      <ul className="mt-4 flex flex-col gap-2">
        {formats.map((fmt) => (
          <li key={fmt.id}>
            <a
              href={fmt.href}
              className="text-sm text-[var(--landing-cue)] underline-offset-4 hover:underline"
              rel="noreferrer"
            >
              {fmt.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
