# JCT Antigravity Custom Suite

A non-invasive, BetterGravity-compatible visual customization and telemetry suite for **Google Antigravity**. Combines custom branding/crest rendering, 6 glassmorphic themes, 23 live wallpapers, 3D/animated video backgrounds, and a draggable Shadow-DOM quota telemetry widget.

## Architecture Highlights

- **Non-Invasive Plugin Model:** Deployed as BetterGravity plugins under `%APPDATA%\BetterGravity\plugins\`, leaving host `app.asar` untouched so customizations survive Antigravity updates and Update Guardian checks.
- **Isolated Asset Storage:** Media assets and local bridge scripts are stored outside the Antigravity installation directory (defaulting to `%LOCALAPPDATA%\JCT_Antigravity_Suite`, configurable via `--suite-dir` or `JCT_SUITE_DIR`).
- **Security-First Telemetry:** Local RPC credentials (`csrfToken` from `hub_*.json`) remain inside the local Node micro-bridge (`127.0.0.1:8798`), with loopback `Host`/`Origin` validation and DOM-sanitized `textContent` / `replaceChildren()` rendering inside an isolated Shadow DOM.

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
  - `JCT_Quota_Bridge.pyw` — Silent background startup launcher (`CREATE_NO_WINDOW`).
- `scripts/`
  - `check_integrity.py` — Static syntax validation (`node --check`, Python `ast.parse`, and JSON manifest validation).
  - `install_jct_custom_suite.py` — Portable installer syncing plugins, services, `settings.json`, and startup launcher.
- `.github/workflows/ci.yml` — GitHub Actions CI workflow (Linux static checks + Windows installer smoke test).
- `references/ARCHITECTURE.md` — Technical design notes and security hardening checklist.

## Quick Start

```powershell
python scripts/check_integrity.py
python scripts/install_jct_custom_suite.py
```

Optional flags:

```powershell
python scripts/install_jct_custom_suite.py --suite-dir "%LOCALAPPDATA%\JCT_Antigravity_Suite" --no-launch
```

### Optional: 3D Video Media Server (Port 8799)

1. Place `.mp4` files and matching poster images in your configured media root (`JCT_MEDIA_DIR`, defaulting to `%LOCALAPPDATA%\JCT_Antigravity_Suite\media`), then start `pythonw services/media_server_8799.py`.
2. Set your matching local media token via `localStorage.setItem('jct_media_token', '<YOUR_TOKEN>')` (published files use the placeholder `REPLACE_WITH_LOCAL_TOKEN`).
3. Optional local `file://` failover: set `localStorage.setItem('jct_media_file_base', 'file:///path/to/media')` in the renderer DevTools console; when unset, `hyper-video-bg` streams exclusively over `http://127.0.0.1:8799`.

Restart or reload Antigravity after installation so BetterGravity loads all enabled plugins.
