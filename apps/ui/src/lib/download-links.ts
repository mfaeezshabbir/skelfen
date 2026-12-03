/** GitHub repo that hosts desktop release artifacts. */
export const GITHUB_REPO =
  (import.meta.env.VITE_GITHUB_REPO as string | undefined) ?? "mfaeezshabbir/skelfen";

export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;
export const PORTFOLIO_URL = "https://www.mfaeezshabbir.me";

export const RELEASES_LATEST_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

export type DownloadPlatform = "windows" | "macos" | "linux" | "web";

export type DownloadFormat = {
  id: string;
  label: string;
  href: string;
};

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
    hint: "Installer formats",
    fallbackHref: RELEASES_LATEST_URL,
  },
  {
    id: "macos",
    label: "macOS",
    hint: "Apple Silicon / Intel",
    fallbackHref: RELEASES_LATEST_URL,
  },
  {
    id: "linux",
    label: "Linux",
    hint: "deb / AppImage / rpm",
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

function asset(
  assets: GhAsset[],
  match: (n: string) => boolean,
  id: string,
  label: string,
): DownloadFormat | null {
  const found = assets.find((a) => match(a.name.toLowerCase()));
  if (!found) return null;
  return { id, label, href: found.browser_download_url };
}

/** Collect every installer format the user can pick per platform. */
export function formatsFromAssets(assets: GhAsset[]): Record<DownloadPlatform, DownloadFormat[]> {
  const n = (s: string) => s.toLowerCase();
  return {
    windows: [
      asset(assets, (name) => name.endsWith("-setup.exe") || name.endsWith(".exe"), "exe", "Setup (.exe)"),
      asset(assets, (name) => name.endsWith(".msi"), "msi", "MSI"),
    ].filter((f): f is DownloadFormat => f != null),
    macos: [
      asset(
        assets,
        (name) => name.includes("aarch64") && name.endsWith(".dmg"),
        "dmg-arm",
        "Apple Silicon (.dmg)",
      ),
      asset(
        assets,
        (name) => name.includes("x64") && name.endsWith(".dmg"),
        "dmg-intel",
        "Intel (.dmg)",
      ),
      // Fallback if arch isn't in the filename
      ...(assets.some((a) => n(a.name).includes("aarch64") && n(a.name).endsWith(".dmg"))
        ? []
        : [
            asset(assets, (name) => name.endsWith(".dmg"), "dmg", "Disk image (.dmg)"),
          ].filter((f): f is DownloadFormat => f != null)),
    ].filter((f): f is DownloadFormat => f != null),
    linux: [
      asset(assets, (name) => name.endsWith(".deb"), "deb", "Debian (.deb)"),
      asset(assets, (name) => name.endsWith(".appimage"), "appimage", "AppImage"),
      asset(assets, (name) => name.endsWith(".rpm"), "rpm", "RPM"),
    ].filter((f): f is DownloadFormat => f != null),
    web: [{ id: "web", label: "Open editor", href: "/projects" }],
  };
}

export type ResolvedDownloads = Record<DownloadPlatform, DownloadFormat[]>;

const emptyFormats = (): ResolvedDownloads => ({
  windows: [{ id: "fallback", label: "Latest release", href: RELEASES_LATEST_URL }],
  macos: [{ id: "fallback", label: "Latest release", href: RELEASES_LATEST_URL }],
  linux: [{ id: "fallback", label: "Latest release", href: RELEASES_LATEST_URL }],
  web: [{ id: "web", label: "Open editor", href: "/projects" }],
});

/** Resolve per-platform format choices from the latest GitHub release. */
export async function resolveDownloadFormats(): Promise<ResolvedDownloads> {
  const fallback = emptyFormats();
  try {
    const res = await fetch(RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { assets?: GhAsset[] };
    const resolved = formatsFromAssets(data.assets ?? []);
    return {
      windows: resolved.windows.length ? resolved.windows : fallback.windows,
      macos: resolved.macos.length ? resolved.macos : fallback.macos,
      linux: resolved.linux.length ? resolved.linux : fallback.linux,
      web: fallback.web,
    };
  } catch {
    return fallback;
  }
}
