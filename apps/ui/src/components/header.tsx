import { GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";

import { useScroll } from "@/hooks/use-scroll";
import { GITHUB_URL } from "@/lib/download-links";
import { isDesktopApp } from "@/lib/is-desktop-app";
import { cn } from "@/lib/utils";

export function Header() {
  const scrolled = useScroll(24);
  const desktop = isDesktopApp();

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background,border-color] duration-300",
        scrolled
          ? "border-b border-[var(--landing-frost)]/10 bg-[var(--landing-ink)]/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between px-5 md:px-8">
        <a
          href="/"
          className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-[0.08em] text-[var(--landing-frost)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-cue)]"
        >
          SKELFEN
        </a>
        <div className="flex items-center gap-6 text-sm">
          <a
            href="#features"
            className="text-[var(--landing-steel)] transition-colors hover:text-[var(--landing-frost)]"
          >
            Capabilities
          </a>
          <a
            href="#questions"
            className="hidden text-[var(--landing-steel)] transition-colors hover:text-[var(--landing-frost)] sm:inline"
          >
            Facts
          </a>
          {!desktop && (
            <a
              href="#download"
              className="hidden text-[var(--landing-steel)] transition-colors hover:text-[var(--landing-frost)] md:inline"
            >
              Download
            </a>
          )}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border border-[var(--landing-frost)]/20 px-3 py-2 font-[family-name:var(--font-display)] text-xs font-semibold tracking-wide text-[var(--landing-frost)] transition-colors hover:border-[var(--landing-cue)]/45"
          >
            <HugeiconsIcon icon={GithubIcon} size={14} strokeWidth={1.75} />
            GitHub
          </a>
          <Link
            to="/projects"
            className="bg-[var(--landing-frost)] px-4 py-2 font-[family-name:var(--font-display)] text-xs font-semibold tracking-wide text-[var(--landing-ink)] transition-opacity hover:opacity-90"
          >
            {desktop ? "Open in app" : "Open editor"}
          </Link>
        </div>
      </nav>
    </header>
  );
}
