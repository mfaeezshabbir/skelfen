import { describe, expect, it } from "vitest";

import { DOWNLOAD_OPTIONS, GITHUB_REPO, RELEASES_LATEST_URL } from "./download-links";

describe("download-links", () => {
  it("exposes four platforms including web", () => {
    expect(DOWNLOAD_OPTIONS.map((o) => o.id)).toEqual(["windows", "macos", "linux", "web"]);
  });

  it("points releases at the configured GitHub repo", () => {
    expect(GITHUB_REPO).toContain("/");
    expect(RELEASES_LATEST_URL).toContain(GITHUB_REPO);
  });
});
