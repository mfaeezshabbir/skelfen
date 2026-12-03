import { afterEach, describe, expect, it } from "vitest";

import { isDesktopApp } from "./is-desktop-app";

describe("isDesktopApp", () => {
  afterEach(() => {
    delete (window as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__;
    delete (window as { __TAURI__?: unknown }).__TAURI__;
  });

  it("is true when Tauri internals are present", () => {
    (window as { __TAURI_INTERNALS__?: object }).__TAURI_INTERNALS__ = {};
    expect(isDesktopApp()).toBe(true);
  });
});
