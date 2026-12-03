# Desktop UI Consistency Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Lightweight Tauri desktop polish + shared Syne/IBM Plex on projects/editor; verify +/double-click insert.

**Architecture:** Detect Tauri once; gate web-only banners; wire fonts via CSS vars; no Electron/native rewrite.

**Tech Stack:** React/TanStack UI, Tauri 2 WebView, existing `insertAssetAtPlayhead`.

## File map

- Create `apps/ui/src/lib/is-desktop-app.ts`
- Modify `apps/ui/src/routes/projects.tsx`, `apps/ui/src/styles.css`, `apps/ui/src/components/editor/toolbar.tsx`, asset/text/shape panels as needed
- Spec: `docs/superpowers/specs/2026-12-03-desktop-ui-consistency-design.md`

### Task 1: Desktop helper + hide banners
### Task 2: Projects header consistency
### Task 3: App fonts for non-landing surfaces
### Task 4: Control size alignment on asset/toolbar cards
### Task 5: Manual desktop test (+/double-click)
