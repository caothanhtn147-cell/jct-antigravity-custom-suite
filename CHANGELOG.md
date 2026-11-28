# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-28

### Added
- Unified BetterGravity-compatible plugins: `hyper-video-bg`, `master-visual-suite`, and `jct-quota-telemetry`.
- Free-floating, pointer-capture draggable Shadow-DOM quota widget with persisted coordinates and compact/full modes.
- Local loopback HTTP micro-bridge (`127.0.0.1:8798`) with strict `Host`/`Origin` enforcement and 1.5s hard RPC timeouts.
- Automated integrity check (`scripts/check_integrity.py`) and 1-click installer (`scripts/install_jct_custom_suite.py`).
- GitHub Actions CI workflow, `.gitattributes`, `.editorconfig`, `SECURITY.md`, and MIT `LICENSE`.
