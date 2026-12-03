/** True when running inside the Tauri desktop shell (not a browser tab). */
export function isDesktopApp(): boolean {
  if (import.meta.env.VITE_DESKTOP === "1") return true;
  if (typeof window === "undefined") return false;
  return "__TAURI_INTERNALS__" in window || "__TAURI__" in window;
}
