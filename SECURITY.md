# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| 1.x | Yes |

## Local Loopback Architecture

- `services/jct_quota_http.cjs` binds exclusively to `127.0.0.1:8798` and enforces strict `Host` (`127.0.0.1:8798` / `localhost:8798`) and `Origin` (loopback hostnames or `vscode-file:`/`file:` schemes) validation.
- Language server `csrfToken` values read from `~/.gemini/antigravity/daemon/hub_*.json` remain inside the local Node process and are never exposed to renderer DOM/JavaScript.
- Dynamic quota fields are rendered via `textContent` and `replaceChildren()` inside an isolated Shadow DOM root.

## Reporting a Vulnerability

Please report vulnerabilities privately through [GitHub Private Security Advisories](https://github.com/caothanhtn147-cell/jct-antigravity-custom-suite/security/advisories/new). Do not disclose vulnerability details or live local tokens in public issues.
