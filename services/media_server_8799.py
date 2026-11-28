r"""JCT HyperReal Media Server v3.2 (Persistent Config + Full Assets)
Binds 127.0.0.1:8799 using JCT_MEDIA_DIR (defaults to %LOCALAPPDATA%\JCT_Antigravity_Suite\media).
- Persists configuration in <ROOT>\studio_config.json via GET/POST /config.
- Enforces connection timeouts, 512 MB user_media cap, and UPLOAD_LOCK + CONFIG_LOCK.
- Atomic .part uploads with os.replace after full Content-Length read.
- Serves static .svg only under /assets (prevents stored XSS in /user_media).
"""
import os
import sys
import json
import re
import time
import uuid
import secrets
import threading
import mimetypes
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import unquote, quote, parse_qs, urlparse

UPLOAD_LOCK = threading.Lock()
CONFIG_LOCK = threading.Lock()
RESERVED_UPLOAD_BYTES = 0

ROOT = os.environ.get(
    "JCT_MEDIA_DIR",
    os.path.join(os.path.expandvars(r"%LOCALAPPDATA%\JCT_Antigravity_Suite"), "media"),
)
PORT = 8799
READY_DIR = os.path.join(ROOT, "ready")
POSTERS_DIR = os.path.join(ROOT, "posters")
ASSETS_DIR = os.path.join(ROOT, "assets")
USER_MEDIA_DIR = os.path.join(ROOT, "user_media")
TOKEN_FILE = os.path.join(ROOT, "server_token.txt")
CONFIG_FILE = os.path.join(ROOT, "studio_config.json")
LOG_FILE = os.path.join(ROOT, "simple_server.log")

os.makedirs(USER_MEDIA_DIR, exist_ok=True)

ALLOWED_UPLOAD_EXTS = {
    ".mp4", ".webm", ".mov", ".m4v",
    ".webp", ".png", ".jpg", ".jpeg", ".gif",
    ".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac",
}
MAX_UPLOAD_BYTES = 120 * 1024 * 1024  # 120 MB / file
MAX_USER_MEDIA_TOTAL_BYTES = 512 * 1024 * 1024  # 512 MB cap

EXTRA_MIME = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".m4v": "video/mp4",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
    ".flac": "audio/flac",
}


def load_or_create_token():
    if os.path.isfile(TOKEN_FILE):
        tok = open(TOKEN_FILE, "r", encoding="utf-8").read().strip()
        if len(tok) >= 16:
            return tok
    tok = secrets.token_hex(24)
    with open(TOKEN_FILE, "w", encoding="utf-8") as f:
        f.write(tok)
    return tok


API_TOKEN = load_or_create_token()


def log(msg):
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(f"{msg}\n")
    except Exception:
        pass


def guess_mime(filepath):
    ext = os.path.splitext(filepath)[1].lower()
    if ext in EXTRA_MIME:
        return EXTRA_MIME[ext]
    return mimetypes.guess_type(filepath)[0] or "application/octet-stream"


def find_poster(stem):
    for ext in (".webp", ".jpg", ".jpeg", ".png"):
        name = f"{stem}{ext}"
        if os.path.isfile(os.path.join(POSTERS_DIR, name)):
            return f"/posters/{quote(name)}"
    return None


def safe_upload_name(raw_name):
    base = os.path.basename(unquote(str(raw_name or "")).strip())
    base = re.sub(r"[^a-zA-Z0-9._\-\u00C0-\u024F\u1E00-\u1EFF ]+", "_", base).strip()
    if not base or base in (".", ".."):
        return ""
    return base[:100]


def safe_existing_name(raw_name):
    base = os.path.basename(unquote(str(raw_name or "")).strip())
    if not base or base in (".", "..") or "/" in base or "\\" in base:
        return ""
    return base


def read_studio_config():
    with CONFIG_LOCK:
        return _read_studio_config_unlocked()


def _read_studio_config_unlocked():
    if not os.path.isfile(CONFIG_FILE):
        return {}
    try:
        data = json.loads(open(CONFIG_FILE, "r", encoding="utf-8").read() or "{}")
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def update_studio_config(patch):
    with CONFIG_LOCK:
        merged = _read_studio_config_unlocked()
        merged.update(patch)
        encoded = json.dumps(merged, ensure_ascii=False, indent=2, allow_nan=False).encode("utf-8")
        if len(encoded) > 65536:
            return None, "Merged config exceeds 64KB"
        tmp = f"{CONFIG_FILE}.{uuid.uuid4().hex[:6]}.tmp"
        try:
            with open(tmp, "wb") as f:
                f.write(encoded)
            os.replace(tmp, CONFIG_FILE)
            return merged, None
        except Exception as e:
            try:
                if os.path.exists(tmp):
                    os.remove(tmp)
            except OSError:
                pass
            return None, str(e)


