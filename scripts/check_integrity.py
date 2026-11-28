import ast
import json
import os
import shutil
import subprocess

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
node_bin = shutil.which("node") or shutil.which("node.exe")
if not node_bin:
    print("INTEGRITY_ERROR: node binary not found in PATH")
    raise SystemExit(1)

errors = []
for root, dirs, files in os.walk(REPO_ROOT):
    dirs[:] = [d for d in dirs if d not in {".git", "node_modules", "__pycache__"}]
    for fn in files:
        fp = os.path.join(root, fn)
        if fn.endswith((".js", ".cjs", ".mjs")):
            r = subprocess.run([node_bin, "--check", fp], capture_output=True, text=True)
            if r.returncode != 0:
                errors.append(f"JS ERROR {fp}: {r.stderr}")
        elif fn.endswith((".py", ".pyw")):
            try:
                with open(fp, "r", encoding="utf-8") as f:
                    src = f.read()
                ast.parse(src, filename=fp)
            except Exception as exc:
                errors.append(f"PY ERROR {fp}: {exc}")
        elif fn.endswith(".json"):
            try:
                with open(fp, "r", encoding="utf-8") as f:
                    json.load(f)
            except Exception as exc:
                errors.append(f"JSON ERROR {fp}: {exc}")

if errors:
    for e in errors:
        print(e)
    raise SystemExit(1)

print("INTEGRITY_CHECK_PASS: 0 errors")
