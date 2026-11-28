---
name: jct-antigravity-custom-suite
description: >-
  Unified visual customization, branding/crest SVG encoding, theme presets, 3D/animated video backgrounds,
  and draggable Shadow-DOM quota telemetry skill for Google Antigravity via BetterGravity plugins.
---

# JCT Antigravity Custom Suite

Technical reference and deployment workflow for customizing Google Antigravity's UI through BetterGravity plugins while preserving host updates and Update Guardian compatibility.

## 1. Host Compatibility Rules

1. **Preserve `productName = 'Antigravity'` in `package.json`:** Keeps `%APPDATA%\Antigravity` and `%USERPROFILE%\.gemini` user data intact. All branding, crest/logo SVGs, and splash customizations belong in the renderer plugin layer.
2. **Use BetterGravity Plugins (Never Hot-Patch `main.cjs` / `preload.cjs`):** BetterGravity's Update Guardian restores runtime core files on restart/update. Package all UI customizations under `%APPDATA%\BetterGravity\plugins\<plugin-id>\` (`plugin.json` + `index.js`) and enable them in `settings.json`.
3. **Keep Host Drive Clean:** Store heavy video assets, 2K wallpapers, services, and backups outside the Antigravity installation directory (configurable via `--suite-dir` / `JCT_SUITE_DIR`).
4. **Silent Background Execution:** Launch local Node/Python bridges via `pythonw.exe` (`CREATE_NO_WINDOW = 0x08000000`) to avoid console popups or Windows Script Host COM heap errors.

## 2. Included Modules

| Module | Location | Responsibility |
| :--- | :--- | :--- |
| **Branding, Crest & Themes** | `plugins/master-visual-suite` | 6 theme presets (`titanium`, `glass`, `phantom`, `matcha`, `pixel`, `doodle`), 23 live wallpapers, top-bar theme switcher, UTF-8 SVG data URI handling (`%28`/`%29` safe encoding). |
| **3D Video & Animated Backgrounds** | `plugins/hyper-video-bg` + `services/media_server_8799.py` | Dual-stream playback via HTTP Range 206 (`127.0.0.1:8799`) with `file://` failover, `Ctrl+Alt+V` shortcut, Work (22%) / Cinema (85%) opacity modes, GPU auto-pause on blur/input. |
| **Draggable Quota Telemetry** | `plugins/jct-quota-telemetry` + `services/jct_quota_http.cjs` | Discovers active `hub_*.json` in `~/.gemini/antigravity/daemon/`, queries `GetUserStatus` & `RetrieveUserQuotaSummary` over `127.0.0.1:8798`. Renders inside Shadow DOM using `textContent` and `replaceChildren()`, supports pointer-capture drag-and-drop anywhere on screen, position persistence, double-click reset, and health color thresholds (`>=50%` green, `20-49%` amber, `<20%` red). |
| **Curated Static Assets** | `themes/assets/` | Lightweight 2K wallpapers and SVG corner ornaments. |

## 3. Verification Workflow

1. Run `python scripts/check_integrity.py` (`Exit Code = 0`).
2. Run `python scripts/install_jct_custom_suite.py` to deploy plugins, services, and the startup launcher.
3. Verify `GET http://127.0.0.1:8798/quota` returns `200 OK` and cross-origin requests from non-loopback origins return `403`.
4. Reload Antigravity and confirm `%APPDATA%\BetterGravity\runtime.log` lists `hyper-video-bg`, `master-visual-suite`, and `jct-quota-telemetry` as started.