def dir_total_bytes(path_dir):
    total = 0
    if not os.path.isdir(path_dir):
        return 0
    for fn in os.listdir(path_dir):
        fp = os.path.join(path_dir, fn)
        if os.path.isfile(fp) and not fn.endswith(".part"):
            try:
                total += os.path.getsize(fp)
            except OSError:
                pass
    return total


def list_user_media():
    images, videos, audios = [], [], []
    base_dir = os.path.realpath(USER_MEDIA_DIR)
    if not os.path.isdir(base_dir):
        return {"images": images, "videos": videos, "audios": audios}
    for fn in sorted(os.listdir(base_dir), reverse=True):
        if fn.endswith(".part"):
            continue
        fp = os.path.realpath(os.path.join(base_dir, fn))
        if not fp.startswith(base_dir + os.sep) or not os.path.isfile(fp):
            continue
        ext = os.path.splitext(fn)[1].lower()
        if ext not in ALLOWED_UPLOAD_EXTS:
            continue
        try:
            sz = os.path.getsize(fp)
        except OSError:
            continue
        item = {
            "fileName": fn,
            "name": re.sub(r"^\d{10,}_[a-f0-9]{4,8}_", "", re.sub(r"^\d{10,}_", "", fn)),
            "url": f"/user_media/{quote(fn)}",
            "size": sz,
        }
        if ext in (".webp", ".png", ".jpg", ".jpeg", ".gif"):
            images.append(item)
        elif ext in (".mp4", ".webm", ".mov", ".m4v"):
            videos.append(item)
        elif ext in (".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac"):
            audios.append(item)
    return {"images": images, "videos": videos, "audios": audios}


class MediaHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 15

    def setup(self):
        super().setup()
        self.request.settimeout(self.timeout)

    def log_message(self, format, *args):
        pass

    def _is_allowed_origin(self):
        origin = (self.headers.get("Origin") or "").strip()
        if not origin:
            return True
        if origin == "null":
            return False
        try:
            p = urlparse(origin)
            if p.scheme in ("http", "https"):
                return p.hostname in ("127.0.0.1", "localhost")
            return p.scheme in ("file", "vscode-webview")
        except Exception:
            return False

    def _send_cors_headers(self):
        origin = (self.headers.get("Origin") or "").strip()
        if origin and self._is_allowed_origin():
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        else:
            self.send_header("Access-Control-Allow-Origin", "https://127.0.0.1")
        self.send_header("Access-Control-Allow-Methods", "GET, HEAD, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Range, Content-Type, Accept, X-JCT-Token, X-File-Name")
        self.send_header("Access-Control-Expose-Headers", "Content-Range, Content-Length, Accept-Ranges")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-cache")

    def _send_json(self, obj, status=200, head_only=False):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    def _send_empty(self, status, extra_headers=None, send_cl=True):
        self.send_response(status)
        self._send_cors_headers()
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        if send_cl and status != 204:
            self.send_header("Content-Length", "0")
        self.end_headers()

    def _check_token(self):
        tok = (self.headers.get("X-JCT-Token") or "").strip()
        if not tok or not tok.isascii():
            return False
        return secrets.compare_digest(tok, API_TOKEN)

    def _drain_body(self, limit=1024 * 1024):
        try:
            cl = int(self.headers.get("Content-Length") or "0")
        except ValueError:
            cl = 0
        if cl > 0 and cl <= limit:
            left = cl
            while left > 0:
                chunk = self.rfile.read(min(65536, left))
                if not chunk:
                    break
                left -= len(chunk)
        else:
            self.close_connection = True

    def do_OPTIONS(self):
        self._send_empty(204, send_cl=False)

    def do_HEAD(self):
        self._handle_read(head_only=True)

    def do_GET(self):
        self._handle_read(head_only=False)

    def do_POST(self):
        parsed = urlparse(self.path)
        url_path = unquote(parsed.path)

        if self.headers.get("Transfer-Encoding") or len(self.headers.get_all("Content-Length") or []) > 1:
            self.close_connection = True
            self._send_json({"ok": False, "error": "Invalid HTTP framing"}, 400)
            return

        if not self._is_allowed_origin() or not self._check_token():
            self._drain_body()
            self._send_json({"ok": False, "error": "Forbidden"}, 403)
            return

        if url_path == "/config":
            try:
                cl = int(self.headers.get("Content-Length") or "0")
            except ValueError:
                cl = 0
            if cl <= 0 or cl > 65536:
                self.close_connection = True
                self._send_json({"ok": False, "error": "Invalid config size"}, 413)
                return
            raw = self.rfile.read(cl)
            try:
                def _reject_const(c):
                    raise ValueError(f"Invalid JSON constant: {c}")
                data = json.loads(raw.decode("utf-8") or "{}", parse_constant=_reject_const)
            except Exception:
                self._send_json({"ok": False, "error": "Invalid JSON"}, 400)
                return
            if not isinstance(data, dict):
                self._send_json({"ok": False, "error": "Config must be JSON object"}, 400)
                return
            merged, err = update_studio_config(data)
            if err:
                self._send_json({"ok": False, "error": err}, 413 if "64KB" in err else 500)
                return
            self._send_json({"ok": True, "config": merged}, 200)
            return

        if url_path == "/open-folder":
            self._drain_body()
            try:
                os.startfile(READY_DIR)
                self._send_json({"ok": True, "action": "opened_folder"}, 200)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, 500)
            return

        if url_path == "/upload":
            global RESERVED_UPLOAD_BYTES
            try:
                cl = int(self.headers.get("Content-Length") or "0")
            except ValueError:
                cl = 0
            if cl <= 0 or cl > MAX_UPLOAD_BYTES:
                self.close_connection = True
                self._send_json({"ok": False, "error": "Invalid payload size"}, 413)
                return

            with UPLOAD_LOCK:
                if dir_total_bytes(USER_MEDIA_DIR) + RESERVED_UPLOAD_BYTES + cl > MAX_USER_MEDIA_TOTAL_BYTES:
                    self.close_connection = True
                    self._send_json({"ok": False, "error": "User media quota exceeded (512MB)"}, 507)
                    return
                RESERVED_UPLOAD_BYTES += cl

            try:
                qs = parse_qs(parsed.query)
                raw_name = self.headers.get("X-File-Name") or (qs.get("name", [""])[0])
                clean_name = safe_upload_name(raw_name)
                ext = os.path.splitext(clean_name)[1].lower()
                if not clean_name or ext not in ALLOWED_UPLOAD_EXTS:
                    self._drain_body()
                    self._send_json({"ok": False, "error": "Unsupported file type"}, 400)
                    return

                uid = uuid.uuid4().hex[:6]
                final_name = f"{int(time.time() * 1000)}_{uid}_{clean_name}"
                base_dir = os.path.realpath(USER_MEDIA_DIR)
                dst_path = os.path.realpath(os.path.join(base_dir, final_name))
                tmp_path = dst_path + ".part"
                if not dst_path.startswith(base_dir + os.sep):
                    self._drain_body()
                    self._send_json({"ok": False, "error": "Forbidden path"}, 403)
                    return

                received = 0
                try:
                    with open(tmp_path, "wb") as f:
                        while received < cl:
                            chunk = self.rfile.read(min(256 * 1024, cl - received))
                            if not chunk:
                                break
                            f.write(chunk)
                            received += len(chunk)
                    if received != cl:
                        raise IOError(f"Incomplete upload: {received}/{cl}")
                    os.replace(tmp_path, dst_path)
                except Exception as e:
                    try:
                        if os.path.exists(tmp_path):
                            os.remove(tmp_path)
                    except OSError:
                        pass
                    self.close_connection = True
                    self._send_json({"ok": False, "error": str(e)}, 400)
                    return

                self._send_json({
                    "ok": True,
                    "fileName": final_name,
                    "name": clean_name,
                    "url": f"/user_media/{quote(final_name)}",
                    "size": os.path.getsize(dst_path),
                }, 200)
                return
            finally:
                with UPLOAD_LOCK:
                    RESERVED_UPLOAD_BYTES = max(0, RESERVED_UPLOAD_BYTES - cl)

        if url_path == "/delete_media":
            try:
                cl = int(self.headers.get("Content-Length") or "0")
            except ValueError:
                cl = 0
            if cl > 65536:
                self.close_connection = True
                self._send_json({"ok": False, "error": "Payload too large"}, 413)
                return
            raw = self.rfile.read(cl) if cl > 0 else b"{}"
            try:
                data = json.loads(raw.decode("utf-8") or "{}")
            except Exception:
                data = {}
            if not isinstance(data, dict):
                self._send_json({"ok": False, "error": "Invalid JSON body"}, 400)
                return
            target = safe_existing_name(data.get("fileName") or data.get("name") or "")
            if not target:
                self._send_json({"ok": False, "error": "Missing fileName"}, 400)
                return
            base_dir = os.path.realpath(USER_MEDIA_DIR)
            fp = os.path.realpath(os.path.join(base_dir, target))
            if not fp.startswith(base_dir + os.sep):
                self._send_json({"ok": False, "error": "Forbidden path"}, 403)
                return
            deleted = False
            if os.path.isfile(fp):
                os.remove(fp)
                deleted = True
            self._send_json({"ok": deleted, "deleted": target if deleted else None, **list_user_media()}, 200 if deleted else 404)
            return

        self._drain_body()
        self._send_empty(404)

    def _handle_read(self, head_only=False):
        url_path = unquote(self.path.split("?")[0])

        if url_path in ("/health", "/healthz"):
            self._send_json(
                {"status": "ok", "service": "jct-hyperreal", "version": "3.2", "pid": os.getpid()},
                200,
                head_only,
            )
            return

        if url_path == "/config":
            if not self._is_allowed_origin() or not self._check_token():
                self._send_empty(403)
                return
            self._send_json({"ok": True, "config": read_studio_config()}, 200, head_only)
            return

        if url_path == "/user_media_list":
            self._send_json({"ok": True, **list_user_media()}, 200, head_only)
            return

        if url_path == "/catalog.json":
            items = []
            base_ready = os.path.realpath(READY_DIR)
            if os.path.isdir(base_ready):
                for f in sorted(os.listdir(base_ready)):
                    fp = os.path.realpath(os.path.join(base_ready, f))
                    if not fp.startswith(base_ready + os.sep) or not os.path.isfile(fp):
                        continue
                    if f.lower().endswith((".mp4", ".webm")):
                        stem = os.path.splitext(f)[0]
                        items.append(
                            {
                                "id": stem,
                                "video": f"/ready/{quote(f)}",
                                "poster": find_poster(stem),
                                "size": os.path.getsize(fp),
                            }
                        )
            self._send_json(items, 200, head_only)
            return

        m = re.match(r"^/(ready|posters|assets|user_media)/([^/\\]+)$", url_path)
        if not m:
            self._send_empty(404)
            return

        folder, filename = m.group(1), m.group(2)
        if filename in (".", "..") or filename.endswith(".part"):
            self._send_empty(403)
            return

        ext = os.path.splitext(filename)[1].lower()
        if ext not in EXTRA_MIME or (ext == ".svg" and folder != "assets"):
            self._send_empty(403)
            return

        base_map = {
            "ready": READY_DIR,
            "posters": POSTERS_DIR,
            "assets": ASSETS_DIR,
            "user_media": USER_MEDIA_DIR,
        }
        base_dir = os.path.realpath(base_map[folder])
        filepath = os.path.realpath(os.path.join(base_dir, filename))

        if not filepath.startswith(base_dir + os.sep) or not os.path.isfile(filepath):
            self._send_empty(404)
            return

        real_ext = os.path.splitext(filepath)[1].lower()
        if real_ext not in EXTRA_MIME or (real_ext == ".svg" and folder != "assets"):
            self._send_empty(403)
            return

        try:
            f = open(filepath, "rb")
        except OSError:
            self._send_empty(404)
            return

        try:
            size = os.fstat(f.fileno()).st_size
            ctype = guess_mime(filepath)
            range_header = self.headers.get("Range")

            if size == 0:
                if range_header:
                    self._send_empty(416, {"Content-Range": "bytes */0"})
                    return
                self.send_response(200)
                self._send_cors_headers()
                self.send_header("Content-Type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return

            start, end, status_code = 0, size - 1, 200
            if range_header and not head_only:
                match = re.match(r"^\s*bytes=(\d{0,15})-(\d{0,15})\s*$", range_header)
                if not match or (not match.group(1) and not match.group(2)):
                    self._send_empty(416, {"Content-Range": f"bytes */{size}"})
                    return
                if match.group(1):
                    start = int(match.group(1))
                    if match.group(2):
                        end = min(int(match.group(2)), size - 1)
                else:
                    suffix = int(match.group(2))
                    if suffix <= 0:
                        self._send_empty(416, {"Content-Range": f"bytes */{size}"})
                        return
                    start = max(0, size - suffix)
                if start < 0 or start >= size or end < start:
                    self._send_empty(416, {"Content-Range": f"bytes */{size}"})
                    return
                status_code = 206

            length = end - start + 1
            self.send_response(status_code)
            self._send_cors_headers()
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(length))
            if status_code == 206:
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.end_headers()

            if head_only:
                return

            f.seek(start)
            left = length
            while left > 0:
                chunk = f.read(min(256 * 1024, left))
                if not chunk:
                    break
                self.wfile.write(chunk)
                left -= len(chunk)
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            pass
        finally:
            try:
                f.close()
            except Exception:
                pass


class ResilientServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    log(f"Starting server v3.2 on port {PORT} with PID {os.getpid()}")
    try:
        srv = ResilientServer(("127.0.0.1", PORT), MediaHandler)
        log("Server v3.2 bound successfully, serving forever...")
        srv.serve_forever()
    except Exception as e:
        log(f"Server error: {e}")
