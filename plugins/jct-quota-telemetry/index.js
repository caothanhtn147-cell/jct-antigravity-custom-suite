"use strict";
// JCT Quota Telemetry — Draggable Floating Obsidian Shadow-DOM Widget (PointerCapture + Safe Storage + Zero Emoji)
(() => {
  const BRIDGE_URL = "http://127.0.0.1:8798/quota";
  const HOST_ID = "jct-quota-shadow-host";
  const STORAGE_COLLAPSED = "jct_quota_collapsed_v1";
  const STORAGE_COMPACT = "jct_quota_compact_v1";
  const STORAGE_POS = "jct_quota_pos_v1";
  const POLL_INTERVAL_MS = 90000;
  const COUNTDOWN_TICK_MS = 60000;
  const FETCH_TIMEOUT_MS = 15000;
  const WIDGET_WIDTH = 232;

  let currentSnapshot = null;
  let isFetching = false;
  let pendingForceRefresh = false;
  let activeController = null;
  let shadowRootRef = null;
  let hostRef = null;
  let disposed = false;

  // Drag state
  let isDragging = false;
  let activePointerId = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  function safeGet(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {}
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  function healthColor(pct) {
    if (pct >= 50) return "#34d399";
    if (pct >= 20) return "#fbbf24";
    return "#f87171";
  }

  function formatReset(resetStr) {
    if (!resetStr || resetStr === "Ready") return "Ready";
    const ts = Date.parse(resetStr);
    if (!Number.isFinite(ts)) return String(resetStr);
    const diffMs = ts - Date.now();
    if (diffMs <= 0) return "Ready";
    const mins = Math.ceil(diffMs / 60000);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const remM = mins % 60;
    if (hrs < 24) return remM > 0 ? `${hrs}h ${remM}m` : `${hrs}h`;
    const days = Math.floor(hrs / 24);
    const remH = hrs % 24;
    return remH > 0 ? `${days}d ${remH}h` : `${days}d`;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function clampPosition(left, top, hostEl) {
    const rect = hostEl ? hostEl.getBoundingClientRect() : { width: WIDGET_WIDTH, height: 120 };
    const w = rect.width || WIDGET_WIDTH;
    const h = rect.height || 100;
    const maxL = Math.max(8, window.innerWidth - w - 8);
    const maxT = Math.max(8, window.innerHeight - h - 8);
    return {
      left: Math.max(8, Math.min(maxL, Math.round(left))),
      top: Math.max(8, Math.min(maxT, Math.round(top))),
    };
  }

  function reclampHost() {
    if (!hostRef || disposed) return;
    const rect = hostRef.getBoundingClientRect();
    const c = clampPosition(rect.left, rect.top, hostRef);
    hostRef.style.left = `${c.left}px`;
    hostRef.style.top = `${c.top}px`;
  }

  function applySavedOrDefaultPosition(hostEl) {
    if (!hostEl) return;
    let saved = null;
    try {
      const raw = safeGet(STORAGE_POS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Number.isFinite(parsed?.left) && Number.isFinite(parsed?.top)) {
          saved = parsed;
        }
      }
    } catch {}

    hostEl.style.position = "fixed";
    hostEl.style.width = `${WIDGET_WIDTH}px`;
    hostEl.style.zIndex = "9999";
    hostEl.style.margin = "0";
    hostEl.style.right = "auto";
    hostEl.style.bottom = "auto";

    if (saved) {
      const c = clampPosition(saved.left, saved.top, hostEl);
      hostEl.style.left = `${c.left}px`;
      hostEl.style.top = `${c.top}px`;
    } else {
      const defLeft = Math.max(12, window.innerWidth - WIDGET_WIDTH - 24);
      const defTop = 56;
      const c = clampPosition(defLeft, defTop, hostEl);
      hostEl.style.left = `${c.left}px`;
      hostEl.style.top = `${c.top}px`;
    }
  }

  function buildStyles() {
    return `
      :host {
        display: block;
        font-family: var(--font-sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif);
        user-select: none;
        pointer-events: auto;
      }
      .card {
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(12, 14, 20, 0.84);
        backdrop-filter: blur(12px);
        color: rgba(244, 244, 245, 0.94);
        padding: 8px 10px;
        font-size: 11px;
        line-height: 1.35;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
      }
      .hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        cursor: grab;
        touch-action: none;
      }
      .hdr.dragging {
        cursor: grabbing;
      }
      .title-wrap {
        display: flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
      }
      .drag-grip {
        color: rgba(161, 161, 170, 0.72);
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      .title {
        font-weight: 600;
        font-size: 11px;
        letter-spacing: 0.02em;
        color: #e4e4e7;
      }
      .tier {
        font-size: 9.5px;
        font-weight: 600;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(56, 189, 248, 0.16);
        color: #7dd3fc;
        border: 1px solid rgba(56, 189, 248, 0.28);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 84px;
      }
      .actions {
        display: flex;
        align-items: center;
        gap: 2px;
        flex-shrink: 0;
        cursor: default;
      }
      .btn {
        background: transparent;
        border: none;
        color: rgba(228, 228, 231, 0.65);
        width: 20px;
        height: 20px;
        border-radius: 5px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
        transition: background 0.15s, color 0.15s;
      }
      .btn:hover {
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
      }
      .btn.spinning svg {
        animation: jct-spin 0.8s linear infinite;
      }
      @keyframes jct-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .body {
        margin-top: 7px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .card.collapsed .body { display: none; }
      .compact-line {
        display: none;
        margin-top: 5px;
        font-size: 10.5px;
        color: rgba(228, 228, 231, 0.85);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .card.compact .body { display: none; }
      .card.compact .compact-line { display: flex; gap: 8px; flex-wrap: wrap; }
      .grp-name {
        font-size: 10px;
        font-weight: 600;
        color: rgba(212, 212, 216, 0.84);
        margin-bottom: 3px;
      }
      .q-row {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-bottom: 4px;
      }
      .q-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10px;
      }
      .q-left { color: rgba(212, 212, 216, 0.78); }
      .q-pct { font-weight: 600; font-variant-numeric: tabular-nums; }
      .track {
        height: 4px;
        width: 100%;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      .fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.25s ease, background-color 0.25s ease;
      }
      .status-msg {
        font-size: 10px;
        color: rgba(161, 161, 170, 0.9);
      }
    `;
  }

  function render() {
    if (!shadowRootRef || disposed) return;
    const card = shadowRootRef.querySelector(".card");
    const body = shadowRootRef.querySelector(".body");
    const compactLine = shadowRootRef.querySelector(".compact-line");
    const tierEl = shadowRootRef.querySelector(".tier");
    const refreshBtn = shadowRootRef.querySelector(".btn-refresh");
    if (!card || !body || !compactLine || !tierEl) return;

    const isCollapsed = safeGet(STORAGE_COLLAPSED) === "1";
    const isCompact = safeGet(STORAGE_COMPACT) === "1";
    card.classList.toggle("collapsed", isCollapsed);
    card.classList.toggle("compact", !isCollapsed && isCompact);
    if (refreshBtn) refreshBtn.classList.toggle("spinning", isFetching);

    const data = currentSnapshot;
    if (!data || !data.ok || !Array.isArray(data.groups) || data.groups.length === 0) {
      tierEl.style.display = "none";
      const errTxt = data?.error === "noHub" ? "Waiting for language server..." : "Quota bridge offline";
      body.replaceChildren(el("div", "status-msg", errTxt));
      compactLine.textContent = errTxt;
      reclampHost();
      return;
    }

    if (data.tier) {
      tierEl.textContent = String(data.tier);
      tierEl.style.display = "inline-block";
    } else {
      tierEl.style.display = "none";
    }

    const groupNodes = [];
    const compactNodes = [];

    for (const grp of data.groups) {
      const grpEl = el("div", "grp");
      grpEl.appendChild(el("div", "grp-name", String(grp.title || "Models")));

      for (const q of (Array.isArray(grp.quotas) ? grp.quotas : [])) {
        const pct = Math.max(0, Math.min(100, Number(q.remaining) || 0));
        const color = healthColor(pct);
        const winLabel = q.window === "5h" ? "5h" : q.window === "weekly" ? "Weekly" : String(q.label || "Quota");
        const resetTxt = formatReset(q.resetTime);

        if (q.window === "5h") {
          const titleStr = String(grp.title || "");
          const shortGrp = titleStr.includes("Gemini") ? "Gemini" : titleStr.includes("Claude") ? "Claude/GPT" : titleStr;
          const chip = el("span");
          chip.style.color = color;
          const strong = el("strong", "", `${shortGrp} `);
          chip.appendChild(strong);
          chip.appendChild(document.createTextNode(`${pct}%`));
          if (compactNodes.length > 0) {
            compactNodes.push(document.createTextNode(" · "));
          }
          compactNodes.push(chip);
        }

        const row = el("div", "q-row");
        const meta = el("div", "q-meta");
        meta.appendChild(el("span", "q-left", `${winLabel} · ${resetTxt}`));
        const pctEl = el("span", "q-pct", `${pct}%`);
        pctEl.style.color = color;
        meta.appendChild(pctEl);

        const track = el("div", "track");
        const fill = el("div", "fill");
        fill.style.width = `${pct}%`;
        fill.style.backgroundColor = color;
        track.appendChild(fill);

        row.appendChild(meta);
        row.appendChild(track);
        grpEl.appendChild(row);
      }
      groupNodes.push(grpEl);
    }

    body.replaceChildren(...groupNodes);
    if (compactNodes.length > 0) {
      compactLine.replaceChildren(...compactNodes);
    } else {
      compactLine.textContent = "Active";
    }
    reclampHost();
  }

  async function pullQuota(force = false) {
    if (disposed) return;
    if (isFetching) {
      if (force) pendingForceRefresh = true;
      return;
    }
    isFetching = true;
    render();

    const controller = new AbortController();
    activeController = controller;
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const resp = await fetch(force ? `${BRIDGE_URL}?force=1` : BRIDGE_URL, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(`HTTP_${resp.status}`);
      currentSnapshot = await resp.json();
    } catch {
      if (!disposed) {
        currentSnapshot = { ok: false, error: "bridgeOffline", groups: [] };
      }
    } finally {
      clearTimeout(timeoutId);
      if (activeController === controller) activeController = null;
      isFetching = false;
      render();
      if (pendingForceRefresh && !disposed) {
        pendingForceRefresh = false;
        pullQuota(true);
      }
    }
  }

  function finishDrag(e) {
    if (!isDragging || !hostRef) return;
    if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    const hdr = shadowRootRef?.querySelector(".hdr");
    if (hdr && activePointerId !== null) {
      try {
        if (hdr.hasPointerCapture && hdr.hasPointerCapture(activePointerId)) {
          hdr.releasePointerCapture(activePointerId);
        }
      } catch {}
    }
    isDragging = false;
    activePointerId = null;
    hdr?.classList.remove("dragging");
    reclampHost();
    const rect = hostRef.getBoundingClientRect();
    safeSet(STORAGE_POS, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
  }

  function onPointerMove(e) {
    if (!isDragging || !hostRef || disposed) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    const next = clampPosition(e.clientX - dragOffsetX, e.clientY - dragOffsetY, hostRef);
    hostRef.style.left = `${next.left}px`;
    hostRef.style.top = `${next.top}px`;
  }

  function onWindowResize() {
    reclampHost();
  }

  function mountWidget() {
    if (disposed || !document.body) return false;
    const existing = document.getElementById(HOST_ID);
    if (existing) {
      hostRef = existing;
      return true;
    }

    const host = document.createElement("div");
    host.id = HOST_ID;
    hostRef = host;
    const shadow = host.attachShadow({ mode: "open" });
    shadowRootRef = shadow;

    const cssText = buildStyles();
    let styleApplied = false;
    try {
      if (typeof CSSStyleSheet !== "undefined" && "adoptedStyleSheets" in shadow) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(cssText);
        shadow.adoptedStyleSheets = [sheet];
        styleApplied = true;
      }
    } catch {}

    shadow.innerHTML = `
      ${styleApplied ? "" : `<style>${cssText}</style>`}
      <div class="card">
        <div class="hdr" title="Drag to move anywhere · Double-click to reset">
          <div class="title-wrap">
            <span class="drag-grip" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="2"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/><circle cx="15" cy="18" r="2"/></svg>
            </span>
            <span class="title">Quota</span>
            <span class="tier" style="display:none;"></span>
          </div>
          <div class="actions">
            <button type="button" class="btn btn-compact" title="Compact / Full">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/></svg>
            </button>
            <button type="button" class="btn btn-refresh" title="Refresh quota">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
            </button>
            <button type="button" class="btn btn-toggle" title="Collapse / Expand">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
        </div>
        <div class="compact-line"></div>
        <div class="body"><div class="status-msg">Loading quota...</div></div>
      </div>
    `;

    document.body.append(host);
    applySavedOrDefaultPosition(host);

    const hdr = shadow.querySelector(".hdr");
    hdr?.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest(".actions")) return;
      e.preventDefault();
      const rect = host.getBoundingClientRect();
      isDragging = true;
      activePointerId = e.pointerId ?? null;
      dragOffsetX = e.clientX - rect.left;
      dragOffsetY = e.clientY - rect.top;
      hdr.classList.add("dragging");
      if (activePointerId !== null && hdr.setPointerCapture) {
        try { hdr.setPointerCapture(activePointerId); } catch {}
      }
    });

    hdr?.addEventListener("dblclick", (e) => {
      if (e.target instanceof Element && e.target.closest(".actions")) return;
      safeRemove(STORAGE_POS);
      applySavedOrDefaultPosition(host);
    });

    shadow.querySelector(".btn-refresh")?.addEventListener("click", (e) => {
      e.stopPropagation();
      pullQuota(true);
    });
    shadow.querySelector(".btn-compact")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = safeGet(STORAGE_COMPACT) === "1" ? "0" : "1";
      safeSet(STORAGE_COMPACT, next);
      safeSet(STORAGE_COLLAPSED, "0");
      render();
    });
    shadow.querySelector(".btn-toggle")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = safeGet(STORAGE_COLLAPSED) === "1" ? "0" : "1";
      safeSet(STORAGE_COLLAPSED, next);
      render();
    });

    render();
    pullQuota(false);
    return true;
  }

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);
  window.addEventListener("resize", onWindowResize);

  mountWidget();
  const bootTimer = setInterval(() => {
    if (mountWidget()) clearInterval(bootTimer);
  }, 1500);
  const pollTimer = setInterval(() => {
    if (document.getElementById(HOST_ID)) pullQuota(false);
    else mountWidget();
  }, POLL_INTERVAL_MS);
  const tickTimer = setInterval(() => {
    if (document.getElementById(HOST_ID) && currentSnapshot) render();
  }, COUNTDOWN_TICK_MS);

  if (typeof plugin !== "undefined" && plugin && typeof plugin.onDispose === "function") {
    plugin.onDispose(() => {
      disposed = true;
      isDragging = false;
      activePointerId = null;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
      window.removeEventListener("resize", onWindowResize);
      if (activeController) {
        try { activeController.abort(); } catch {}
        activeController = null;
      }
      clearInterval(bootTimer);
      clearInterval(pollTimer);
      clearInterval(tickTimer);
      document.getElementById(HOST_ID)?.remove();
    });
  }
})();
