"use strict";
// JCT Titanium Quota Local HTTP Micro-Bridge (127.0.0.1:8798 - Hardened Origin/Host & Error Handling)
const http = require("http");
const path = require("path");
const { fetchQuotaSnapshot } = require(path.join(__dirname, "jct_quota_service.cjs"));

const HOST = "127.0.0.1";
const PORT = 8798;

function isAllowedOrigin(origin) {
  if (!origin) return true; // non-browser local checks (curl/python)
  try {
    const u = new URL(origin);
    if (u.protocol === "vscode-file:" || u.protocol === "file:") return true;
    if (u.protocol === "http:" || u.protocol === "https:") {
      return u.hostname === "127.0.0.1" || u.hostname === "localhost" || u.hostname === "[::1]";
    }
    return false;
  } catch {
    return false;
  }
}

function isAllowedHost(hostHeader) {
  if (!hostHeader) return false;
  return hostHeader === `127.0.0.1:${PORT}` || hostHeader === `localhost:${PORT}`;
}

const server = http.createServer(async (req, res) => {
  const hostHeader = String(req.headers.host || "");
  if (!isAllowedHost(hostHeader)) {
    res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, error: "forbiddenHost" }));
    return;
  }

  const origin = req.headers.origin ? String(req.headers.origin) : "";
  if (!isAllowedOrigin(origin)) {
    res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, error: "forbiddenOrigin" }));
    return;
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== "GET") {
    res.writeHead(405);
    res.end(JSON.stringify({ ok: false, error: "methodNotAllowed" }));
    return;
  }

  if (req.url && req.url.startsWith("/quota")) {
    const force = req.url.includes("force=1");
    try {
      const snap = await fetchQuotaSnapshot(force);
      res.writeHead(200);
      res.end(JSON.stringify(snap));
    } catch {
      res.writeHead(500);
      res.end(JSON.stringify({ ok: false, error: "bridgeError", groups: [] }));
    }
    return;
  }

  if (req.url === "/health") {
    res.writeHead(200);
    res.end(JSON.stringify({ status: "online", service: "JCT Quota Micro-Bridge", port: PORT }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ ok: false, error: "notFound" }));
});

server.on("error", () => {
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  // Silent background daemon
});
