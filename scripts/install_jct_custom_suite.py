import argparse
import json
import os
import shutil
import subprocess

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG_ROOT = os.path.expandvars(r"%APPDATA%\BetterGravity")
BG_PLUGINS = os.path.join(BG_ROOT, "plugins")
BG_SETTINGS = os.path.join(BG_ROOT, "settings.json")
DEFAULT_SUITE_DIR = os.environ.get(
    "JCT_SUITE_DIR",
    os.path.expandvars(r"%LOCALAPPDATA%\JCT_Antigravity_Suite"),
)
STARTUP_DIR = os.path.expandvars(r"%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup")


def main():
    parser = argparse.ArgumentParser(description="Install JCT Antigravity Custom Suite plugins and local bridge.")
    parser.add_argument("--suite-dir", default=DEFAULT_SUITE_DIR, help="Target directory for local services")
    parser.add_argument("--no-launch", action="store_true", help="Sync files without starting the background bridge")
    args = parser.parse_args()
    suite_dir = os.path.abspath(os.path.expandvars(args.suite_dir))

    os.makedirs(BG_PLUGINS, exist_ok=True)
    os.makedirs(suite_dir, exist_ok=True)

    plugin_ids = ["hyper-video-bg", "master-visual-suite", "jct-quota-telemetry"]
    for pid in plugin_ids:
        src = os.path.join(REPO_ROOT, "plugins", pid)
        dst = os.path.join(BG_PLUGINS, pid)
        if os.path.exists(src):
            shutil.copytree(src, dst, dirs_exist_ok=True)
            print(f"Synced plugin: {pid}")

    for fn in ["jct_quota_service.cjs", "jct_quota_http.cjs"]:
        src = os.path.join(REPO_ROOT, "services", fn)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(suite_dir, fn))

    with open(os.path.join(BG_ROOT, "jct_suite_dir.txt"), "w", encoding="utf-8") as f:
        f.write(suite_dir)

    pyw_src = os.path.join(REPO_ROOT, "services", "JCT_Quota_Bridge.pyw")
    pyw_dst = os.path.join(STARTUP_DIR, "JCT_Quota_Bridge.pyw")
    if os.path.exists(pyw_src):
        shutil.copy2(pyw_src, pyw_dst)

    if os.path.exists(BG_SETTINGS):
        with open(BG_SETTINGS, "r", encoding="utf-8") as f:
            cfg = json.load(f)
    else:
        cfg = {"schemaVersion": 1, "themes": {"enabled": []}, "plugins": {"developerMode": True, "enabled": []}, "reapplyAfterHostUpdate": True}

    cfg.setdefault("plugins", {})["developerMode"] = True
    enabled = cfg["plugins"].setdefault("enabled", [])
    for pid in plugin_ids:
        if pid not in enabled:
            enabled.append(pid)
    with open(BG_SETTINGS, "w", encoding="utf-8") as f:
        json.dump(cfg, f, indent=2)
    print("Updated BetterGravity settings.json")

    if args.no_launch:
        print("INSTALL_COMPLETE (no-launch)")
        return

    pyw_exe = shutil.which("pythonw") or shutil.which("python")
    if not pyw_exe:
        raise RuntimeError("Python interpreter not found")
    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)
    res = subprocess.run([pyw_exe, pyw_dst], creationflags=creationflags)
    if res.returncode != 0:
        raise RuntimeError(f"Quota bridge launcher failed with exit code {res.returncode}")
    print("INSTALL_COMPLETE")


if __name__ == "__main__":
    main()
