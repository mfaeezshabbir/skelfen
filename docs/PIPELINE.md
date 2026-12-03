# Skelfen delivery pipeline

## Live endpoints

- Repo / PR: https://github.com/mfaeezshabbir/skelfen
- Vercel project: https://vercel.com/muhammad-faeez-shabbirs-projects/skelfen
- Production URL (after main merge): https://skelfen.vercel.app
- Desktop releases: https://github.com/mfaeezshabbir/skelfen/releases

## Web (Vercel)

1. Create a Vercel project with **Root Directory** `apps/ui`.
2. Framework preset: Other / Vite. Install/build come from `apps/ui/vercel.json`.
3. Set env (optional):
   - `VITE_GITHUB_REPO=mfaeezshabbir/skelfen` (download buttons)
   - PostHog / Umami tokens if used
4. Production domain → landing + `/projects` editor.
5. Every push to `main` deploys via Vercel Git integration.

Local check:

```bash
pnpm build:wasm
pnpm --filter @skelfen/render-engine build
pnpm --filter @skelfen/ui build
```

## Desktop (GitHub Actions → Releases)

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `CI` | PR / push `main` | Lint, typecheck, unit + browser tests |
| `Desktop SPA Smoke` | PR / push touching UI/desktop | `prepare-frontend` + `smoke` |
| `Desktop Release` | tag `v*` or manual dispatch | Tauri builds Win / macOS / Linux → GitHub Release |

Release:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Artifacts land on `https://github.com/mfaeezshabbir/skelfen/releases/latest`.  
Landing `#download` resolves per-platform URLs from that release (with fallback to the releases page).

## Full path

```
PR → CI + Desktop SPA Smoke
  ↓ merge main
Vercel production (web)
  ↓ tag vX.Y.Z
Desktop Release matrix → GitHub Release assets
Landing download buttons pick assets from latest release
```

## Manual desktop package smoke

```bash
pnpm --filter @skelfen/desktop prepare-frontend
pnpm --filter @skelfen/desktop smoke
```
