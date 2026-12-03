import { PostHogProvider, usePostHog } from "@posthog/react";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  Link,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect } from "react";

import { Button } from "../components/ui/button";
import {
  isChunkLoadError,
  reloadAfterChunkError,
  takePendingChunkReload,
} from "../lib/chunk-reload";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Skelfen - Video Editor",
      },
      {
        name: "description",
        content: "Local-first GPU video editor. Timeline, grade, export on your machine.",
      },
      { property: "og:title", content: "Skelfen" },
      {
        property: "og:description",
        content: "Local-first GPU video editor. Timeline, grade, export on your machine.",
      },
      { property: "og:image", content: "/og.png" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og.png" },
      { name: "theme-color", content: "#0B0F12" },
    ],
    links: [
      // Desktop WebView: skip Google Fonts network round-trip (system UI fonts).
      ...(import.meta.env.VITE_DESKTOP === "1"
        ? []
        : [
            {
              rel: "preconnect",
              href: "https://fonts.googleapis.com",
            },
            {
              rel: "preconnect",
              href: "https://fonts.gstatic.com",
              crossOrigin: "anonymous" as const,
            },
            {
              rel: "stylesheet",
              href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Syne:wght@600;700;800&display=swap",
            },
          ]),
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
    scripts: [
      import.meta.env.VITE_UMAMI_WEBSITE_ID
        ? {
            defer: true,
            src: "https://cloud.umami.is/script.js",
            crossOrigin: "anonymous",
            "data-website-id": import.meta.env.VITE_UMAMI_WEBSITE_ID as string,
          }
        : undefined,
      // react-scan from unpkg blocks first paint; never in Tauri / production.
      import.meta.env.DEV && import.meta.env.VITE_DESKTOP !== "1"
        ? {
            src: "https://unpkg.com/react-scan/dist/auto.global.js",
            crossOrigin: "anonymous",
            strategy: "beforeInteractive",
          }
        : undefined,
    ],
  }),

  component: RootComponent,
  shellComponent: RootDocument,
  errorComponent: RootErrorComponent,
});

function RootComponent() {
  useChunkReloadOutcome();
  return <Outlet />;
}

function useChunkReloadOutcome() {
  const posthog = usePostHog();

  useEffect(() => {
    const url = takePendingChunkReload();
    if (!url || new URL(url).origin !== window.location.origin) return;
    // Import the chunk again to check if it loads after the reload.
    import(/* @vite-ignore */ url).then(
      () => posthog.capture("chunk_load_reload_completed", { recovered: true }),
      () => posthog.capture("chunk_load_reload_completed", { recovered: false }),
    );
  }, [posthog]);
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  const posthog = usePostHog();

  useEffect(() => {
    posthog.captureException(error);
  }, [posthog, error]);

  console.error(error);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The editor hit an unexpected error. Your project is autosaved, so it's safe to reload.
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => (isChunkLoadError(error) ? reloadAfterChunkError(error) : reset())}
        >
          Try again
        </Button>
        <Button asChild>
          <Link to="/projects">Go to projects</Link>
        </Button>
      </div>
    </div>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const phToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN as string | undefined;
  const phHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST as string | undefined;
  const desktop = import.meta.env.VITE_DESKTOP === "1";

  return (
    <html lang="en" className={desktop ? "dark desktop-shell" : "dark"}>
      <head>
        <HeadContent />
      </head>
      <body>
        <PostHogProvider
          apiKey={phToken ?? "phc_desktop_disabled"}
          options={{
            api_host: "/ingest",
            ui_host: phHost ?? "https://us.posthog.com",
            defaults: "2025-05-24",
            capture_exceptions: Boolean(phToken),
            // Desktop + missing token: stay quiet (no console spam on every HMR).
            debug: false,
            loaded: (posthog) => {
              if (!phToken) posthog.opt_out_capturing();
            },
          }}
        >
          {children}
        </PostHogProvider>
        <Scripts />
      </body>
    </html>
  );
}
