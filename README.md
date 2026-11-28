# JCT Antigravity Custom Suite

A non-invasive, BetterGravity-compatible visual customization and telemetry suite for **Google Antigravity**. Combines custom branding/crest rendering, 6+ glassmorphic themes, 23 live wallpapers, 3D/animated video backgrounds, and a draggable Shadow-DOM quota telemetry widget.

## Architecture Highlights

- **Non-Invasive Plugin Model:** Deployed as official BetterGravity plugins under `%APPDATA%\BetterGravity\plugins\`, preserving host `app.asar` integrity and surviving Antigravity updates and Update Guardian checks.
- **Zero-Trash Storage Isolation:** Media assets, local services, and backups reside outside the host installation directory (configurable on secondary drives such as `F:\`).
- **Security-First Telemetry:** Local RPC credentials (`csrfToken` from `hub_*.json`) remain strictly inside the local Node micro-bridge (`127.0.0.1:8798`), with strict `Host`/`Origin` validation and XSS-safe `textContent` rendering inside an isolated Shadow DOM.

## Repository Structure

- `SKILL.md` — Unified Agent Skill specification (`jct-antigravity-custom-suite`).
- `plugins/`
  - `hyper-video-bg/` — 3D & animated video background plugin (`127.0.0.1:8799` HTTP Range 206 + `file://` failover) with custom SVG avatar/crest support.
  - `master-visual-suite/` — 6 theme presets (`titanium`, `glass`, `phantom`, `matcha`, `pixel`, `doodle`) and 23 live wallpapers with top-bar quick switcher.
  - `jct-quota-telemetry/` — Free-floating, draggable Shadow-DOM quota widget (`5h` & `Weekly` remaining % + reset countdown, compact/full modes, persisted coordinates).
- `services/`
  - `jct_quota_service.cjs` — Discovers active Antigravity language server hubs (`hub_*.json`) and queries `GetUserStatus` / `RetrieveUserQuotaSummary` with hard 1.5s RPC timeouts and in-flight deduplication.
  - `jct_quota_http.cjs` — Local loopback HTTP bridge (`127.0.0.1:8798`) with strict loopback `Host`/`Origin` enforcement.
  - `media_server_8799.py` — Lightweight HTTP Range 206 media server for local 3D/animated video backgrounds.
  - `JCT_Quota_Bridge.pyw` — Silent background startup launcher (`CREATE_NO_WINDOW`, zero console flash).
- `scripts/`
  - `check_integrity.py` — Static syntax validation (`node --check` and Python `ast.parse`).
  - `install_jct_custom_suite.py` — Automated installer syncing plugins, services, `settings.json`, and startup launcher.
- `references/ARCHITECTURE.md` — Technical design notes and security hardening checklist.

## Quick Start

```powershell
python scripts/check_integrity.py
python scripts/install_jct_custom_suite.py
```

### Optional: 3D Video Media Server (Port 8799)

1. Place `.mp4` files in `F:\JCT_MEDIA\HyperReal\ready\` and matching poster images in `F:\JCT_MEDIA\HyperReal\posters\`, then start `pythonw services/media_server_8799.py`.
2. Set your matching local media token via `localStorage.setItem('jct_media_token', '<YOUR_TOKEN>')` (published files use the placeholder `REPLACE_WITH_LOCAL_TOKEN`).

Restart or reload Antigravity after installation so BetterGravity loads all enabled plugins.
