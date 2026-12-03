import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import {
  DOWNLOAD_OPTIONS,
  RELEASES_LATEST_URL,
  resolveDownloadHrefs,
  type DownloadPlatform,
} from "@/lib/download-links";
import { isDesktopApp } from "@/lib/is-desktop-app";

export function DownloadSection() {
  const desktop = isDesktopApp();
  const [hrefs, setHrefs] = useState<Record<DownloadPlatform, string>>(
    () =>
      Object.fromEntries(DOWNLOAD_OPTIONS.map((o) => [o.id, o.fallbackHref])) as Record<
        DownloadPlatform,
        string
      >,
  );

  useEffect(() => {
    if (desktop) return;
    void resolveDownloadHrefs().then(setHrefs);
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
            Desktop builds from GitHub Releases, or cut in the browser right now.
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DOWNLOAD_OPTIONS.map((opt) => {
            const href = hrefs[opt.id];
            const className =
              "flex flex-col border border-[var(--landing-frost)]/12 bg-[var(--landing-bay)] px-5 py-4 transition-[border-color,background-color] hover:border-[var(--landing-cue)]/40";
            const body = (
              <>
                <span className="font-[family-name:var(--font-display)] text-lg text-[var(--landing-frost)]">
                  {opt.label}
                </span>
                <span className="mt-1 text-sm text-[var(--landing-steel)]">{opt.hint}</span>
              </>
            );

            if (opt.id === "web") {
              return (
                <Link key={opt.id} to="/projects" className={className}>
                  {body}
                </Link>
              );
            }

            return (
              <a key={opt.id} href={href} className={className} rel="noreferrer">
                {body}
              </a>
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
