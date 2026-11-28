"use strict";
// JCT Titanium Quota Telemetry Service (Main/Bridge Only - Hardened)
const fs = require("fs");
const path = require("path");
const os = require("os");
const http = require("http");
const https = require("https");

const API_STATUS_PATH = "/exa.language_server_pb.LanguageServerService/GetUserStatus";
const API_QUOTA_SUMMARY_PATH = "/exa.language_server_pb.LanguageServerService/RetrieveUserQuotaSummary";
const REQUEST_BODY = JSON.stringify({
  metadata: { ideName: "antigravity", extensionName: "antigravity", locale: "en" },
});
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const CACHE_TTL_MS = 15000;

let cachedSnapshot = null;
let cachedAt = 0;
let inflightPromise = null;

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err && err.code === "EPERM";
  }
}

function discoverActiveHubs() {
  const daemonDir = path.join(os.homedir(), ".gemini", "antigravity", "daemon");
  if (!fs.existsSync(daemonDir)) return [];
  let entries;
  try {
    entries = fs.readdirSync(daemonDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const candidates = [];
  for (const ent of entries) {
    if (!ent.isFile() || !ent.name.startsWith("hub_") || !ent.name.endsWith(".json")) continue;
    const fp = path.join(daemonDir, ent.name);
    try {
      const stat = fs.statSync(fp);
      const raw = JSON.parse(fs.readFileSync(fp, "utf8"));
      const pid = Number(raw.pid);
      const csrfToken = typeof raw.csrfToken === "string" ? raw.csrfToken.trim() : "";
      const httpPort = Number(raw.httpPort) || null;
      const httpsPort = Number(raw.httpsPort) || null;
      if (!csrfToken || (!httpPort && !httpsPort)) continue;
      if (!isPidAlive(pid)) continue;
      candidates.push({
        pid,
        httpPort,
        httpsPort,
        csrfToken,
        mtimeMs: stat.mtimeMs,
        file: ent.name,
      });
    } catch {
      // ignore malformed or transient hub file
    }
  }
  candidates.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return candidates;
}

function postLoopbackRpc(port, useHttps, apiPath, csrfToken, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    const lib = useHttps ? https : http;
    let settled = false;
    let hardTimer = null;
    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      if (hardTimer) clearTimeout(hardTimer);
      if (err) reject(err);
      else resolve(val);
    };

    const options = {
      hostname: "127.0.0.1",
      port,
      path: apiPath,
      method: "POST",
      timeout: timeoutMs,
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1",
        "x-codeium-csrf-token": csrfToken,
        "Content-Length": Buffer.byteLength(REQUEST_BODY),
      },
    };
    if (useHttps) {
      // Restricted strictly to loopback 127.0.0.1 local language server self-signed cert
      options.rejectUnauthorized = false;
    }

    const req = lib.request(options, (res) => {
      const chunks = [];
      let total = 0;
      let ended = false;
      res.on("data", (chunk) => {
        total += chunk.length;
        if (total > MAX_RESPONSE_BYTES) {
          req.destroy(new Error("Response exceeds 2MB limit"));
          finish(new Error("RESPONSE_TOO_LARGE"));
          return;
        }
        chunks.push(chunk);
      });
      res.on("end", () => {
        ended = true;
        if (res.statusCode !== 200) {
          finish(new Error(`HTTP_${res.statusCode}`));
          return;
        }
        try {
          const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          finish(null, parsed);
        } catch {
          finish(new Error("INVALID_JSON"));
        }
      });
      res.on("aborted", () => finish(new Error("RESPONSE_ABORTED")));
      res.on("error", (err) => finish(err));
      res.on("close", () => {
        if (!ended) finish(new Error("RESPONSE_CLOSED_EARLY"));
      });
    });

    hardTimer = setTimeout(() => {
      req.destroy(new Error("RPC_HARD_TIMEOUT"));
      finish(new Error("RPC_HARD_TIMEOUT"));
    }, timeoutMs);
    req.on("timeout", () => {
      req.destroy(new Error("RPC_TIMEOUT"));
      finish(new Error("RPC_TIMEOUT"));
    });
    req.on("error", (err) => finish(err));
    req.write(REQUEST_BODY);
    req.end();
  });
}

async function callHubRpc(hub, apiPath) {
  if (hub.httpPort) {
    try {
      return await postLoopbackRpc(hub.httpPort, false, apiPath, hub.csrfToken);
    } catch {
      // transport fallback to httpsPort
    }
  }
  if (hub.httpsPort) {
    return await postLoopbackRpc(hub.httpsPort, true, apiPath, hub.csrfToken);
  }
  throw new Error("NO_PORT");
}

