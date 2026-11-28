// JCT HyperReal & Anime Glass Studio v3.2 (Full Parity + Bug-Free Harmonized)
// 3D Times Square + Anime Live + WLOP Cosmic + Pre-baked L-Glass + Split-Browser Cutout + Mali Greeting (Multi-line)
// + Sobel Sketch Reveal + Boot HUD (Auto Boot) + Auto Task Voice List + User/Agent Avatars + Input/Bubble Ornaments + Persistent F: Config
(function () {
  const API = 'http://127.0.0.1:8799';
  const TOKEN = localStorage.getItem('jct_media_token') || 'REPLACE_WITH_LOCAL_TOKEN';
  const KEY = 'jct-hv-prefs-v3';
  const OWNER_KEY = 'jct-bg-owner';

  const GREETING_RX = /^(?:Hey\s+[^,]{1,40},\s+what\s+should\s+we\s+build\s+today\??|Good\s+to\s+see\s+you,\s+[^.]{1,40}\.\s+What'?s\s+next\??|What\s+(?:should|are)\s+we\s+build(?:ing)?\s+today\??|Welcome\s+back[,.!\s]+[^.!?]{0,40}.*|Where\s+should\s+we\s+pick\s+up\??|Ready\s+(?:to\s+build|when\s+you\s+are).*|good\s+(?:morning|afternoon|evening).*|how\s+can\s+i\s+help.*|ask\s+anything.*)$/i;

  const KNOWN_VIDEOS = [
    {
      id: 'rong_co_khi_3D',
      title: 'Rồng Cơ Khí 3D',
      desc: 'Rồng kim loại phá vỡ màn hình LED Times Square',
      video: '/ready/rong_co_khi_3D.mp4',
      poster: '/posters/rong_co_khi_3D.jpg',
      localFile: 'file:///F:/JCT_MEDIA/HyperReal/ready/rong_co_khi_3D.mp4',
      localPoster: 'file:///F:/JCT_MEDIA/HyperReal/posters/rong_co_khi_3D.jpg',
      badge: '3D NAKED-EYE',
      kind: 'video',
      color: '#00ff88'
    },
    {
      id: 'song_than_kinh_3D',
      title: 'Sóng Thần Vỡ Kính 3D',
      desc: 'Sóng đại dương bẻ cong bể kính Times Square',
      video: '/ready/song_than_kinh_3D.mp4',
      poster: '/posters/song_than_kinh_3D.jpg',
      localFile: 'file:///F:/JCT_MEDIA/HyperReal/ready/song_than_kinh_3D.mp4',
      localPoster: 'file:///F:/JCT_MEDIA/HyperReal/posters/song_than_kinh_3D.jpg',
      badge: 'WATER ILLUSION',
      kind: 'video',
      color: '#00e5ff'
    },
    {
      id: 'thac_nuoc_3D',
      title: 'Thác Nước Kỹ Thuật Số 3D',
      desc: 'Thác nước siêu thực đổ xuyên không gian',
      video: '/ready/thac_nuoc_3D.mp4',
      poster: '/posters/thac_nuoc_3D.jpg',
      localFile: 'file:///F:/JCT_MEDIA/HyperReal/ready/thac_nuoc_3D.mp4',
      localPoster: 'file:///F:/JCT_MEDIA/HyperReal/posters/thac_nuoc_3D.jpg',
      badge: 'DIGITAL NATURE',
      kind: 'video',
      color: '#bd00ff'
    },
    {
      id: 'anime_gemini_chan',
      title: 'Gemini-chan Live',
      desc: 'Nền động Anime tuyết rơi kính trong suốt',
      video: '/ready/anime_gemini_chan.mp4',
      poster: '/posters/anime_gemini_chan.webp',
      localFile: 'file:///F:/JCT_MEDIA/HyperReal/ready/anime_gemini_chan.mp4',
      localPoster: 'file:///F:/JCT_MEDIA/HyperReal/posters/anime_gemini_chan.webp',
      badge: 'ANIME GLASS',
      kind: 'video',
      color: '#a855f7'
    },
    {
      id: 'anime_furina_live',
      title: 'Furina Live',
      desc: 'Nền động Anime Furina ánh sáng xanh kính mờ',
      video: '/ready/anime_furina_live.mp4',
      poster: '/posters/anime_furina_live.webp',
      localFile: 'file:///F:/JCT_MEDIA/HyperReal/ready/anime_furina_live.mp4',
      localPoster: 'file:///F:/JCT_MEDIA/HyperReal/posters/anime_furina_live.webp',
      badge: 'ANIME GLASS',
      kind: 'video',
      color: '#38bdf8'
    },
    {
      id: 'wlop_cosmic',
      title: 'WLOP Cosmic 2K',
      desc: 'Ảnh tĩnh 2K kèm hoa văn góc & viền trang trí SVG',
      image: '/assets/wlop_cosmic_2k.webp',
      poster: '/assets/wlop_cosmic_2k.webp',
      localFile: 'file:///F:/JCT_MEDIA/HyperReal/assets/wlop_cosmic_2k.webp',
      localPoster: 'file:///F:/JCT_MEDIA/HyperReal/assets/wlop_cosmic_2k.webp',
      badge: '2K ORNAMENT',
      kind: 'image',
      color: '#fbbf24'
    }
  ];

  const DEFAULT_VOICES = [
    { name: 'Tawa 1', url: '/assets/tawa_voice1.mp3' },
    { name: 'Tawa 2', url: '/assets/tawa_voice2.mp3' },
    { name: 'Tawa 3', url: '/assets/tawa_voice3.mp3' },
    { name: 'Tawa 4', url: '/assets/tawa_voice4.mp3' }
  ];

  const DEFAULT_GREETING = 'Ready to build. What would you like to work on today?';

  const MODES = {
    work: { opacity: 0.24, label: 'Làm việc' },
    cinema: { opacity: 0.85, label: 'Trình diễn' }
  };

  const IMG_MOTIONS = ['breathe', 'pan_scan', 'contain', 'cover'];
  const IMG_MOTION_LABELS = {
    breathe: 'Thu phóng',
    pan_scan: 'Lướt ngang',
    contain: 'Toàn cảnh',
    cover: 'Phủ kín'
  };

  const JCT_AVATAR_SVG_URI = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="512" height="512" rx="256" fill="#0b0f19"/><polygon points="256,34 448,145 448,367 256,478 64,367 64,145" fill="none" stroke="url(#g)" stroke-width="26" stroke-linejoin="round"/><circle cx="256" cy="256" r="144" fill="none" stroke="url(#g)" stroke-width="10" opacity="0.45"/><path d="M132 194V298C132 332 106 346 84 334" fill="none" stroke="url(#g)" stroke-width="34" stroke-linecap="round"/><path d="M294 210C274 186 226 186 206 216C188 244 188 272 206 300C226 330 274 330 294 306" fill="none" stroke="url(#g)" stroke-width="34" stroke-linecap="round"/><path d="M332 198H428M380 198V326" fill="none" stroke="url(#g)" stroke-width="34" stroke-linecap="round"/></svg>').replace(/\(/g, '%28').replace(/\)/g, '%29');

  let prefs = Object.assign({
    video: 'anime_gemini_chan',
    mode: 'work',
    paused: false,
    imgMotion: 'breathe',
    scrim: 42,
    glass: true,
    sketch: true,
    voice: false,
    autoBoot: false,
    lightMode: false,
    inputStyle: 'glass',
    userAvatar: '',
    agentAvatar: JCT_AVATAR_SVG_URI,
    avatarRadius: 50,
    greetingEnabled: true,
    greetingText: DEFAULT_GREETING
  }, safeParse(localStorage.getItem(KEY) || localStorage.getItem('jct-hv-prefs-v2')));
  if (!prefs.agentAvatar || String(prefs.agentAvatar).includes('agy-icon') || String(prefs.agentAvatar).includes('url(#g)')) {
    prefs.agentAvatar = JCT_AVATAR_SVG_URI;
  }

  let catalog = KNOWN_VIDEOS.slice();
  let userMedia = { images: [], videos: [], audios: [] };
  let video, imgEl, scrimEl, sketchCanvas, layer, host, shadow, panel, trigger, statusText;
  let glassStyleEl, bootOverlay, bootTimer, bootHexTimer, revealRaf, activeAudio, domObserver, holeObserver, tickRaf;
  let saveConfigTimer, greetSaveTimer;
  let epochId = 0;
  let syncSeq = 0;
  let glassEpoch = 0;
  let uploadTargetRole = 'bg';
  let disposed = false;
  let userDirty = false;
  let fetchController = null;
  let needFreshGreeting = true;
  let lastPickedGreeting = '';
  const blurCache = {};
  const cleanups = [];
  const cardCleanups = [];
  const voiceCleanups = [];
  const layerCleanups = [];

  const taskVoiceState = {
    wasRunning: false,
    lastUrl: location.href,
    urlChangedAt: 0,
    userCancelledAt: 0,
    lastPlayedUrl: '',
    timer: null
  };

  function safeParse(s) { try { return JSON.parse(s) || {}; } catch (e) { return {}; } }
  function getScrim() { return Number.isFinite(Number(prefs.scrim)) ? Math.max(0, Math.min(85, Number(prefs.scrim))) : 42; }
  function getAvatarRadius() { return Number.isFinite(Number(prefs.avatarRadius)) ? Math.max(0, Math.min(50, Number(prefs.avatarRadius))) : 50; }
  function getImgMotion() { return IMG_MOTIONS.includes(prefs.imgMotion) ? prefs.imgMotion : 'breathe'; }
  function listen(t, ev, fn, o, bucket = cleanups) { t.addEventListener(ev, fn, o); bucket.push(() => t.removeEventListener(ev, fn, o)); }
  function make(tag, attrs, text) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function flushConfigSave(keepalive = false) {
    try {
      fetch(`${API}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-JCT-Token': TOKEN },
        body: JSON.stringify(prefs),
        keepalive
      }).then(r => {
        if (!r.ok && statusText && !disposed) statusText.textContent = `Cảnh báo: Không lưu được cấu hình (${r.status})`;
      }).catch(() => {
        if (statusText && !disposed) statusText.textContent = 'Cảnh báo: Không kết nối được Server 8799';
      });
    } catch (e) {}
  }

  function save() {
    userDirty = true;
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    clearTimeout(saveConfigTimer);
    saveConfigTimer = setTimeout(() => {
      saveConfigTimer = null;
      if (disposed) return;
      flushConfigSave(false);
    }, 200);
  }

  function findShell() {
    return document.querySelector('.agy-shell') || document.body;
  }

  function setOwner(owner) {
    try { localStorage.setItem(OWNER_KEY, owner); } catch (e) {}
  }
  function getOwner() {
    try { return localStorage.getItem(OWNER_KEY) || ''; } catch (e) { return ''; }
  }

  function loadGreetingFonts() {
    if (disposed) return;
    let fontStyle = document.getElementById('jct-hv-font-style');
    if (!fontStyle) {
      fontStyle = make('style', { id: 'jct-hv-font-style' });
      fontStyle.textContent = `
        @font-face {
          font-family: 'JCT-Mali';
          src: url('${API}/assets/mali-500-vi.woff2') format('woff2');
          font-weight: 500;
          font-style: normal;
          font-display: swap;
          unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB;
        }
        @font-face {
          font-family: 'JCT-Mali';
          src: url('${API}/assets/mali-500-latin-ext.woff2') format('woff2');
          font-weight: 500;
          font-style: normal;
          font-display: swap;
          unicode-range: U+0100-02BA, U+02BD-02C5, U+02D7-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
        }
        @font-face {
          font-family: 'JCT-Mali';
          src: url('${API}/assets/mali-500-latin.woff2') format('woff2');
          font-weight: 500;
          font-style: normal;
          font-display: swap;
          unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
        }
      `;
      document.head.append(fontStyle);
    }
    try {
      if (document.fonts && typeof document.fonts.load === 'function') {
        document.fonts.load('500 24px "JCT-Mali"', 'Ready to build').catch(() => {});
        document.fonts.load('500 24px "JCT-Mali"', 'ĂăĐđĨĩŨũƠơƯư').catch(() => {});
        document.fonts.load('500 24px "JCT-Mali"', 'ABCDEFabcdef').catch(() => {});
      }
    } catch (e) {}
  }

  function pickGreetingLine() {
    const raw = String(prefs.greetingText || DEFAULT_GREETING);
    const pool = raw.split(/\r?\n|\|/).map(s => s.trim()).filter(Boolean);
    if (!pool.length) return DEFAULT_GREETING.split('\n')[0];
    const choices = pool.length > 1 ? pool.filter(x => x !== lastPickedGreeting) : pool;
    const picked = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    lastPickedGreeting = picked;
    return picked;
  }

  function syncPrebakedGlass(posterUrl, overlayAlpha, isLight, myGlassEpoch) {
    const shell = findShell();
    if (!shell || !posterUrl || !prefs.glass || prefs.video === 'off') {
      if (shell) shell.style.removeProperty('--jct-prebaked-glass');
      return;
    }
    const fullUrl = resolveMediaUrl(posterUrl);
    if (!fullUrl) {
      shell.style.removeProperty('--jct-prebaked-glass');
      return;
    }
    const key = `${fullUrl}|${overlayAlpha.toFixed(2)}|${isLight ? 1 : 0}`;
    if (blurCache[key]) {
      shell.style.setProperty('--jct-prebaked-glass', `url("${blurCache[key]}")`);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => {
      const s = findShell();
      if (s && myGlassEpoch === glassEpoch) s.style.removeProperty('--jct-prebaked-glass');
    };
    img.onload = () => {
      if (disposed || myGlassEpoch !== glassEpoch) return;
      try {
        const w = 640;
        const h = Math.max(180, Math.round((img.naturalHeight || 900) * (w / (img.naturalWidth || 1600))));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.filter = 'blur(4px)';
        ctx.drawImage(img, -12, -12, w + 24, h + 24);
        ctx.filter = 'none';
        ctx.fillStyle = isLight ? `rgba(248, 250, 252, ${Math.max(0.45, overlayAlpha)})` : `rgba(8, 10, 18, ${Math.max(0.42, overlayAlpha)})`;
        ctx.fillRect(0, 0, w, h);
        const baked = canvas.toDataURL('image/webp', 0.84);
        canvas.width = 0; canvas.height = 0;
        const keys = Object.keys(blurCache);
        while (keys.length >= 4) delete blurCache[keys.shift()];
        blurCache[key] = baked;
        const curShell = findShell();
        if (curShell && !disposed && myGlassEpoch === glassEpoch) {
          curShell.style.setProperty('--jct-prebaked-glass', `url("${baked}")`);
        }
      } catch (e) {}
    };
    img.src = fullUrl;
  }

  let observedHoleEl = null;
  let observedShellEl = null;
  function syncBrowserHole() {
    if (disposed) return;
    const shell = findShell();
    if (!shell) return;
    const hasHole = document.body.getAttribute('data-has-browser-hole') === 'true';
    const holeEl = hasHole ? shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])') : null;
    if (holeObserver && (observedShellEl !== shell || observedHoleEl !== holeEl)) {
      try {
        holeObserver.disconnect();
        holeObserver.observe(shell);
        if (holeEl) holeObserver.observe(holeEl);
      } catch (e) {}
      observedShellEl = shell;
      observedHoleEl = holeEl || null;
    }
    if (holeEl) {
      const sRect = shell.getBoundingClientRect();
      const hRect = holeEl.getBoundingClientRect();
      if (hRect.width > 1 && hRect.height > 1 && sRect.width > 1) {
        const l = Math.max(0, Math.round(hRect.left - sRect.left));
        const t = Math.max(0, Math.round(hRect.top - sRect.top));
        const r = Math.max(l, Math.round(hRect.right - sRect.left));
        const b = Math.max(t, Math.round(hRect.bottom - sRect.top));
        const clip = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px ${t}px, ${r}px ${t}px, ${r}px ${b}px, ${l}px ${b}px, ${l}px ${t}px)`;
        shell.style.setProperty('--jct-hole-clip', clip);
        if (layer) layer.style.clipPath = clip;
        return;
      }
    }
    shell.style.removeProperty('--jct-hole-clip');
    if (layer) layer.style.clipPath = 'none';
  }

  function resolveMediaUrl(u) {
    if (typeof u !== 'string') return '';
    const s = u.trim();
    if (!s || /["'\\()\r\n<>]/.test(s)) return '';
    if (s.startsWith('data:image/svg+xml;utf8,')) return s;
    if (s.startsWith('/assets/') || s.startsWith('/user_media/') || s.startsWith('/posters/') || s.startsWith('/ready/')) {
      return API + s;
    }
    if (/^http:\/\/127\.0\.0\.1:8799\/(?:assets|user_media|posters|ready)\/[A-Za-z0-9._%+\-]+$/i.test(s)) {
      return s;
    }
    return '';
  }

  function safeCssUrl(u) {
    const resolved = resolveMediaUrl(u);
    if (!resolved || /["'\\()\r\n]/.test(resolved)) return '';
    return resolved;
  }

  function ensureGlassStyle() {
    if (disposed) return;
    if (!glassStyleEl || !glassStyleEl.isConnected) {
      glassStyleEl = document.getElementById('jct-hv-glass-style');
      if (!glassStyleEl) {
        glassStyleEl = make('style', { id: 'jct-hv-glass-style' });
        document.head.append(glassStyleEl);
      }
    }
    const active = prefs.video !== 'off';
    const useGlass = active && Boolean(prefs.glass);
    const isLight = Boolean(prefs.lightMode);
    const avR = getAvatarRadius();
    const uAv = safeCssUrl(prefs.userAvatar);
    if (String(prefs.agentAvatar || '').includes('agy-icon') || String(prefs.agentAvatar || '').includes('url(#g)')) {
      prefs.agentAvatar = JCT_AVATAR_SVG_URI;
    }
    const aAv = safeCssUrl(prefs.agentAvatar);
    const inputStyle = prefs.inputStyle || 'glass';

    const fontCss = `
      @keyframes jctImgBreathe {
        0% { transform: scale3d(0.90, 0.90, 1) translate3d(0, 0, 0); }
        50% { transform: scale3d(1, 1, 1) translate3d(0, 0, 0); }
        100% { transform: scale3d(0.94, 0.94, 1) translate3d(0, 0, 0); }
      }
      @keyframes jctImgPan {
        0% { transform: scale3d(1.16, 1.16, 1) translate3d(4%, 0, 0); }
        100% { transform: scale3d(1.16, 1.16, 1) translate3d(-4%, 0, 0); }
      }
      .agy-shell [data-jct-greeting] {
        font-size: 0 !important;
        line-height: 0 !important;
        color: transparent !important;
        text-shadow: none !important;
      }
      .agy-shell [data-jct-greeting]::after {
        content: attr(data-jct-greeting);
        font-family: 'JCT-Mali', 'Mali', 'Segoe Print', cursive !important;
        font-size: clamp(22px, 2.15vw, 29px) !important;
        line-height: 1.44 !important;
        font-weight: 500 !important;
        color: ${isLight ? '#0f172a' : '#f8fafc'} !important;
        text-shadow: ${isLight ? '0 1px 2px rgba(255,255,255,0.7)' : '0 2px 15px rgba(0, 0, 0, 0.88), 0 0 26px rgba(168, 85, 247, 0.52)'} !important;
        display: block !important;
        text-align: center !important;
        max-width: 820px;
        margin: 0 auto;
        white-space: normal !important;
        letter-spacing: 0.01em !important;
      }
    `;

    const avatarCss = `
      ${uAv ? `
      .agy-shell [data-testid="user-message"] {
        position: relative !important;
        padding-right: 44px !important;
      }
      .agy-shell [data-testid="user-message"]::after {
        content: "";
        position: absolute;
        right: 0;
        bottom: 6px;
        width: 32px;
        height: 32px;
        border-radius: ${avR}%;
        background-image: url("${uAv}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid #a855f7;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
        pointer-events: none;
      }` : ''}
      ${aAv ? `
      .agy-shell [data-testid="agent-response"] {
        position: relative !important;
        padding-left: 52px !important;
        min-height: 52px !important;
      }
      .agy-shell [data-testid="agent-response"]::before {
        content: "";
        position: absolute;
        top: 12px;
        left: 12px;
        width: 30px;
        height: 30px;
        border-radius: ${avR}%;
        background-image: url("${aAv}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid #38bdf8;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
        pointer-events: none;
      }` : ''}
    `;

    if (!useGlass) {
      glassStyleEl.textContent = fontCss + avatarCss;
      return;
    }

    const composerBg = inputStyle === 'double_gold'
      ? 'linear-gradient(145deg, rgba(44, 28, 20, 0.88) 0%, rgba(20, 13, 10, 0.92) 100%)'
      : isLight ? 'rgba(255, 255, 255, 0.82)' : 'rgba(14, 16, 26, 0.78)';
    const composerBorder = inputStyle === 'double_gold'
      ? 'rgba(251, 191, 36, 0.55)'
      : isLight ? 'rgba(59, 130, 246, 0.35)' : 'rgba(168, 85, 247, 0.42)';

    const ornamentCss = inputStyle === 'ornament' ? `
      .agy-shell .surface-composer {
        position: relative !important;
        margin-top: 22px !important;
        overflow: visible !important;
      }
      .agy-shell .surface-composer::before {
        content: "";
        position: absolute;
        top: -22px;
        right: 16px;
        width: 96px;
        height: 28px;
        background-image: url("${API}/assets/wlop_ornament.svg");
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 30;
        pointer-events: none;
      }
      .agy-shell .surface-composer::after {
        content: "";
        position: absolute;
        bottom: 3px;
        left: 4px;
        width: 16px;
        height: 16px;
        background-image: url("${API}/assets/wlop_corner.svg");
        background-size: contain;
        background-repeat: no-repeat;
        transform: rotate(180deg);
        z-index: 25;
        pointer-events: none;
        opacity: 0.78;
      }
    ` : '';

    glassStyleEl.textContent = fontCss + `
      .agy-shell {
        position: relative !important;
        background: transparent !important;
        ${isLight ? 'color: #0f172a !important;' : ''}
      }
      .agy-shell > :not(#jct-hv-layer):not([data-has-browser-hole="true"]):not([data-browser-hole]) {
        position: relative;
        z-index: 1;
      }
      .agy-sheet:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *),
      .agy-inset-shell:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *),
      [data-main-content-body="true"]:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *),
      [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *),
      .agy-shell .bg-background:not(.settings-modal-container):not(.settings-modal-container *):not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *) {
        background-color: ${isLight ? 'rgba(248, 250, 252, 0.35)' : 'rgba(10, 12, 20, 0.28)'} !important;
        background-image: none !important;
      }
      .agy-shell .bg-sidebar:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *) {
        background-color: ${isLight ? 'rgba(248, 250, 252, 0.38)' : 'rgba(10, 12, 20, 0.32)'} !important;
        background-image: var(--jct-prebaked-glass, none) !important;
        background-size: cover !important;
        background-position: center !important;
      }
      .agy-sheet:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *),
      [data-main-content-body="true"]:not([data-has-browser-hole="true"]):not([data-browser-hole]):not([data-browser-hole] *) {
        background-color: transparent !important;
      }
      .agy-shell .surface-composer,
      .agy-shell .surface-composer-card {
        background: ${composerBg} !important;
        border-color: ${composerBorder} !important;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.42), 0 0 18px ${composerBorder} !important;
        ${inputStyle === 'double_gold' ? 'outline: 1.5px solid rgba(251, 191, 36, 0.55) !important; outline-offset: 2px !important;' : ''}
      }
      .agy-shell [data-testid="agent-response"] {
        background-color: ${isLight ? 'rgba(255, 255, 255, 0.72)' : 'rgba(12, 14, 22, 0.64)'} !important;
        background-image: var(--jct-prebaked-glass, none) !important;
        background-size: cover !important;
        background-attachment: fixed !important;
        border-radius: 12px;
        padding: 10px 14px;
      }
      .agy-shell [data-testid="user-message"] {
        background: ${isLight ? 'rgba(236, 244, 255, 0.85)' : 'rgba(24, 20, 42, 0.76)'} !important;
        border: 1px solid ${composerBorder};
        border-radius: 12px;
        padding: 8px 12px;
      }
      .agy-shell .overflow-y-auto {
        will-change: scroll-position;
      }
    ` + ornamentCss + avatarCss;
  }

  function releaseLayerResources() {
    layerCleanups.forEach(f => { try { f(); } catch (e) {} });
    layerCleanups.length = 0;
    try {
      if (video) { video.pause(); video.removeAttribute('src'); video.load(); video.dataset.id = ''; }
      if (imgEl) { imgEl.onload = null; imgEl.removeAttribute('src'); imgEl.dataset.id = ''; }
    } catch (e) {}
    if (layer) { layer.remove(); layer = null; }
    video = null; imgEl = null; scrimEl = null; sketchCanvas = null;
  }

  function ensureLayer() {
    const shell = findShell();
    const useGlass = Boolean(prefs.glass);
    const targetParent = useGlass ? shell : document.body;

    if (layer && layer.isConnected && layer.parentElement !== targetParent) {
      releaseLayerResources();
    }
    if (layer && layer.isConnected) return;
    if (!targetParent) return;

    layer = make('div', { id: 'jct-hv-layer' });
    Object.assign(layer.style, {
      position: useGlass ? 'absolute' : 'fixed',
      inset: '0',
      zIndex: useGlass ? '0' : '2147481000',
      pointerEvents: 'none',
      mixBlendMode: useGlass ? 'normal' : 'screen',
      opacity: '0',
      transition: 'opacity .4s cubic-bezier(0.16, 1, 0.3, 1)',
      backgroundColor: '#06080e',
      backgroundImage: 'var(--jct-prebaked-glass, none)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      overflow: 'hidden',
      contain: 'layout style paint',
      transform: 'translateZ(0)'
    });

    video = make('video', { muted: '', loop: '', playsinline: '', preload: 'auto', crossorigin: 'anonymous' });
    video.muted = true;
    video.loop = true;
    Object.assign(video.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      objectFit: 'cover', pointerEvents: 'none', display: 'none',
      transform: 'translateZ(0)', willChange: 'opacity', contain: 'strict'
    });

    imgEl = make('img', { crossorigin: 'anonymous', alt: '' });
    Object.assign(imgEl.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      objectFit: 'cover', pointerEvents: 'none', display: 'none'
    });

    scrimEl = make('div', { id: 'jct-hv-scrim' });
    Object.assign(scrimEl.style, {
      position: 'absolute', inset: '0', pointerEvents: 'none',
      background: `rgba(6, 8, 14, ${getScrim() / 100})`, transition: 'background .2s ease'
    });

    sketchCanvas = make('canvas', { id: 'jct-hv-sketch' });
    Object.assign(sketchCanvas.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      pointerEvents: 'none', display: 'none'
    });

    const vEl = video;
    const myLayerEpoch = epochId;
    listen(vEl, 'error', () => {
      if (disposed || vEl !== video || myLayerEpoch !== epochId) return;
      const cur = getAllItems().find(c => c.id === prefs.video);
      if (cur && cur.localFile && vEl.src.indexOf(API) === 0 && !prefs.paused && !document.hidden) {
        if (statusText) statusText.textContent = `Chuyển luồng SSD F: (${cur.title})`;
        vEl.removeAttribute('crossorigin');
        vEl.src = cur.localFile;
        vEl.play().catch(() => {});
      }
    }, false, layerCleanups);

    layer.append(video, imgEl, scrimEl, sketchCanvas);
    if (useGlass && targetParent.firstChild) {
      targetParent.insertBefore(layer, targetParent.firstChild);
    } else {
      targetParent.append(layer);
    }
    syncBrowserHole();
  }

  function clearSketch() {
    if (revealRaf) { cancelAnimationFrame(revealRaf); revealRaf = 0; }
    if (sketchCanvas) {
      sketchCanvas.style.display = 'none';
      sketchCanvas.style.opacity = '1';
      sketchCanvas.width = 0;
      sketchCanvas.height = 0;
    }
  }

  function runSobelSketchReveal(sourceEl, myEpoch) {
    clearSketch();
    if (disposed || !prefs.sketch || !sketchCanvas || myEpoch !== epochId) return;
    try {
      const sw = 240, sh = 135;
      const off = document.createElement('canvas');
      off.width = sw; off.height = sh;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(sourceEl, 0, 0, sw, sh);
      const src = octx.getImageData(0, 0, sw, sh).data;
      const out = octx.createImageData(sw, sh);
      const dst = out.data;

      const gray = new Uint8Array(sw * sh);
      for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
        gray[i] = (src[p] * 77 + src[p + 1] * 150 + src[p + 2] * 29) >> 8;
      }
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          const i = y * sw + x;
          const gx = -gray[i - sw - 1] + gray[i - sw + 1] - 2 * gray[i - 1] + 2 * gray[i + 1] - gray[i + sw - 1] + gray[i + sw + 1];
          const gy = -gray[i - sw - 1] - 2 * gray[i - sw] - gray[i - sw + 1] + gray[i + sw - 1] + 2 * gray[i + sw] + gray[i + sw + 1];
          const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 1.15);
          const idx = i * 4;
          if (mag > 42) {
            dst[idx] = 220; dst[idx + 1] = 200; dst[idx + 2] = 255;
            dst[idx + 3] = Math.min(255, mag * 1.35);
          } else {
            dst[idx] = 6; dst[idx + 1] = 8; dst[idx + 2] = 14; dst[idx + 3] = 245;
          }
        }
      }
      octx.putImageData(out, 0, 0);

      sketchCanvas.width = sw;
      sketchCanvas.height = sh;
      sketchCanvas.getContext('2d').drawImage(off, 0, 0);
      sketchCanvas.style.display = 'block';
      sketchCanvas.style.opacity = '1';

      const t0 = performance.now();
      const duration = 850;
      const step = (now) => {
        if (disposed || myEpoch !== epochId) { clearSketch(); return; }
        const p = Math.min(1, (now - t0) / duration);
        sketchCanvas.style.opacity = String(1 - p * p);
        if (p < 1) revealRaf = requestAnimationFrame(step);
        else clearSketch();
      };
      revealRaf = requestAnimationFrame(step);
    } catch (e) {
      clearSketch();
    }
  }

  function stopTaskAudio() {
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.removeAttribute('src'); activeAudio.load(); } catch (e) {}
      activeAudio = null;
    }
  }

  function getVoiceItems() {
    const custom = (userMedia.audios || []).map(a => ({ name: a.name, url: a.url, fileName: a.fileName, deletable: true }));
    return custom.concat(DEFAULT_VOICES.map(v => ({ name: v.name, url: v.url, deletable: false })));
  }

  function playSpecificVoice(url) {
    if (disposed || !url) return;
    try {
      stopTaskAudio();
      taskVoiceState.lastPlayedUrl = url;
      const a = new Audio(resolveMediaUrl(url));
      a.volume = 0.78;
      activeAudio = a;
      const cleanupAudio = () => {
        if (activeAudio === a) activeAudio = null;
        try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {}
      };
      a.addEventListener('ended', cleanupAudio, { once: true });
      a.addEventListener('error', cleanupAudio, { once: true });
      a.play().catch(cleanupAudio);
    } catch (e) {}
  }

  function playTaskVoice(force = false) {
    if (disposed || (!force && !prefs.voice)) return;
    const pool = getVoiceItems();
    const choices = pool.length > 1 ? pool.filter(u => u.url !== taskVoiceState.lastPlayedUrl) : pool;
    const pick = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    if (pick) playSpecificVoice(pick.url);
  }

  function closeBootHud() {
    clearTimeout(bootTimer);
    clearInterval(bootHexTimer);
    bootTimer = null;
    bootHexTimer = null;
    if (bootOverlay) { bootOverlay.remove(); bootOverlay = null; }
  }

  function showBootHud() {
    if (disposed) return;
    closeBootHud();
    if (!document.body) return;
    bootOverlay = make('div', { id: 'jct-boot-hud' });
    Object.assign(bootOverlay.style, {
      position: 'fixed', inset: '0', zIndex: '2147483000',
      background: `radial-gradient(circle at center, rgba(10,14,26,0.78), rgba(3,5,10,0.96)), url('${API}/assets/starfield-boot-bg.jpg') center/cover no-repeat`,
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: '22px 28px', color: '#e6edf7', fontFamily: '"JetBrains Mono", Consolas, monospace',
      transition: 'opacity .35s ease'
    });

    const styleTag = make('style');
    styleTag.textContent = `
      @keyframes jctSpinCW { to { transform: rotate(360deg); } }
      @keyframes jctSpinCCW { to { transform: rotate(-360deg); } }
      @keyframes jctProg { from { width: 8%; } to { width: 100%; } }
    `;
    bootOverlay.append(styleTag);

    const topBar = make('div');
    Object.assign(topBar.style, { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' });
    const topLeft = make('div');
    const l1 = make('div', {}, 'ANTIGRAVITY');
    Object.assign(l1.style, { fontSize: '13px', fontWeight: '700', letterSpacing: '3px', color: '#fff' });
    const l2 = make('div', {}, 'SYNTHESIZE INTELLIGENCE · JCT V19.6');
    Object.assign(l2.style, { fontSize: '9px', letterSpacing: '2.5px', color: '#64748b', marginTop: '2px' });
    const l3 = make('div', {}, 'REV 3.2.0 · TITANIUM PROFILE');
    Object.assign(l3.style, { fontSize: '10px', color: '#60a5fa', marginTop: '6px' });
    topLeft.append(l1, l2, l3);

    const skipBtn = make('button', { type: 'button' }, 'SKIP [ESC]');
    Object.assign(skipBtn.style, {
      padding: '5px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.22)',
      background: 'rgba(10,12,20,0.75)', color: '#cbd5e1', fontSize: '11px', cursor: 'pointer'
    });
    skipBtn.addEventListener('click', closeBootHud, { once: true });
    topBar.append(topLeft, skipBtn);

    const centerWrap = make('div');
    Object.assign(centerWrap.style, { position: 'relative', width: '240px', height: '240px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    const outerRing = make('div');
    Object.assign(outerRing.style, {
      position: 'absolute', inset: '0', borderRadius: '50%',
      border: '2px solid transparent', borderTopColor: '#ffffff', borderBottomColor: '#ffffff',
      animation: 'jctSpinCW 2.4s linear infinite'
    });
    const innerRing = make('div');
    Object.assign(innerRing.style, {
      position: 'absolute', inset: '16px', borderRadius: '50%',
      border: '1px solid rgba(148,163,184,0.28)', borderLeftColor: '#00ff88', borderRightColor: '#a855f7',
      animation: 'jctSpinCCW 3.2s linear infinite'
    });
    const centerText = make('div');
    Object.assign(centerText.style, { textAlign: 'center', zIndex: '2' });
    const c1 = make('div', {}, 'HOÀN TẤT · ĐÃ XÁC THỰC');
    Object.assign(c1.style, { fontSize: '14px', fontWeight: '700', letterSpacing: '2px', color: '#fff' });
    const c2 = make('div', {}, 'READ COMPLETE · VERIFIED');
    Object.assign(c2.style, { fontSize: '9px', letterSpacing: '2px', color: '#94a3b8', marginTop: '6px' });
    centerText.append(c1, c2);
    centerWrap.append(outerRing, innerRing, centerText);

    const botBar = make('div');
    Object.assign(botBar.style, { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '10px', color: '#94a3b8', letterSpacing: '1.5px' });
    const botLeft = make('div', {}, '[ 01 / 06 ] VERIFY');
    const botMid = make('div');
    Object.assign(botMid.style, { flex: '1', maxWidth: '340px', margin: '0 24px', textAlign: 'center' });
    const bmLabel = make('div', {}, 'PERMISSION AUTHORIZED');
    bmLabel.style.marginBottom = '6px'; bmLabel.style.color = '#e2e8f0';
    const bmTrack = make('div');
    Object.assign(bmTrack.style, { height: '2px', background: 'rgba(255,255,255,0.12)', overflow: 'hidden' });
    const bmBar = make('div');
    Object.assign(bmBar.style, { height: '100%', background: '#ffffff', animation: 'jctProg 2.1s ease-out forwards' });
    bmTrack.append(bmBar);
    botMid.append(bmLabel, bmTrack);
    const botRight = make('div', {}, 'ID CONFIRMED : 0042');
    botBar.append(botLeft, botMid, botRight);

    bootOverlay.append(topBar, centerWrap, botBar);
    document.body.append(bootOverlay);

    let stepIdx = 1;
    bootHexTimer = setInterval(() => {
      if (!bootOverlay || disposed) { clearInterval(bootHexTimer); return; }
      stepIdx = Math.min(6, stepIdx + 1);
      const hex = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
      botLeft.textContent = `[ 0${stepIdx} / 06 ] VERIFY · 0x${hex}`;
    }, 320);

    if (prefs.voice) playTaskVoice(false);
    bootTimer = setTimeout(() => {
      if (bootOverlay) bootOverlay.style.opacity = '0';
      bootTimer = setTimeout(closeBootHud, 360);
    }, 2350);
  }

  function getAllItems() {
    const uVids = (userMedia.videos || []).map(v => ({
      id: 'u_vid_' + v.fileName,
      fileName: v.fileName,
      title: v.name,
      desc: 'Video riêng (SSD F:)',
      video: v.url,
      poster: '',
      localFile: `file:///F:/JCT_MEDIA/HyperReal/user_media/${encodeURIComponent(v.fileName)}`,
      badge: 'USER VIDEO',
      kind: 'video',
      deletable: true,
      color: '#f472b6'
    }));
    const uImgs = (userMedia.images || []).map(im => ({
      id: 'u_img_' + im.fileName,
      fileName: im.fileName,
      title: im.name,
      desc: 'Ảnh tĩnh riêng (SSD F:)',
      image: im.url,
      poster: im.url,
      badge: 'USER IMAGE',
      kind: 'image',
      deletable: true,
      color: '#fbbf24'
    }));
    return catalog.concat(uVids, uImgs);
  }

  function applyImageMotionStyle() {
    if (!imgEl) return;
    const motion = getImgMotion();
    const isPaused = Boolean(prefs.paused || document.hidden);
    imgEl.style.transformOrigin = 'center center';
    imgEl.style.willChange = (motion === 'breathe' || motion === 'pan_scan') ? 'transform' : 'auto';
    if (motion === 'breathe') {
      imgEl.style.objectFit = 'contain';
      imgEl.style.objectPosition = 'center center';
      imgEl.style.animation = 'jctImgBreathe 20s ease-in-out infinite alternate';
      imgEl.style.animationPlayState = isPaused ? 'paused' : 'running';
    } else if (motion === 'pan_scan') {
      imgEl.style.objectFit = 'contain';
      imgEl.style.objectPosition = 'center center';
      imgEl.style.animation = 'jctImgPan 22s ease-in-out infinite alternate';
      imgEl.style.animationPlayState = isPaused ? 'paused' : 'running';
    } else if (motion === 'contain') {
      imgEl.style.objectFit = 'contain';
      imgEl.style.objectPosition = 'center center';
      imgEl.style.animation = 'none';
      imgEl.style.transform = 'none';
    } else {
      imgEl.style.objectFit = 'cover';
      imgEl.style.objectPosition = 'center center';
      imgEl.style.animation = 'none';
      imgEl.style.transform = 'none';
    }
  }

  function refreshStatusText(item) {
    if (!statusText) return;
    if (prefs.video === 'off') {
      statusText.textContent = 'Trạng thái: Đã tắt cảnh nền';
      return;
    }
    const target = item || getAllItems().find(c => c.id === prefs.video);
    if (!target) return;
    if (target.kind === 'image') {
      const mLabel = IMG_MOTION_LABELS[getImgMotion()] || 'Thu phóng';
      statusText.textContent = prefs.paused
        ? `Tạm dừng ảnh: ${target.title} (${mLabel})`
        : `Ảnh nền: ${target.title} (${mLabel} · Tối ${getScrim()}%)`;
    } else if (prefs.paused || document.hidden) {
      statusText.textContent = `Tạm dừng: ${target.title}`;
    } else if (prefs.glass) {
      statusText.textContent = `Đang phát: ${target.title} (Kính mờ · Tối ${getScrim()}%)`;
    } else {
      const targetOpacity = MODES[prefs.mode] ? MODES[prefs.mode].opacity : 0.24;
      statusText.textContent = `Đang phát: ${target.title} (${MODES[prefs.mode].label} ${Math.round(targetOpacity * 100)}%)`;
    }
  }

  function applyVideo(options = {}) {
    if (disposed) return;
    const myEpoch = ++epochId;
    const myGlassEpoch = ++glassEpoch;
    clearSketch();
    ensureGlassStyle();

    if (prefs.video === 'off') {
      if (layer) layer.style.opacity = '0';
      try {
        if (video) { video.pause(); video.removeAttribute('src'); video.load(); video.dataset.id = ''; video.style.display = 'none'; }
        if (imgEl) { imgEl.onload = null; imgEl.style.animation = 'none'; imgEl.style.willChange = 'auto'; imgEl.style.transform = 'none'; imgEl.removeAttribute('src'); imgEl.dataset.id = ''; imgEl.style.display = 'none'; }
      } catch (e) {}
      syncPrebakedGlass('', 0, false, myGlassEpoch);
      refreshStatusText();
      updateUI();
      return;
    }

    const all = getAllItems();
    const item = all.find(c => c.id === prefs.video) || (options.waitUserMedia ? null : all[0]);
    if (!item) { updateUI(); return; }

    if (!options.silentOwner) {
      setOwner('video');
      try { window.dispatchEvent(new CustomEvent('jct:bg-mode', { detail: { owner: 'video' } })); } catch (e) {}
    }

    ensureLayer();
    const useGlass = Boolean(prefs.glass);
    layer.style.mixBlendMode = useGlass ? 'normal' : 'screen';
    if (scrimEl) {
      scrimEl.style.background = useGlass ? `rgba(6, 8, 14, ${getScrim() / 100})` : 'transparent';
    }
    syncPrebakedGlass(item.poster || item.image || '', getScrim() / 100, Boolean(prefs.lightMode), myGlassEpoch);

    if (item.kind === 'image') {
      if (video) { video.pause(); video.removeAttribute('src'); video.load(); video.dataset.id = ''; video.style.display = 'none'; }
      imgEl.style.display = 'block';
      applyImageMotionStyle();
      const targetUrl = API + item.image;
      if (imgEl.dataset.id !== item.id) {
        imgEl.dataset.id = item.id;
        imgEl.crossOrigin = 'anonymous';
        imgEl.onload = () => {
          if (disposed || myEpoch !== epochId) return;
          runSobelSketchReveal(imgEl, myEpoch);
        };
        imgEl.src = targetUrl;
      }
      layer.style.opacity = useGlass ? '1' : String(MODES[prefs.mode]?.opacity || 0.24);
      refreshStatusText(item);
      updateUI();
      return;
    }

    if (imgEl) { imgEl.onload = null; imgEl.style.animation = 'none'; imgEl.style.willChange = 'auto'; imgEl.style.transform = 'none'; imgEl.removeAttribute('src'); imgEl.dataset.id = ''; imgEl.style.display = 'none'; }
    video.style.display = 'block';
    const primarySrc = API + item.video;

    if (video.dataset.id !== item.id) {
      video.dataset.id = item.id;
      video.crossOrigin = 'anonymous';
      video.src = primarySrc;
      video.addEventListener('loadeddata', () => {
        if (disposed || myEpoch !== epochId) return;
        runSobelSketchReveal(video, myEpoch);
      }, { once: true });
    }

    const targetOpacity = useGlass ? 1 : (MODES[prefs.mode] ? MODES[prefs.mode].opacity : 0.24);
    layer.style.opacity = String(targetOpacity);

    if (prefs.paused || document.hidden) {
      try { video.pause(); } catch (e) {}
    } else {
      video.play().catch(() => {
        if (disposed || myEpoch !== epochId) return;
        if (item.localFile && video.src !== item.localFile) {
          video.removeAttribute('crossorigin');
          video.src = item.localFile;
          video.play().catch(() => {});
        }
      });
    }

    refreshStatusText(item);
    updateUI();
  }

  function syncEmptyGreeting() {
    if (disposed) return;
    const shell = findShell();
    if (!shell) return;
    const root = shell.querySelector('[data-main-content-body="true"]') || shell;
    const hasConversation = Boolean(root.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
    if (hasConversation) {
      needFreshGreeting = true;
      shell.querySelectorAll('[data-jct-greeting]').forEach(el => {
        el.removeAttribute('data-jct-greeting');
        delete el.dataset.jctGreetingOrig;
      });
      return;
    }
    if (!prefs.greetingEnabled || !prefs.greetingText) {
      shell.querySelectorAll('[data-jct-greeting]').forEach(el => {
        el.removeAttribute('data-jct-greeting');
        delete el.dataset.jctGreetingOrig;
      });
      return;
    }
    const nodes = root.querySelectorAll('h1, h2, h3, p, div, span');
    let matchedEl = null;
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.children.length > 0) continue;
      if (el.closest('.surface-composer, [data-testid="agent-response"], [data-testid="user-message"], .bg-sidebar, button, input, textarea, pre, code, .sr-only')) continue;
      const t = (el.textContent || '').trim();
      if (t.length > 3 && t.length <= 90 && GREETING_RX.test(t)) {
        matchedEl = el;
        if (!el.hasAttribute('data-jct-greeting') || needFreshGreeting || el.dataset.jctGreetingOrig !== t) {
          el.dataset.jctGreetingOrig = t;
          el.setAttribute('data-jct-greeting', pickGreetingLine());
          needFreshGreeting = false;
        }
        break;
      }
    }
    shell.querySelectorAll('[data-jct-greeting]').forEach(el => {
      if (el !== matchedEl) {
        el.removeAttribute('data-jct-greeting');
        delete el.dataset.jctGreetingOrig;
      }
    });
  }

  function syncTaskVoiceWatcher() {
    if (disposed) return;
    if (location.href !== taskVoiceState.lastUrl) {
      taskVoiceState.lastUrl = location.href;
      taskVoiceState.urlChangedAt = Date.now();
      taskVoiceState.wasRunning = false;
      clearTimeout(taskVoiceState.timer);
      taskVoiceState.timer = null;
      return;
    }
    if (!prefs.voice) return;
    const shell = findShell();
    if (!shell) return;
    const isRunning = Boolean(shell.querySelector('.surface-composer [data-testid="input-cancel-button"]'));
    if (isRunning) {
      clearTimeout(taskVoiceState.timer);
      taskVoiceState.timer = null;
      taskVoiceState.wasRunning = true;
      return;
    }
    if (!taskVoiceState.wasRunning || taskVoiceState.timer) return;
    taskVoiceState.timer = setTimeout(() => {
      taskVoiceState.timer = null;
      if (disposed || !prefs.voice) return;
      const curShell = findShell();
      if (!curShell || curShell.querySelector('.surface-composer [data-testid="input-cancel-button"]')) return;
      taskVoiceState.wasRunning = false;
      const now = Date.now();
      if (location.href !== taskVoiceState.lastUrl) return;
      if (now - taskVoiceState.urlChangedAt < 1200) return;
      if (now - taskVoiceState.userCancelledAt < 1800) return;
      if (!curShell.querySelector('[data-testid="agent-response"]')) return;
      playTaskVoice(false);
    }, 450);
  }

  function injectSidebarAndSettingsTriggers() {
    if (disposed) return;
    if (!document.getElementById('jct-hv-sidebar-btn')) {
      const customSpan = Array.from(document.querySelectorAll('.bg-sidebar span')).find(s => /^(Customizations|Tùy chỉnh)$/i.test(s.textContent?.trim() || ''));
      const row = customSpan?.closest('a, button, div[role="button"], .group\\/headerbtn') || customSpan?.parentElement;
      if (row && row.parentNode) {
        const btn = make('button', {
          id: 'jct-hv-sidebar-btn',
          type: 'button',
          class: 'w-full flex items-center gap-2.5 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer select-none'
        });
        btn.style.cssText = 'text-align: left;';
        const dot = make('span');
        Object.assign(dot.style, { width: '7px', height: '7px', borderRadius: '50%', background: '#00ff88', boxShadow: '0 0 6px #00ff88', flexShrink: '0' });
        const txt = make('span', {}, 'Visual Studio');
        Object.assign(txt.style, { flex: '1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
        btn.append(dot, txt);
        btn.addEventListener('click', (e) => { e.preventDefault(); toggle(true); });
        row.parentNode.insertBefore(btn, row.nextSibling);
      }
    }

    const modal = document.querySelector('.settings-modal-container');
    if (modal && !document.getElementById('jct-hv-settings-btn')) {
      const hdr = Array.from(modal.querySelectorAll('h2, h3')).find(h => /^(Appearance|Giao diện)$/i.test(h.textContent?.trim() || ''));
      let targetContainer = hdr?.parentElement;
      while (targetContainer && !targetContainer.className.includes('justify-between') && targetContainer !== modal) {
        targetContainer = targetContainer.parentElement;
      }
      if (targetContainer && targetContainer.parentNode) {
        const sBtn = make('button', {
          id: 'jct-hv-settings-btn',
          type: 'button',
          class: 'select-none rounded px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer text-white'
        }, 'Open JCT Visual Studio v3.2');
        sBtn.style.cssText = 'background: linear-gradient(135deg, #a855f7 0%, #3b82f6 100%); border: 1px solid rgba(255,255,255,0.2); margin: 8px 0; display: inline-flex; align-items: center;';
        sBtn.addEventListener('click', () => toggle(true));
        targetContainer.parentNode.insertBefore(sBtn, targetContainer.nextSibling);
      }
    }
  }

  function scheduleDomTick() {
    if (disposed || tickRaf) return;
    tickRaf = requestAnimationFrame(() => {
      tickRaf = 0;
      syncEmptyGreeting();
      syncTaskVoiceWatcher();
      syncBrowserHole();
      injectSidebarAndSettingsTriggers();
    });
  }

  async function fetchConfigOnce() {
    if (disposed) return;
    try {
      const r = await fetch(API + '/config', {
        cache: 'no-store',
        headers: { 'X-JCT-Token': TOKEN }
      });
      if (disposed || !r.ok) return;
      const cfgRes = await r.json();
      if (disposed || userDirty) return;
      if (cfgRes && cfgRes.ok && cfgRes.config && typeof cfgRes.config === 'object' && Object.keys(cfgRes.config).length > 0) {
        prefs = Object.assign(prefs, cfgRes.config);
        try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
        syncControlsFromPrefs();
        if (getOwner() === 'ascii' && prefs.video !== 'off') prefs.video = 'off';
        if (getOwner() !== 'ascii') applyVideo({ silentOwner: prefs.video === 'off' });
        else { ensureGlassStyle(); updateUI(); }
        syncEmptyGreeting();
      }
    } catch (e) {}
  }

  async function syncServerState() {
    if (disposed) return;
    const mySeq = ++syncSeq;
    if (fetchController) { try { fetchController.abort(); } catch (e) {} }
    fetchController = new AbortController();
    const signal = fetchController.signal;

    try {
      const resps = await Promise.all([
        fetch(API + '/catalog.json', { cache: 'no-store', signal }),
        fetch(API + '/user_media_list', { cache: 'no-store', signal })
      ]);
      const [liveItems, um] = await Promise.all([
        resps[0].ok ? resps[0].json() : null,
        resps[1].ok ? resps[1].json() : null
      ]);
      if (disposed || mySeq !== syncSeq) return;

      if (Array.isArray(liveItems)) {
        const serverVids = liveItems.map(live => {
          const known = KNOWN_VIDEOS.find(k => k.id === live.id);
          const rawPath = decodeURIComponent(live.video || '');
          return Object.assign({}, known || {
            id: live.id,
            title: live.id.replace(/_/g, ' '),
            desc: 'Video từ thư mục ready (SSD F:)',
            video: live.video,
            poster: live.poster,
            localFile: `file:///F:/JCT_MEDIA/HyperReal${rawPath}`,
            badge: '3D CLIP',
            kind: 'video',
            color: '#00ff88'
          }, live);
        });
        const staticPresets = KNOWN_VIDEOS.filter(k => k.kind === 'image');
        catalog = serverVids.concat(staticPresets);
      }
      if (um && um.ok) userMedia = um;

      if (getOwner() === 'ascii' && prefs.video !== 'off') {
        prefs.video = 'off';
      }

      renderChoices();
      renderVoiceChips();
      if (getOwner() !== 'ascii' && prefs.video !== 'off') {
        applyVideo({ silentOwner: true });
      } else {
        ensureGlassStyle();
        updateUI();
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (statusText && !disposed) statusText.textContent = 'Cảnh báo: Không đồng bộ được danh mục 8799';
    }
  }

  async function uploadUserFile(file) {
    if (!file || disposed) return;
    const mySync = syncSeq;
    const role = uploadTargetRole;
    uploadTargetRole = 'bg';
    if (statusText) statusText.textContent = `Đang tải lên: ${file.name}...`;
    try {
      const r = await fetch(`${API}/upload?name=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        headers: { 'X-JCT-Token': TOKEN, 'X-File-Name': encodeURIComponent(file.name) },
        body: file
      });
      const data = await r.json();
      if (disposed) return;
      if (data && data.ok) {
        await syncServerState(false);
        if (disposed || mySync !== syncSeq) return;
        const ext = file.name.split('.').pop().toLowerCase();
        if (role === 'userAvatar' && ['webp', 'png', 'jpg', 'jpeg', 'gif'].includes(ext)) {
          prefs.userAvatar = data.url;
          save(); ensureGlassStyle(); updateUI();
        } else if (role === 'agentAvatar' && ['webp', 'png', 'jpg', 'jpeg', 'gif'].includes(ext)) {
          prefs.agentAvatar = data.url;
          save(); ensureGlassStyle(); updateUI();
        } else if (['mp4', 'webm', 'mov', 'm4v'].includes(ext)) {
          prefs.video = 'u_vid_' + data.fileName;
          save();
          if (getOwner() !== 'ascii') applyVideo();
        } else if (['webp', 'png', 'jpg', 'jpeg', 'gif'].includes(ext)) {
          prefs.video = 'u_img_' + data.fileName;
          save();
          if (getOwner() !== 'ascii') applyVideo();
        } else {
          prefs.voice = true;
          save(); updateUI(); playSpecificVoice(data.url);
        }
        if (statusText) statusText.textContent = `Đã lưu vào ổ F:: ${file.name}`;
      } else {
        if (statusText) statusText.textContent = `Lỗi tải lên: ${(data && data.error) || r.status}`;
      }
    } catch (e) {
      if (statusText && !disposed) statusText.textContent = 'Không kết nối được Server 8799';
    }
  }

  async function deleteUserFile(fileName) {
    if (disposed) return;
    try {
      const r = await fetch(`${API}/delete_media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-JCT-Token': TOKEN },
        body: JSON.stringify({ fileName })
      });
      if (disposed) return;
      if (r.ok) {
        if (prefs.video === 'u_vid_' + fileName || prefs.video === 'u_img_' + fileName) {
          prefs.video = 'anime_gemini_chan';
          save();
          if (getOwner() === 'video') applyVideo();
        }
        await syncServerState(false);
      }
    } catch (e) {}
  }

  function openFolder() {
    fetch(`${API}/open-folder`, { method: 'POST', headers: { 'X-JCT-Token': TOKEN } }).catch(() => {});
  }

  function syncControlsFromPrefs() {
    if (!shadow) return;
    const sr = shadow.querySelector('.scrim-range');
    const sv = shadow.querySelector('.scrim-val');
    if (sr) sr.value = String(getScrim());
    if (sv) sv.textContent = `${getScrim()}%`;
    const ar = shadow.querySelector('.av-range');
    const av = shadow.querySelector('.av-val');
    if (ar) ar.value = String(getAvatarRadius());
    if (av) av.textContent = `${getAvatarRadius()}%`;
    const gi = shadow.querySelector('.greet-input');
    if (gi && document.activeElement !== gi) gi.value = prefs.greetingText || DEFAULT_GREETING;
  }

  function renderVoiceChips() {
    if (!shadow || disposed) return;
    voiceCleanups.forEach(f => { try { f(); } catch (e) {} });
    voiceCleanups.length = 0;
    const bar = shadow.querySelector('.voice-chips');
    if (!bar) return;
    bar.textContent = '';
    for (const v of getVoiceItems()) {
      const chip = make('span', { class: 'v-chip' });
      const playB = make('button', { type: 'button', class: 'v-play', title: `Nghe thử ${v.name}` }, `▶ ${v.name}`);
      listen(playB, 'click', () => playSpecificVoice(v.url), false, voiceCleanups);
      chip.append(playB);
      if (v.deletable && v.fileName) {
        const delB = make('button', { type: 'button', class: 'v-del', title: 'Xóa file voice' }, '×');
        listen(delB, 'click', () => deleteUserFile(v.fileName), false, voiceCleanups);
        chip.append(delB);
      }
      bar.append(chip);
    }
  }

  function build() {
    if (host && host.isConnected) return;
    if (!document.body) return;
    host = make('div', { id: 'jct-hv-controls' });
    document.body.append(host);
    shadow = host.attachShadow({ mode: 'open' });

    const css = make('style');
    css.textContent = `
      :host {
        all: initial;
        position: fixed; top: 0; left: 0; width: 0; height: 0;
        z-index: 2147482500;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #f0f2f8;
      }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      button { font: inherit; cursor: pointer; border: none; outline: none; background: transparent; }
      [hidden] { display: none !important; }

      .trigger {
        position: fixed; top: 6px; right: 252px; height: 26px; padding: 0 11px;
        border: 1px solid rgba(0, 255, 136, 0.4); border-radius: 6px;
        background: rgba(12, 13, 20, 0.92);
        color: #00ff88; font-size: 11px; font-weight: 600; letter-spacing: 0.3px;
        display: flex; align-items: center; gap: 7px;
        box-shadow: 0 2px 10px rgba(0, 255, 136, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1);
        -webkit-app-region: no-drag; transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .trigger:hover, .trigger[aria-expanded="true"] { background: rgba(0, 255, 136, 0.16); border-color: rgba(0, 255, 136, 0.75); }
      .trigger.off { border-color: rgba(255, 255, 255, 0.16); color: #9ba1b4; box-shadow: none; }
      .dot { width: 6px; height: 6px; border-radius: 50%; background: #00ff88; box-shadow: 0 0 8px #00ff88; }
      .trigger.off .dot { background: #5a5d70; box-shadow: none; }

      .panel {
        position: fixed; top: 40px; right: 16px; width: 720px;
        max-width: calc(100vw - 32px); max-height: calc(100vh - 60px); overflow-y: auto;
        background: rgba(12, 13, 20, 0.95); border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 14px; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(0, 255, 136, 0.08);
        padding: 14px; display: flex; flex-direction: column; gap: 11px;
      }
      .head {
        display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
        padding-bottom: 9px; border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .brand-box { display: flex; align-items: center; gap: 8px; }
      .brand-title { font-size: 13px; font-weight: 700; letter-spacing: 0.6px; color: #fff; }
      .brand-badge {
        font-size: 9px; font-weight: 700; padding: 2px 7px; border-radius: 99px;
        background: rgba(168, 85, 247, 0.18); color: #d8b4fe; border: 1px solid rgba(168, 85, 247, 0.4);
      }
      .controls { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
      .btn {
        padding: 4px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 600;
        color: #cbd5e1; background: #171824; border: 1px solid rgba(255, 255, 255, 0.1);
        transition: all .15s ease;
      }
      .btn:hover { background: #222436; color: #fff; border-color: rgba(0, 255, 136, 0.45); }
      .btn[aria-pressed="true"] { background: rgba(0, 255, 136, 0.16); color: #00ff88; border-color: rgba(0, 255, 136, 0.6); }
      .btn.danger[aria-pressed="true"] { background: rgba(239, 68, 68, 0.18); color: #f87171; border-color: rgba(239, 68, 68, 0.55); }

      .studio-bar {
        display: grid; grid-template-columns: 1fr 1.25fr; gap: 10px; padding: 10px;
        border-radius: 10px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.07);
      }
      .studio-field { display: flex; flex-direction: column; gap: 5px; font-size: 10.5px; color: #cbd5e1; }
      .studio-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
      input[type="range"] { width: 100%; accent-color: #00ff88; cursor: pointer; }
      .greet-input {
        width: 100%; min-height: 46px; resize: vertical; padding: 5px 8px; border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.12); background: #0d0e16; color: #f8fafc;
        font-family: inherit; font-size: 11px; outline: none;
      }
      .greet-input:focus { border-color: #a855f7; }

      .voice-chips { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
      .v-chip {
        display: inline-flex; align-items: center; border-radius: 99px; overflow: hidden;
        background: #171824; border: 1px solid rgba(255,255,255,0.1);
      }
      .v-play { padding: 2px 7px; font-size: 10px; color: #cbd5e1; }
      .v-play:hover { color: #00ff88; }
      .v-del { padding: 2px 6px 2px 2px; font-size: 11px; color: #f87171; font-weight: 700; }

      .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
      .card {
        position: relative; display: flex; flex-direction: column; border-radius: 10px; overflow: hidden;
        background: #131521; border: 1px solid rgba(255, 255, 255, 0.09); text-align: left; transition: all .18s ease;
      }
      .card:hover { border-color: rgba(168, 85, 247, 0.55); transform: translateY(-1px); }
      .card[aria-pressed="true"] { border-color: #00ff88; box-shadow: 0 0 0 1px #00ff88; }
      .thumb-wrap { position: relative; aspect-ratio: 16 / 9; background: #0a0b12; overflow: hidden; }
      .thumb-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .badge {
        position: absolute; top: 6px; left: 6px; font-size: 9px; font-weight: 700;
        padding: 2px 6px; border-radius: 4px; background: rgba(8, 10, 18, 0.82); border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .del-btn {
        position: absolute; top: 6px; right: 6px; width: 20px; height: 20px; border-radius: 50%;
        background: rgba(239, 68, 68, 0.85); color: #fff; font-size: 11px; font-weight: 700;
        display: flex; align-items: center; justify-content: center;
      }
      .card-info { padding: 8px 9px; }
      .card-name { font-size: 11.5px; font-weight: 600; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .card-desc { font-size: 10px; color: #8c92a6; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

      .footer {
        display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
        padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.08); font-size: 10.5px;
      }
      .footer-left { display: flex; align-items: center; gap: 6px; color: #00ff88; font-weight: 500; }
      .pulse-dot { width: 5px; height: 5px; border-radius: 50%; background: #00ff88; box-shadow: 0 0 6px #00ff88; }
      .footer-right { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    `;
    shadow.append(css);

    trigger = make('button', { class: 'trigger', type: 'button', title: 'Cảnh nền 3D & Anime Glass Studio (Ctrl+Alt+V)', 'aria-expanded': 'false' });
    trigger.append(make('span', { class: 'dot' }), make('span', {}, 'Cảnh nền 3D'));

    panel = make('section', { class: 'panel', hidden: '' });
    function syncHvTriggerPos() {
      if (!trigger || !panel) return;
      const openBtn = !document.querySelector('.monaco-workbench') && Array.from(document.querySelectorAll('button')).find(b => /^Open IDE$/i.test((b.textContent || '').trim()));
      if (openBtn) {
        const barTop = Math.max(4, Math.round(openBtn.getBoundingClientRect().top));
        const moreBtn = openBtn.previousElementSibling;
        const anchorLeft = moreBtn ? moreBtn.getBoundingClientRect().left : (openBtn.getBoundingClientRect().left - 34);
        const themesRight = Math.max(195, Math.round(window.innerWidth - anchorLeft + 10));
        trigger.style.bottom = 'auto';
        trigger.style.top = barTop + 'px';
        trigger.style.right = (themesRight + 92) + 'px';
        panel.style.bottom = 'auto';
        panel.style.top = (barTop + 34) + 'px';
      } else {
        trigger.style.bottom = 'auto';
        trigger.style.top = '6px';
        trigger.style.right = '252px';
        panel.style.bottom = 'auto';
        panel.style.top = '40px';
      }
    }
    syncHvTriggerPos();
    const hvResizeFn = () => syncHvTriggerPos();
    window.addEventListener('resize', hvResizeFn);
    const hvPosInterval = setInterval(syncHvTriggerPos, 1200);
    cleanups.push(() => { window.removeEventListener('resize', hvResizeFn); clearInterval(hvPosInterval); });

    const head = make('div', { class: 'head' });
    const brandBox = make('div', { class: 'brand-box' });
    brandBox.append(make('div', { class: 'brand-title' }, 'JCT VISUAL STUDIO'), make('span', { class: 'brand-badge' }, 'FULL v3.3'));

    const controls = make('div', { class: 'controls' });
    const glassBtn = make('button', { class: 'btn glass-btn', type: 'button' }, 'Kính mờ');
    const sketchBtn = make('button', { class: 'btn sketch-btn', type: 'button' }, 'Vẽ nét');
    const imgMotionBtn = make('button', { class: 'btn imotion-btn', type: 'button', title: 'Đổi chuyển động ảnh tĩnh (Thu phóng / Lướt ngang / Toàn cảnh / Phủ kín)' }, 'Ảnh: Thu phóng');
    const lightBtn = make('button', { class: 'btn light-btn', type: 'button' }, 'Chữ: Tối');
    const inputStyleBtn = make('button', { class: 'btn istyle-btn', type: 'button' }, 'Khung: Kính');
    const pauseBtn = make('button', { class: 'btn pause', type: 'button' }, 'Pause');
    const offBtn = make('button', { class: 'btn danger off', type: 'button' }, 'Tắt');
    const closeBtn = make('button', { class: 'btn close-btn', type: 'button', title: 'Đóng' }, '✕');
    controls.append(glassBtn, sketchBtn, imgMotionBtn, lightBtn, inputStyleBtn, pauseBtn, offBtn, closeBtn);
    head.append(brandBox, controls);

    const studioBar = make('div', { class: 'studio-bar' });
    const leftCol = make('div', { class: 'studio-field' });
    const scrimRow = make('div', { class: 'studio-row' });
    const scrimVal = make('span', { class: 'scrim-val' }, `${getScrim()}%`);
    scrimRow.append(make('span', {}, 'Độ tối lớp kính nền'), scrimVal);
    const scrimRange = make('input', { class: 'scrim-range', type: 'range', min: '0', max: '85', value: String(getScrim()) });

    const avRow = make('div', { class: 'studio-row' });
    const avVal = make('span', { class: 'av-val' }, `${getAvatarRadius()}%`);
    avRow.append(make('span', {}, 'Bo góc Avatar'), avVal);
    const avRange = make('input', { class: 'av-range', type: 'range', min: '0', max: '50', value: String(getAvatarRadius()) });

    const avBtnRow = make('div', { class: 'studio-row' });
    const uAvBtn = make('button', { class: 'btn uav-btn', type: 'button' }, 'User Avatar');
    const aAvBtn = make('button', { class: 'btn aav-btn', type: 'button' }, 'Avatar Đệ');
    const clrAvBtn = make('button', { class: 'btn', type: 'button' }, 'Xóa Av');
    avBtnRow.append(uAvBtn, aAvBtn, clrAvBtn);
    leftCol.append(scrimRow, scrimRange, avRow, avRange, avBtnRow);

    const rightCol = make('div', { class: 'studio-field' });
    const greetRow = make('div', { class: 'studio-row' });
    const greetToggle = make('button', { class: 'btn greet-toggle', type: 'button' }, prefs.greetingEnabled ? 'Chào: Bật' : 'Chào: Tắt');
    greetRow.append(make('span', {}, 'Câu chào viết tay (mỗi dòng = 1 câu ngẫu nhiên)'), greetToggle);
    const greetInput = make('textarea', { class: 'greet-input' });
    greetInput.value = prefs.greetingText || DEFAULT_GREETING;
    const voiceChips = make('div', { class: 'voice-chips' });
    rightCol.append(greetRow, greetInput, voiceChips);
    studioBar.append(leftCol, rightCol);

    const grid = make('div', { class: 'grid' });

    const foot = make('div', { class: 'footer' });
    const fLeft = make('div', { class: 'footer-left' });
    statusText = make('span', { class: 'status' }, 'Sẵn sàng...');
    fLeft.append(make('span', { class: 'pulse-dot' }), statusText);

    const fRight = make('div', { class: 'footer-right' });
    const fileInput = make('input', { type: 'file', accept: '.mp4,.webm,.mov,.webp,.png,.jpg,.jpeg,.gif,.mp3,.wav,.ogg,.m4a', hidden: '' });
    const uploadBtn = make('button', { class: 'btn upload-btn', type: 'button' }, '+ Tải Media');
    const autoBootBtn = make('button', { class: 'btn autoboot-btn', type: 'button' }, 'Auto Boot');
    const bootBtn = make('button', { class: 'btn boot-btn', type: 'button' }, 'Boot HUD');
    const voiceBtn = make('button', { class: 'btn voice-btn', type: 'button' }, 'Voice: Tắt');
    const folderBtn = make('button', { class: 'btn', type: 'button' }, 'Thư mục F:');
    fRight.append(fileInput, uploadBtn, autoBootBtn, bootBtn, voiceBtn, folderBtn);
    foot.append(fLeft, fRight);

    panel.append(head, studioBar, grid, foot);
    shadow.append(trigger, panel);

    listen(trigger, 'click', (e) => { e.stopPropagation(); toggle(); });
    listen(glassBtn, 'click', () => { prefs.glass = !prefs.glass; save(); applyVideo(); });
    listen(sketchBtn, 'click', () => { prefs.sketch = !prefs.sketch; if (!prefs.sketch) clearSketch(); save(); updateUI(); });
    listen(imgMotionBtn, 'click', () => {
      const cur = getImgMotion();
      prefs.imgMotion = IMG_MOTIONS[(IMG_MOTIONS.indexOf(cur) + 1) % IMG_MOTIONS.length];
      save();
      const activeItem = getAllItems().find(c => c.id === prefs.video);
      if (activeItem && activeItem.kind === 'image') {
        applyImageMotionStyle();
        refreshStatusText(activeItem);
      }
      updateUI();
    });
    listen(lightBtn, 'click', () => { prefs.lightMode = !prefs.lightMode; save(); applyVideo(); });
    listen(inputStyleBtn, 'click', () => {
      const order = ['glass', 'ornament', 'double_gold'];
      prefs.inputStyle = order[(order.indexOf(prefs.inputStyle) + 1) % order.length];
      save(); ensureGlassStyle(); updateUI();
    });
    listen(pauseBtn, 'click', () => { prefs.paused = !prefs.paused; save(); applyVideo(); });
    listen(offBtn, 'click', () => { prefs.video = 'off'; setOwner('none'); save(); applyVideo({ silentOwner: true }); });
    listen(closeBtn, 'click', () => toggle(false));

    let scrimBakeTimer = null;
    listen(scrimRange, 'input', () => {
      prefs.scrim = Number(scrimRange.value);
      scrimVal.textContent = `${getScrim()}%`;
      if (scrimEl && prefs.glass) scrimEl.style.background = `rgba(6, 8, 14, ${getScrim() / 100})`;
      refreshStatusText();
      save();
      clearTimeout(scrimBakeTimer);
      scrimBakeTimer = setTimeout(() => {
        if (disposed || !prefs.glass || prefs.video === 'off') return;
        const item = getAllItems().find(c => c.id === prefs.video);
        if (item) syncPrebakedGlass(item.poster || item.image || '', getScrim() / 100, Boolean(prefs.lightMode), ++glassEpoch);
      }, 180);
    });
    listen(avRange, 'input', () => {
      prefs.avatarRadius = Number(avRange.value);
      avVal.textContent = `${getAvatarRadius()}%`;
      ensureGlassStyle();
      save();
    });
    listen(uAvBtn, 'click', () => { uploadTargetRole = 'userAvatar'; fileInput.click(); });
    listen(aAvBtn, 'click', () => { uploadTargetRole = 'agentAvatar'; fileInput.click(); });
    listen(clrAvBtn, 'click', () => { prefs.userAvatar = ''; prefs.agentAvatar = ''; save(); ensureGlassStyle(); updateUI(); });

    listen(greetToggle, 'click', () => {
      prefs.greetingEnabled = !prefs.greetingEnabled;
      needFreshGreeting = true;
      save(); updateUI(); syncEmptyGreeting();
    });
    listen(greetInput, 'input', () => {
      clearTimeout(greetSaveTimer);
      greetSaveTimer = setTimeout(() => {
        if (disposed) return;
        prefs.greetingText = greetInput.value.trim() || DEFAULT_GREETING;
        needFreshGreeting = true;
        save();
        syncEmptyGreeting();
      }, 250);
    });
    listen(uploadBtn, 'click', () => { uploadTargetRole = 'bg'; fileInput.click(); });
    listen(fileInput, 'change', () => {
      if (fileInput.files && fileInput.files[0]) {
        uploadUserFile(fileInput.files[0]);
        fileInput.value = '';
      }
    });
    listen(autoBootBtn, 'click', () => { prefs.autoBoot = !prefs.autoBoot; save(); updateUI(); });
    listen(bootBtn, 'click', () => { toggle(false); showBootHud(); });
    listen(voiceBtn, 'click', () => {
      prefs.voice = !prefs.voice;
      if (!prefs.voice) {
        stopTaskAudio();
        taskVoiceState.wasRunning = false;
        taskVoiceState.userCancelledAt = 0;
        clearTimeout(taskVoiceState.timer);
        taskVoiceState.timer = null;
      }
      save(); updateUI();
      if (prefs.voice) playTaskVoice(true);
    });
    listen(folderBtn, 'click', () => openFolder());

    listen(document, 'click', (e) => {
      if (!panel.hidden && host && !host.contains(e.target)) toggle(false);
      if (e.target && e.target.closest && e.target.closest('.surface-composer [data-testid="input-cancel-button"]')) {
        taskVoiceState.userCancelledAt = Date.now();
      }
    }, true);

    listen(document, 'keydown', (e) => {
      if (e.ctrlKey && e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault(); toggle();
      } else if (e.key === 'Escape') {
        if (bootOverlay) { e.preventDefault(); e.stopPropagation(); closeBootHud(); }
        else if (!panel.hidden) { toggle(false); }
      }
    }, true);

    listen(window, 'resize', syncBrowserHole);
    listen(document, 'visibilitychange', () => {
      if (getOwner() === 'video' && prefs.video !== 'off') applyVideo({ silentOwner: true });
    });
    listen(window, 'jct:bg-mode', (e) => {
      if (e && e.detail && e.detail.owner === 'ascii' && prefs.video !== 'off') {
        prefs.video = 'off'; save(); applyVideo({ silentOwner: true });
      }
    });
  }

  function renderChoices() {
    if (!shadow || disposed) return;
    cardCleanups.forEach(f => { try { f(); } catch (e) {} });
    cardCleanups.length = 0;

    const grid = shadow.querySelector('.grid');
    grid.textContent = '';

    for (const c of getAllItems()) {
      const card = make('button', { class: 'card', type: 'button', 'data-id': c.id });
      const wrap = make('div', { class: 'thumb-wrap' });
      const badge = make('div', { class: 'badge', style: `color: ${c.color || '#00ff88'}` }, c.badge || 'LIVE');
      const posterUrl = c.poster ? (API + c.poster) : '';
      const img = make('img', { src: posterUrl || `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="%230d0d16"/><text x="50%" y="50%" fill="%23a855f7" font-family="sans-serif" font-size="10" text-anchor="middle" dominant-baseline="middle">${encodeURIComponent(c.badge || 'MEDIA')}</text></svg>`, alt: c.title });
      img.onerror = () => { if (c.localPoster && img.src !== c.localPoster) img.src = c.localPoster; };
      wrap.append(img, badge);

      if (c.deletable && c.fileName) {
        const del = make('span', { class: 'del-btn', title: 'Xóa khỏi ổ F:' }, '×');
        listen(del, 'click', (ev) => { ev.stopPropagation(); deleteUserFile(c.fileName); }, false, cardCleanups);
        wrap.append(del);
      }

      const info = make('div', { class: 'card-info' });
      info.append(make('div', { class: 'card-name' }, c.title), make('div', { class: 'card-desc' }, c.desc));
      card.append(wrap, info);

      listen(card, 'click', () => {
        prefs.video = c.id;
        prefs.paused = false;
        save();
        applyVideo();
      }, false, cardCleanups);
      grid.append(card);
    }
    updateUI();
  }

  function updateUI() {
    if (!shadow) return;
    const isOff = (prefs.video === 'off');
    trigger.classList.toggle('off', isOff);
    shadow.querySelectorAll('.card').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === prefs.video)));
    shadow.querySelector('.glass-btn')?.setAttribute('aria-pressed', String(Boolean(prefs.glass)));
    shadow.querySelector('.sketch-btn')?.setAttribute('aria-pressed', String(Boolean(prefs.sketch)));
    const imBtn = shadow.querySelector('.imotion-btn');
    if (imBtn) {
      const m = getImgMotion();
      imBtn.textContent = `Ảnh: ${IMG_MOTION_LABELS[m]}`;
      imBtn.setAttribute('aria-label', `Chế độ ảnh tĩnh: ${IMG_MOTION_LABELS[m]}`);
    }
    const lBtn = shadow.querySelector('.light-btn');
    if (lBtn) { lBtn.textContent = prefs.lightMode ? 'Chữ: Sáng' : 'Chữ: Tối'; lBtn.setAttribute('aria-pressed', String(Boolean(prefs.lightMode))); }
    const iBtn = shadow.querySelector('.istyle-btn');
    const styleNames = { glass: 'Khung: Kính', ornament: 'Khung: SVG', double_gold: 'Khung: Vàng' };
    if (iBtn) iBtn.textContent = styleNames[prefs.inputStyle] || 'Khung: Kính';
    shadow.querySelector('.pause').textContent = prefs.paused ? 'Play' : 'Pause';
    shadow.querySelector('.off').setAttribute('aria-pressed', String(isOff));
    const vBtn = shadow.querySelector('.voice-btn');
    if (vBtn) { vBtn.textContent = prefs.voice ? 'Voice: Bật' : 'Voice: Tắt'; vBtn.setAttribute('aria-pressed', String(Boolean(prefs.voice))); }
    const abBtn = shadow.querySelector('.autoboot-btn');
    if (abBtn) abBtn.setAttribute('aria-pressed', String(Boolean(prefs.autoBoot)));
    const gBtn = shadow.querySelector('.greet-toggle');
    if (gBtn) { gBtn.textContent = prefs.greetingEnabled ? 'Chào: Bật' : 'Chào: Tắt'; gBtn.setAttribute('aria-pressed', String(Boolean(prefs.greetingEnabled))); }
    shadow.querySelector('.uav-btn')?.setAttribute('aria-pressed', String(Boolean(prefs.userAvatar)));
    shadow.querySelector('.aav-btn')?.setAttribute('aria-pressed', String(Boolean(prefs.agentAvatar)));
  }

  function toggle(force) {
    const next = (typeof force === 'boolean') ? force : panel.hidden;
    panel.hidden = !next;
    trigger.setAttribute('aria-expanded', String(next));
    if (next) syncServerState(false);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    document.removeEventListener('DOMContentLoaded', start);
    if (saveConfigTimer) {
      clearTimeout(saveConfigTimer);
      saveConfigTimer = null;
      flushConfigSave(true);
    }
    ++epochId; ++syncSeq; ++glassEpoch;
    clearTimeout(greetSaveTimer); clearTimeout(taskVoiceState.timer);
    if (fetchController) { try { fetchController.abort(); } catch (e) {} fetchController = null; }
    clearSketch(); closeBootHud(); stopTaskAudio();
    if (tickRaf) { cancelAnimationFrame(tickRaf); tickRaf = 0; }
    if (domObserver) { domObserver.disconnect(); domObserver = null; }
    if (holeObserver) { holeObserver.disconnect(); holeObserver = null; }
    observedHoleEl = null;
    observedShellEl = null;
    cardCleanups.forEach(f => { try { f(); } catch (e) {} }); cardCleanups.length = 0;
    voiceCleanups.forEach(f => { try { f(); } catch (e) {} }); voiceCleanups.length = 0;
    cleanups.forEach(f => { try { f(); } catch (e) {} }); cleanups.length = 0;
    releaseLayerResources();
    if (host) host.remove();
    if (glassStyleEl) glassStyleEl.remove();
    document.getElementById('jct-hv-font-style')?.remove();
    document.querySelectorAll('.agy-shell').forEach(sh => {
      sh.style.removeProperty('--jct-prebaked-glass');
      sh.style.removeProperty('--jct-hole-clip');
    });
    if (document.body && document.body.style) {
      document.body.style.removeProperty('--jct-prebaked-glass');
      document.body.style.removeProperty('--jct-hole-clip');
    }
    document.getElementById('jct-hv-sidebar-btn')?.remove();
    document.getElementById('jct-hv-settings-btn')?.remove();
    document.querySelectorAll('[data-jct-greeting]').forEach(el => {
      el.removeAttribute('data-jct-greeting');
      delete el.dataset.jctGreetingOrig;
    });
    host = null; shadow = null; panel = null; trigger = null; statusText = null; glassStyleEl = null;
    if (window.__jctHvDispose === dispose) window.__jctHvDispose = null;
    window.__jctHvInstalled = false;
  }

  function start() {
    if (disposed) return;
    if (!document.body) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
      else setTimeout(start, 50);
      return;
    }
    if (window.__jctHvInstalled && typeof window.__jctHvDispose === 'function') {
      try { window.__jctHvDispose(); } catch (e) {}
    }
    window.__jctHvInstalled = true;
    window.__jctHvDispose = dispose;

    if (getOwner() === 'ascii' && prefs.video !== 'off') {
      prefs.video = 'off';
    }

    loadGreetingFonts();
    build();
    ensureGlassStyle();
    renderChoices();
    renderVoiceChips();
    fetchConfigOnce().then(() => {
      if (!disposed && prefs.autoBoot && !window.__jctBootPlayed) {
        window.__jctBootPlayed = true;
        showBootHud();
      }
    });
    syncServerState();
    syncEmptyGreeting();
    injectSidebarAndSettingsTriggers();

    domObserver = new MutationObserver(scheduleDomTick);
    domObserver.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
    domObserver.observe(document.body, { attributes: true, attributeFilter: ['data-has-browser-hole'] });
    if (typeof ResizeObserver !== 'undefined') {
      holeObserver = new ResizeObserver(syncBrowserHole);
      holeObserver.observe(findShell());
    }

    // Smart Auto-Pause: yield GPU during typing, scrolling, or window blur
    let idleResumeTimer = null;
    let smartPaused = false;
    const syncSmartVideoPlay = (shouldPause) => {
      if (disposed || !video || prefs.video === 'off' || prefs.paused) return;
      if (shouldPause) {
        if (!smartPaused && !video.paused) {
          smartPaused = true;
          try { video.pause(); } catch (e) {}
        }
      } else if (smartPaused && !document.hidden && document.hasFocus()) {
        smartPaused = false;
        video.play().catch(() => {});
      }
    };
    const onActiveInput = () => {
      if (disposed || !video || prefs.video === 'off' || prefs.paused) return;
      syncSmartVideoPlay(true);
      clearTimeout(idleResumeTimer);
      idleResumeTimer = setTimeout(() => syncSmartVideoPlay(false), 1200);
    };
    const onFocusOrVis = () => {
      if (document.hidden || !document.hasFocus()) {
        clearTimeout(idleResumeTimer);
        syncSmartVideoPlay(true);
      } else {
        syncSmartVideoPlay(false);
      }
    };
    window.addEventListener('keydown', onActiveInput, { passive: true, capture: true });
    window.addEventListener('wheel', onActiveInput, { passive: true, capture: true });
    window.addEventListener('blur', onFocusOrVis, { passive: true });
    window.addEventListener('focus', onFocusOrVis, { passive: true });
    document.addEventListener('visibilitychange', onFocusOrVis, { passive: true });
    cleanups.push(() => {
      clearTimeout(idleResumeTimer);
      window.removeEventListener('keydown', onActiveInput, { capture: true });
      window.removeEventListener('wheel', onActiveInput, { capture: true });
      window.removeEventListener('blur', onFocusOrVis);
      window.removeEventListener('focus', onFocusOrVis);
      document.removeEventListener('visibilitychange', onFocusOrVis);
    });
  }

  if (document.readyState === 'loading' || !document.body) {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }

  if (typeof plugin !== 'undefined' && plugin.onDispose) {
    plugin.onDispose(dispose);
  }
})();
