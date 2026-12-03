import { describe, expect, it } from "vitest";

import {
  DOWNLOAD_OPTIONS,
  GITHUB_REPO,
  RELEASES_LATEST_URL,
  formatsFromAssets,
} from "./download-links";

describe("download-links", () => {
  it("exposes four platforms including web", () => {
    expect(DOWNLOAD_OPTIONS.map((o) => o.id)).toEqual(["windows", "macos", "linux", "web"]);
  });

  it("points releases at the configured GitHub repo", () => {
    expect(GITHUB_REPO).toContain("/");
    expect(RELEASES_LATEST_URL).toContain(GITHUB_REPO);
  });

  it("lists every installer format so users can pick manually", () => {
    const formats = formatsFromAssets([
      { name: "Skelfen_0.1.0_x64-setup.exe", browser_download_url: "https://ex/setup.exe" },
      { name: "Skelfen_0.1.0_x64_en-US.msi", browser_download_url: "https://ex/setup.msi" },
      { name: "Skelfen_0.1.0_aarch64.dmg", browser_download_url: "https://ex/arm.dmg" },
      { name: "Skelfen_0.1.0_amd64.deb", browser_download_url: "https://ex/app.deb" },
      { name: "Skelfen_0.1.0_amd64.AppImage", browser_download_url: "https://ex/app.AppImage" },
      { name: "Skelfen-0.1.0-1.x86_64.rpm", browser_download_url: "https://ex/app.rpm" },
    ]);

    expect(formats.windows.map((f) => f.id)).toEqual(["exe", "msi"]);
    expect(formats.macos.map((f) => f.id)).toEqual(["dmg-arm"]);
    expect(formats.linux.map((f) => f.id)).toEqual(["deb", "appimage", "rpm"]);
  });
});