function detectWindowKey(bucket) {
  const s = `${bucket?.window || ""} ${bucket?.windowType || ""} ${bucket?.label || ""} ${bucket?.title || ""} ${bucket?.bucketId || ""}`.toLowerCase();
  if (s.includes("5h") || s.includes("5 hour") || s.includes("five") || s.includes("short") || s.includes("session")) return "5h";
  if (s.includes("week") || s.includes("7d") || s.includes("7 d")) return "weekly";
  return "other";
}

function normalizeRemaining(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  const pct = n <= 1.0001 && n >= 0 ? Math.round(n * 100) : Math.round(n);
  return Math.max(0, Math.min(100, pct));
}

function parseQuotaSnapshot(statusResp, summaryResp) {
  const user = statusResp?.userStatus || statusResp || {};
  const tier =
    user?.planStatus?.planInfo?.planName ||
    user?.userTier?.name ||
    user?.planInfo?.planName ||
    "";

  const groups = [];
  const summaryGroups = summaryResp?.quotaGroups || summaryResp?.groups || summaryResp?.userQuotaSummary?.quotaGroups;
  if (Array.isArray(summaryGroups) && summaryGroups.length > 0) {
    summaryGroups.forEach((g, idx) => {
      const buckets = Array.isArray(g?.buckets || g?.quotas || g?.windows) ? (g.buckets || g.quotas || g.windows) : [];
      const quotas = [];
      for (const b of buckets) {
        const rem = normalizeRemaining(b?.remainingFraction ?? b?.remainingPercentage ?? b?.remaining);
        if (rem === null) continue;
        quotas.push({
          window: detectWindowKey(b),
          label: String(b?.label || b?.title || "Quota"),
          remaining: rem,
          resetTime: b?.resetTime ? String(b.resetTime) : "Ready",
        });
      }
      if (quotas.length > 0) {
        quotas.sort((a, b) => (a.window === "5h" ? -1 : b.window === "5h" ? 1 : 0));
        groups.push({
          id: String(g?.id || g?.groupId || `group-${idx}`),
          title: String(g?.title || g?.name || `Quota Group ${idx + 1}`),
          quotas,
        });
      }
    });
  }

  if (groups.length === 0) {
    const configs = user?.cascadeModelConfigData?.clientModelConfigs;
    if (Array.isArray(configs)) {
      const bucketMap = new Map();
      for (const m of configs) {
        if (m?.disabled) continue;
        const qi = m?.quotaInfo;
        if (!qi) continue;
        const rem = normalizeRemaining(qi.remainingFraction);
        if (rem === null) continue;
        const ident = `${m.label || ""} ${m.modelId || m?.modelOrAlias?.model || ""}`.toLowerCase();
        let key = "other";
        let title = m.label || "Other Models";
        if (ident.includes("gemini")) {
          key = "gemini";
          title = "Gemini Models";
        } else if (ident.includes("claude") || ident.includes("gpt") || ident.includes("openai") || ident.includes("anthropic")) {
          key = "claude-gpt";
          title = "Claude & GPT";
        }
        if (!bucketMap.has(key)) {
          bucketMap.set(key, {
            id: key,
            title,
            quotas: [{ window: "5h", label: "5h", remaining: rem, resetTime: qi.resetTime ? String(qi.resetTime) : "Ready" }],
          });
        }
      }
      for (const v of bucketMap.values()) groups.push(v);
    }
  }

  return {
    ok: groups.length > 0,
    updatedAtMs: Date.now(),
    tier: String(tier || ""),
    groups,
    error: groups.length > 0 ? undefined : "emptyQuota",
  };
}

async function fetchQuotaSnapshotUncached() {
  const hubs = discoverActiveHubs();
  if (hubs.length === 0) {
    return { ok: false, updatedAtMs: Date.now(), tier: "", groups: [], error: "noHub" };
  }

  for (const hub of hubs.slice(0, 2)) {
    try {
      const statusResp = await callHubRpc(hub, API_STATUS_PATH);
      let summaryResp = null;
      try {
        summaryResp = await callHubRpc(hub, API_QUOTA_SUMMARY_PATH);
      } catch {
        // Optional summary RPC
      }
      const snap = parseQuotaSnapshot(statusResp, summaryResp);
      if (snap.ok) {
        snap.hubPid = hub.pid;
        cachedSnapshot = snap;
        cachedAt = Date.now();
        return snap;
      }
    } catch {
      // try next active hub
    }
  }

  return { ok: false, updatedAtMs: Date.now(), tier: "", groups: [], error: "rpcUnavailable" };
}

async function fetchQuotaSnapshot(forceRefresh = false) {
  if (!forceRefresh && cachedSnapshot && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedSnapshot;
  }
  if (inflightPromise) {
    return inflightPromise;
  }
  inflightPromise = fetchQuotaSnapshotUncached().finally(() => {
    inflightPromise = null;
  });
  return inflightPromise;
}

module.exports = { fetchQuotaSnapshot, discoverActiveHubs };
