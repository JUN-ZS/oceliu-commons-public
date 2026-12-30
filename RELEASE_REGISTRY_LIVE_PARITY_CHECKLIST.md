# OCELIU Option B — Release Registry & Live Parity Checklist

## 1. Architecture Lock (Option B: Single-Writer by Domain)
- **Public UI Single-Writer**: `JUN-ZS/oceliu-commons-public` (`index.html`, `assets/`, `data/`, `modules/`, `PUBLIC_SURFACE_CONTRACT.json`)
- **Private Exporter & Rights Gate**: `oceliu-commons` (read-only pin to public commit SHA + `URL_COMPAT_ROUTE_MAP.json` + `PUBLIC_EXPORT_MANIFEST.json`)
- **Release Authority**: `oceliu-core / RELEASE_REGISTRY_V1`
- **Immutable Hosting**: Vercel Production (`https://oceliu-commons-static.vercel.app/`)

## 2. Five Independent Status Axes (Never Conflate)
1. `source_integrity`: Exact HEAD SHA matches CI + Playwright SHA (no stale-SHA green badges).
2. `rights_and_privacy`: Zero emails, zero private Drive IDs/URLs, zero private repo locators, zero raw V5 media.
3. `technical_track_state`:
   - `《心斷連》V5 MV`: `CLOSED_WITH_GAPS` / `0x00_UNSEALED` (no 236 Soft-Knee, post-decode `RGB=255`, missing `bt709` VUI).
   - `GATE-0016 / WAVE2-16P`: `LOCKED_OFF` (strictly separated still-plate track).
4. `release_approval`: Explicit owner sign-off (`DRAFT` -> `APPROVED_FOR_PROD`).
5. `live_deployment_parity`: Post-deploy fetch of `/release-manifest.json` from Vercel matches `source_commit_sha` + `export_manifest_sha256` + `deployment_digest`.

## 3. `oceliu-core` Governance Reconciliation (Before Merging)
- [ ] Audit existing `oceliu-core` Draft PR #4 against `research/release-registry-live-parity-v1`.
- [ ] Record explicit disposition (`SUPERSEDES` / `MERGED_INTO` / `PARALLEL_SCOPED`) so `oceliu-core` does not fork two competing governance registries.
- [ ] Keep legacy Production frozen (do not deploy a transitional 13px-only hotfix) until Option B route map + Live Parity pass end-to-end.
