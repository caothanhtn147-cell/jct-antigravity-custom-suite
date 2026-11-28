import json
import os
import shutil
import subprocess
import time
import urllib.request

HEALTH_URL = "http://127.0.0.1:8798/health"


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
if not node_bin or not os.path.exists(node_bin):
    raise SystemExit(1)

try:
    subprocess.Popen(
        [node_bin, r"F:\JCT_TITANIUM_SUITE\jct_quota_http.cjs"],
        creationflags=0x08000000,
    )
except Exception:
    raise SystemExit(1)

for _ in range(10):
    time.sleep(0.3)
    if is_jct_bridge_alive():
        raise SystemExit(0)

raise SystemExit(1)
