# Technical Architecture & Security Hardening

## 1. Why BetterGravity Plugins + Local Loopback Bridge

- **Update Guardian Resilience:** Direct edits to `.bettergravity/runtime/main.cjs` and `preload.cjs` are reverted by BetterGravity's integrity guardian upon restart or host update. Implementing UI features as standard BetterGravity plugins ensures persistence across restarts and updates.
- **Process Separation:** Language server discovery (`~/.gemini/antigravity/daemon/hub_*.json`) and `csrfToken` RPC calls run inside `services/jct_quota_service.cjs` behind `services/jct_quota_http.cjs` (`127.0.0.1:8798`). Tokens are never exposed to the Electron renderer.

## 2. Security & Reliability Controls

1. **Loopback Isolation (`jct_quota_http.cjs`):**
   - Validates `Host` against `127.0.0.1:8798` and `localhost:8798`.
   - Parses `Origin` with `new URL()` and allows only exact loopback hostnames (`127.0.0.1`, `localhost`, `[::1]`) or `vscode-file:` / `file:` schemes; rejects external origins with `403`.
2. **RPC Hardening (`jct_quota_service.cjs`):**
   - Filters `hub_*.json` by live PID (`process.kill(pid, 0)`) sorted by newest `mtime`.
   - Enforces a 1.5s hard wall-clock timer, 2 MB response cap, `aborted`/`close` stream cleanup, and in-flight Promise deduplication.
3. **XSS & Layout Safety (`jct-quota-telemetry/index.js`):**
   - Uses `Shadow DOM` (`adoptedStyleSheets` with `<style>` fallback) for CSS isolation.
   - Renders all dynamic strings via `textContent` and `replaceChildren()`.
   - Uses `setPointerCapture`, `pointercancel`, `reclampHost()` on `render()` and `resize`, and `AbortController` (15s timeout) for clean lifecycle disposal.
