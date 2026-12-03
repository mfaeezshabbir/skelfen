/** GitHub repo that hosts desktop release artifacts. */
export const GITHUB_REPO =
  (import.meta.env.VITE_GITHUB_REPO as string | undefined) ?? "mfaeezshabbir/skelfen";

export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;
export const PORTFOLIO_URL = "https://www.mfaeezshabbir.me";

export const RELEASES_LATEST_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

export type DownloadPlatform = "windows" | "macos" | "linux" | "web";

export type DownloadOption = {
  id: DownloadPlatform;
  label: string;
  hint: string;
  /** Static fallback when the releases API is unavailable. */
  fallbackHref: string;
};

export const DOWNLOAD_OPTIONS: DownloadOption[] = [
  {
    id: "windows",
    label: "Windows",
    hint: "NSIS / MSI",
    fallbackHref: RELEASES_LATEST_URL,
  },
  {
    id: "macos",
    label: "macOS",
    hint: "DMG (Apple Silicon + Intel)",
    fallbackHref: RELEASES_LATEST_URL,
  },
  {
    id: "linux",
    label: "Linux",
    hint: "deb / AppImage",
    fallbackHref: RELEASES_LATEST_URL,
  },
  {
    id: "web",
    label: "Web",
    hint: "Open in browser",
    fallbackHref: "/projects",
  },
];

type GhAsset = { name: string; browser_download_url: string };

function pickAsset(assets: GhAsset[], platform: Exclude<DownloadPlatform, "web">): string | null {
  const name = (n: string) => n.toLowerCase();
  if (platform === "windows") {
    const exe = assets.find(
      (a) => name(a.name).endsWith("-setup.exe") || name(a.name).endsWith(".exe"),
    );
    const msi = assets.find((a) => name(a.name).endsWith(".msi"));
    return (exe ?? msi)?.browser_download_url ?? null;
  }
  if (platform === "macos") {
    const arm = assets.find(
      (a) => name(a.name).includes("aarch64") && name(a.name).endsWith(".dmg"),
    );
    const any = assets.find((a) => name(a.name).endsWith(".dmg"));
    return (arm ?? any)?.browser_download_url ?? null;
  }
  // Prefer .deb for Debian/Ubuntu; AppImage as portable fallback.
  const deb = assets.find((a) => name(a.name).endsWith(".deb"));
  const appImage = assets.find((a) => name(a.name).endsWith(".appimage"));
  return (deb ?? appImage)?.browser_download_url ?? null;
}

/** Resolve per-platform download URLs from the latest GitHub release. */
export async function resolveDownloadHrefs(): Promise<Record<DownloadPlatform, string>> {
  const base: Record<DownloadPlatform, string> = {
    windows: RELEASES_LATEST_URL,
    macos: RELEASES_LATEST_URL,
    linux: RELEASES_LATEST_URL,
    web: "/projects",
  };

  try {
    const res = await fetch(RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return base;
    const data = (await res.json()) as { assets?: GhAsset[] };
    const assets = data.assets ?? [];
    return {
      windows: pickAsset(assets, "windows") ?? base.windows,
      macos: pickAsset(assets, "macos") ?? base.macos,
      linux: pickAsset(assets, "linux") ?? base.linux,
      web: "/projects",
    };
  } catch {
    return base;
  }
}
