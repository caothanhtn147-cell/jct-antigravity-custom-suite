# Security Policy

## Local Loopback Architecture

- `services/jct_quota_http.cjs` binds exclusively to `127.0.0.1:8798` and enforces strict `Host` (`127.0.0.1:8798` / `localhost:8798`) and `Origin` (loopback hostnames or `vscode-file:`/`file:` schemes) validation.
- Language server `csrfToken` values read from `~/.gemini/antigravity/daemon/hub_*.json` never leave the local Node process and are never exposed to renderer DOM/JavaScript.
- All dynamic quota fields are rendered via `textContent` and `replaceChildren()` inside an isolated Shadow DOM root.

## Reporting a Vulnerability

Please open a private security advisory or repository issue without publishing live local tokens or personal session artifacts.
