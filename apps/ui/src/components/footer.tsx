import { Link } from "@tanstack/react-router";

import { GITHUB_URL, PORTFOLIO_URL } from "@/lib/download-links";
import { isDesktopApp } from "@/lib/is-desktop-app";

export function Footer() {
  const desktop = isDesktopApp();

  return (
    <footer className="border-t border-[var(--landing-frost)]/10">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--landing-frost)]">
            Skelfen
          </p>
          <p className="mt-2 text-sm text-[var(--landing-steel)]">
            Based on{" "}
            <a href="https://github.com/mohebifar/tooscut" target="_blank" rel="noreferrer" className="underline">
              Tooscut
            </a>{" "}
            by Mohamad Mohebifar. Licensed under{" "}
            <a
              href="https://www.elastic.co/licensing/elastic-license"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Elastic License 2.0
            </a>
            . Skelfen desktop and branding by Muhammad Faeez Shabbir.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--landing-steel)] transition-colors hover:text-[var(--landing-frost)]"
            >
              Portfolio
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--landing-steel)] transition-colors hover:text-[var(--landing-frost)]"
            >
              GitHub
            </a>
          </div>
        </div>
        <Link
          to="/projects"
          className="font-[family-name:var(--font-display)] text-sm tracking-wide text-[var(--landing-cue)] hover:underline"
        >
          {desktop ? "Open in app" : "Open editor"}
        </Link>
      </div>
    </footer>
  );
}
