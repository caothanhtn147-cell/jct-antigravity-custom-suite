import json
import os
import shutil
import subprocess

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG_ROOT = os.path.expandvars(r"%APPDATA%\BetterGravity")
BG_PLUGINS = os.path.join(BG_ROOT, "plugins")
BG_SETTINGS = os.path.join(BG_ROOT, "settings.json")
SUITE_DIR = r"F:\JCT_TITANIUM_SUITE"
STARTUP_DIR = os.path.expandvars(r"%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup")


def main():
    os.makedirs(BG_PLUGINS, exist_ok=True)
    os.makedirs(SUITE_DIR, exist_ok=True)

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
            shutil.copy2(src, os.path.join(SUITE_DIR, fn))

    pyw_src = os.path.join(REPO_ROOT, "services", "JCT_Quota_Bridge.pyw")
    pyw_dst = os.path.join(STARTUP_DIR, "JCT_Quota_Bridge.pyw")
    if os.path.exists(pyw_src):
        shutil.copy2(pyw_src, pyw_dst)

    if os.path.exists(BG_SETTINGS):
        cfg = json.load(open(BG_SETTINGS, "r", encoding="utf-8"))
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

    pyw_exe = shutil.which("pythonw") or shutil.which("python")
    if not pyw_exe:
        raise RuntimeError("Python interpreter not found")
    res = subprocess.run([pyw_exe, pyw_dst], creationflags=0x08000000)
    if res.returncode != 0:
        raise RuntimeError(f"Quota bridge launcher failed with exit code {res.returncode}")
    print("INSTALL_COMPLETE")


if __name__ == "__main__":
    main()
