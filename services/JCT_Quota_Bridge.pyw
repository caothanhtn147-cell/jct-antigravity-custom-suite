import json
import os
import shutil
import subprocess
import time
import urllib.request

HEALTH_URL = "http://127.0.0.1:8798/health"


def resolve_http_bridge_script() -> str:
    candidates = []
    ptr_file = os.path.expandvars(r"%APPDATA%\BetterGravity\jct_suite_dir.txt")
    if os.path.isfile(ptr_file):
        try:
            with open(ptr_file, "r", encoding="utf-8") as f:
                custom_dir = f.read().strip()
            if custom_dir:
                candidates.append(os.path.join(custom_dir, "jct_quota_http.cjs"))
        except OSError:
            pass
    if os.environ.get("JCT_SUITE_DIR"):
        candidates.append(os.path.join(os.path.expandvars(os.environ["JCT_SUITE_DIR"]), "jct_quota_http.cjs"))
    candidates.append(os.path.join(os.path.expandvars(r"%LOCALAPPDATA%\JCT_Antigravity_Suite"), "jct_quota_http.cjs"))
    candidates.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "jct_quota_http.cjs"))
    for p in candidates:
        if os.path.isfile(p):
            return p
    return candidates[0]


def is_jct_bridge_alive() -> bool:
    try:
        with urllib.request.urlopen(HEALTH_URL, timeout=1) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                return data.get("service") == "JCT Quota Micro-Bridge"
    except Exception:
        pass
    return False


if is_jct_bridge_alive():
    raise SystemExit(0)

node_bin = (
    shutil.which("node")
    or shutil.which("node.exe")
    or os.path.expandvars(r"%LOCALAPPDATA%\Programs\nodejs\node.exe")
)
bridge_script = resolve_http_bridge_script()
if not node_bin or not os.path.exists(node_bin) or not os.path.isfile(bridge_script):
    raise SystemExit(1)

try:
    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)
    subprocess.Popen([node_bin, bridge_script], creationflags=creationflags)
except Exception:
    raise SystemExit(1)

for _ in range(10):
    time.sleep(0.3)
    if is_jct_bridge_alive():
        raise SystemExit(0)

raise SystemExit(1)
