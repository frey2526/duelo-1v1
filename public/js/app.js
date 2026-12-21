/* ==========================================================================
   Duelo 1v1 — frontend sin dependencias (vanilla JS)
   ========================================================================== */

const GITHUB_URL = "https://github.com/frey2526/duelo-1v1";
const POLL_MS = 10000;
const NEXT_DUEL_DELAY_MS = 3200;

const SITE_AVATAR = "/img/perfil.jpg";

const SEARCH_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
  <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
</svg>`;

const SECTION_EMOJIS = ["📚", "🎬", "🎵", "🎮", "🍕", "🌍", "⚽", "🎨", "🔬", "💡", "📱", "🧩"];
const ITEM_EMOJIS = ["📚", "🎬", "🎵", "🎮", "🍕", "🌍", "⚽", "🎨", "⭐", "💡"];

const THEME_STORAGE_KEY = "duelo-theme-v2";
const THEMES = [
  { id: "tokyo-night", label: "Tokyo Night", bg: "#1a1b26", sw1: "#1a1b26", sw2: "#bb9af7" },
  { id: "papel", label: "Papel", bg: "#f4f2ec", sw1: "#f4f2ec", sw2: "#1f5d48" },
  { id: "catppuccin", label: "Catppuccin", bg: "#1e1e2e", sw1: "#1e1e2e", sw2: "#cba6f7" },
  { id: "gruvbox", label: "Gruvbox", bg: "#282828", sw1: "#282828", sw2: "#d3869b" },
  { id: "everforest", label: "Everforest", bg: "#2d353b", sw1: "#2d353b", sw2: "#d699b6" },
  { id: "rose-pine", label: "Rosé Pine", bg: "#faf4ed", sw1: "#faf4ed", sw2: "#907aa9" },
];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  user: null,
  route: { name: "home" },
  sections: [],
  totals: null,
  sectionQuery: "",
  sectionData: { section: null, items: [] },
  duel: null,
  duelLoading: false,
  duelError: null,
  result: null,
  voting: false,
  reacting: false,
  reactions: [],
  rankMoves: {},
  rankingQuery: "",
  pollTimer: null,
  advanceTimer: null,
  sectionLoadToken: 0,
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const modalRoot = $("#modal-root");

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

const esc = (value = "") =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[ch]);

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  const first = (parts[0] || "?").slice(0, 1);
  const second = parts[1] ? parts[1].slice(0, 1) : "";
  return (first + second).toUpperCase();
}

function hashHue(text) {
  let h = 0;
  for (const ch of String(text || "")) h = (h * 31 + ch.codePointAt(0)) % 360;
  return h;
}

function fmtNum(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toLocaleString("es");
}

function clampPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 50;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function parseDbDate(value) {
  if (!value) return null;
  let text = String(value);
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(text)) {
    text = text.replace(" ", "T") + "Z";
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

function timeAgo(value) {
  const date = parseDbDate(value);
  if (!date) return "";
  const secs = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (secs < 60) return "hace un momento";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `hace ${days} d`;
  return date.toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
}

function avatarHtml(item, sizeClass = "") {
  const emoji = item.emoji ? esc(item.emoji) : "";
  const fallback = emoji || esc(initials(item.name));
  const img = item.image_url
    ? `<img src="${esc(item.image_url)}" alt="" loading="lazy" onerror="this.remove()">`
    : "";
  return (
    `<span class="avatar ${sizeClass}" style="--hue:${hashHue(item.name)}" aria-hidden="true">` +
    img +
    `<span class="avatar-fallback">${fallback}</span></span>`
  );
}

function sectionGlyph(section, extraClass = "") {
  const emoji = (section.emoji || "").trim();
  const cls = `section-emoji ${extraClass}`.trim();
  if (emoji) return `<span class="${cls}" aria-hidden="true">${esc(emoji)}</span>`;
  const letter = (section.name || "?").trim().slice(0, 1).toUpperCase();
  return `<span class="${cls} monogram" aria-hidden="true">${esc(letter)}</span>`;
}

function miniGlyph(section) {
  const emoji = (section.emoji || "").trim();
  if (emoji) return `<span class="mini-emoji" aria-hidden="true">${esc(emoji)}</span>`;
  const letter = (section.name || "?").trim().slice(0, 1).toUpperCase();
  return `<span class="mini-emoji monogram" aria-hidden="true">${esc(letter)}</span>`;
}

function historyGlyph(vote) {
  const emoji = (vote.section_emoji || "").trim();
  if (emoji) return `<span class="history-emoji" aria-hidden="true">${esc(emoji)}</span>`;
  const letter = (vote.section_name || "?").trim().slice(0, 1).toUpperCase();
  return `<span class="history-emoji monogram" aria-hidden="true">${esc(letter)}</span>`;
}

async function api(path, { method = "GET", body } = {}) {
  const options = { method, credentials: "same-origin", headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error("No se pudo conectar con el servidor. Revisa tu conexión.");
  }
  if (response.status === 204) return null;
  let data = null;
  try {
    data = await response.json();
  } catch {
    /* respuesta sin JSON */
  }
  if (!response.ok) {
    let message = "Algo salió mal. Inténtalo de nuevo.";
    if (data && typeof data.detail === "string") message = data.detail;
    else if (data && Array.isArray(data.detail)) {
      message = data.detail.map((entry) => entry.msg || "").filter(Boolean).join(", ") || message;
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

function toast(message, type = "info") {
  const root = $("#toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  const icon = type === "success" ? "✓" : type === "error" ? "!" : "i";
  el.innerHTML = `<span class="toast-icon">${icon}</span><span>${esc(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 240);
  }, 4000);
}

function setFormError(el, message) {
  if (!el) return;
  if (!message) {
    el.textContent = "";
    el.classList.add("hidden");
  } else {
    el.textContent = message;
    el.classList.remove("hidden");
  }
}

function setBtnLoading(button, loading, label) {
  if (!button) return;
  if (loading) {
    button.dataset.label = button.textContent;
    button.textContent = label || "Un momento…";
    button.disabled = true;
  } else {
    button.textContent = button.dataset.label || button.textContent;
    button.disabled = false;
  }
}

// ---------------------------------------------------------------------------
// Temas de color y partícula del cursor
// ---------------------------------------------------------------------------

function currentTheme() {
  const id = document.documentElement.dataset.theme;
  return THEMES.find((theme) => theme.id === id) || THEMES[0];
}

function syncThemeMeta(theme) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme.bg);
}

function updateThemeUi() {
  if (!document.body) return;
  const theme = currentTheme();
  const swatch = $(".theme-btn .theme-swatch");
  if (swatch) {
    swatch.style.setProperty("--sw1", theme.sw1);
    swatch.style.setProperty("--sw2", theme.sw2);
  }
  const label = $(".theme-btn .theme-label");
  if (label) label.textContent = theme.label;
  const button = $(".theme-btn");
  if (button) button.setAttribute("aria-label", `Cambiar tema de color (actual: ${theme.label})`);
  for (const option of $$(".theme-option")) {
    const active = option.dataset.theme === theme.id;
    option.classList.toggle("is-active", active);
    option.setAttribute("aria-selected", active ? "true" : "false");
  }
}

function applyTheme(id, { animate = true } = {}) {
  const theme = THEMES.find((entry) => entry.id === id) || THEMES[0];
  const commit = () => {
    document.documentElement.dataset.theme = theme.id;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      /* almacenamiento no disponible */
    }
    syncThemeMeta(theme);
    updateThemeUi();
  };
  if (animate && document.startViewTransition && !reduceMotion) {
    try {
      document.startViewTransition(commit);
      return;
    } catch {
      /* si falla, cambia directo */
    }
  }
  commit();
}

function cycleTheme() {
  const index = THEMES.findIndex((theme) => theme.id === currentTheme().id);
  applyTheme(THEMES[(index + 1) % THEMES.length].id);
}

function closeThemeMenu() {
  const picker = $("#theme-picker");
  if (!picker) return;
  picker.classList.remove("is-open");
  const menu = $(".theme-menu", picker);
  const button = $(".theme-btn", picker);
  if (menu) menu.hidden = true;
  if (button) button.setAttribute("aria-expanded", "false");
}

function toggleThemeMenu() {
  const picker = $("#theme-picker");
  if (!picker) return;
  const open = !picker.classList.contains("is-open");
  picker.classList.toggle("is-open", open);
  const menu = $(".theme-menu", picker);
  const button = $(".theme-btn", picker);
  if (menu) menu.hidden = !open;
  if (button) button.setAttribute("aria-expanded", open ? "true" : "false");
}

function themePickerHtml() {
  const active = currentTheme();
  const options = THEMES.map(
    (theme) => `<button
        class="theme-option ${theme.id === active.id ? "is-active" : ""}"
        type="button"
        role="option"
        aria-selected="${theme.id === active.id}"
        data-action="set-theme"
        data-theme="${theme.id}"
      >
        <span class="theme-swatch" style="--sw1:${theme.sw1};--sw2:${theme.sw2}" aria-hidden="true"></span>
        <span class="theme-option-name">${esc(theme.label)}</span>
        <span class="theme-check" aria-hidden="true">✓</span>
      </button>`,
  ).join("");
  return `<div class="theme-picker" id="theme-picker">
      <button
        class="theme-btn"
        type="button"
        data-action="toggle-theme-menu"
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-label="Cambiar tema de color (actual: ${esc(active.label)})"
        title="Cambiar tema de color (tecla T)"
      >
        <span class="theme-swatch" style="--sw1:${active.sw1};--sw2:${active.sw2}" aria-hidden="true"></span>
        <span class="theme-label">${esc(active.label)}</span>
        <span class="theme-caret" aria-hidden="true">▾</span>
      </button>
      <div class="theme-menu" role="listbox" aria-label="Temas de color" hidden>${options}</div>
    </div>`;
}

function initCursorGlow() {
  const finePointer = matchMedia("(pointer: fine)").matches;
  if (!finePointer || reduceMotion) return;
  const glow = $(".cursor-glow");
  if (!glow) return;

  let targetX = innerWidth / 2;
  let targetY = innerHeight / 2;
  let glowX = targetX;
  let glowY = targetY;
  let frame = 0;
  let hasMoved = false;

  const step = () => {
    frame = 0;
    glowX += (targetX - glowX) * 0.12;
    glowY += (targetY - glowY) * 0.12;
    glow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
    const moving = Math.abs(targetX - glowX) > 0.4 || Math.abs(targetY - glowY) > 0.4;
    if (moving) frame = requestAnimationFrame(step);
  };
  const kick = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!hasMoved) {
        hasMoved = true;
        glowX = targetX;
        glowY = targetY;
      }
      document.body.classList.add("has-pointer");
      kick();
    },
    { passive: true },
  );
  document.documentElement.addEventListener("mouseleave", () => {
    document.body.classList.remove("has-pointer");
  });
  document.documentElement.addEventListener("mouseenter", () => {
    if (hasMoved) document.body.classList.add("has-pointer");
  });
  addEventListener("blur", () => document.body.classList.remove("has-pointer"));
}

// ---------------------------------------------------------------------------
// Header y ruteo
// ---------------------------------------------------------------------------

function renderHeader() {
  const header = $("#site-header");
  if (!header) return;
  const route = state.route;
  const activeHome = route.name === "home" ? "is-active" : "";
  const activePanel = route.name === "panel" ? "is-active" : "";
  const authHtml = state.user
    ? `<div class="user-chip">
         <span class="user-avatar" aria-hidden="true">${esc(initials(state.user.name))}</span>
         <span class="user-name" title="${esc(state.user.name)}">${esc(state.user.name)}</span>
         <button class="icon-btn" type="button" data-action="logout" title="Cerrar sesión" aria-label="Cerrar sesión">✕</button>
       </div>`
    : `<button class="btn btn-primary btn-sm" type="button" data-action="open-auth" data-mode="login">Entrar</button>`;
  header.innerHTML = `
    <div class="header-inner">
      <a class="brand" href="#/" aria-label="Duelo 1v1, ir al inicio">
        <span class="brand-mark"><img src="${SITE_AVATAR}" alt="" width="32" height="32" /></span>
        <span class="brand-text">Duelo<span class="brand-accent"> 1v1</span></span>
      </a>
      ${themePickerHtml()}
      <nav class="main-nav" aria-label="Navegación principal">
        <a class="nav-link ${activeHome}" href="#/">Inicio</a>
        <button class="nav-link" type="button" data-action="create-section">Crear sección</button>
        <a class="nav-link ${activePanel}" href="#/panel">Panel</a>
        <a class="nav-link nav-github" href="${GITHUB_URL}" target="_blank" rel="noopener">GitHub ↗</a>
      </nav>
      <div class="auth-area">${authHtml}</div>
    </div>`;
}

function parseHash() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const sectionMatch = hash.match(/^\/s\/([^/?#]+)/);
  if (sectionMatch) {
    try {
      return { name: "section", slug: decodeURIComponent(sectionMatch[1]) };
    } catch {
      return { name: "home" };
    }
  }
  if (hash === "/panel") return { name: "panel" };
  return { name: "home" };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function cleanupView() {
  clearInterval(state.pollTimer);
  state.pollTimer = null;
  clearTimeout(state.advanceTimer);
  state.advanceTimer = null;
  state.voting = false;
  state.reacting = false;
  state.reactions = [];
  state.result = null;
  state.duel = null;
  state.duelError = null;
  state.duelLoading = false;
  state.rankMoves = {};
  state.rankingQuery = "";
}

async function render() {
  cleanupView();
  state.sectionLoadToken += 1;
  state.route = parseHash();
  renderHeader();
  if (state.route.name === "home") await renderHome();
  else if (state.route.name === "section") await renderSection(state.route.slug);
  else await renderPanel();
}

async function reloadSection(slug) {
  cleanupView();
  state.sectionLoadToken += 1;
  await renderSection(slug);
}

async function logout() {
  try {
    await api("/auth/logout", { method: "POST" });
  } catch {
    /* aunque falle en el servidor, limpiamos la sesión local */
  }
  state.user = null;
  toast("Sesión cerrada", "info");
  if (state.route.name === "panel") go("#/");
  else await render();
}

// ---------------------------------------------------------------------------
// Inicio
// ---------------------------------------------------------------------------

function homeShellHtml() {
  return `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">Comunidad · Código abierto</span>
        <h1>Dos opciones.<br />Un clic.<br /><span class="grad-text">La comunidad decide.</span></h1>
        <p class="hero-text">Un espacio abierto donde la gente propone temas, los enfrenta de a dos y vota cuál prefiere. Sin registro para votar y sin algoritmos: solo el criterio de la comunidad, ordenado en vivo por un ranking Elo.</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" type="button" data-action="scroll-sections">Explorar secciones</button>
          <button class="btn btn-ghost btn-lg" type="button" data-action="create-section">＋ Crear mi sección</button>
        </div>
        <p class="hero-note">Código abierto · Votación anónima · Secciones públicas</p>
      </div>
      <aside class="hero-steps" aria-label="Cómo funciona">
        <div class="profile-head">
          <img class="profile-avatar" src="${SITE_AVATAR}" alt="Foto de perfil de Duelo 1v1" width="52" height="52" />
          <div class="profile-meta">
            <b>Duelo 1v1</b>
            <span>Comunidad abierta y código abierto</span>
          </div>
        </div>
        <h2 class="steps-title">Cómo funciona</h2>
        <ol class="steps-list">
          <li>
            <span class="step-num">1</span>
            <div><b>Elige una sección</b><p>Temas creados por la comunidad o crea el tuyo.</p></div>
          </li>
          <li>
            <span class="step-num">2</span>
            <div><b>Vota entre dos opciones</b><p>Sin cuenta. Tocas la que prefieras y listo.</p></div>
          </li>
          <li>
            <span class="step-num">3</span>
            <div><b>Mira moverse el ranking</b><p>Cada voto ajusta el Elo y reordena de arriba a abajo.</p></div>
          </li>
        </ol>
      </aside>
    </section>
    <div class="stats-strip" id="stats-strip">
      <div class="stat-pill"><b>—</b><span>secciones</span></div>
      <div class="stat-pill"><b>—</b><span>participantes</span></div>
      <div class="stat-pill"><b>—</b><span>votos emitidos</span></div>
    </div>
    <section class="sections-block" id="secciones">
      <div class="block-head">
        <div>
          <h2>Secciones de la comunidad</h2>
          <p class="block-sub">Entra a una temática y empieza a votar. El ranking se mueve con cada voto.</p>
        </div>
        <div class="search-wrap">
          <span class="search-ico">${SEARCH_ICON}</span>
          <input class="input search-input" id="section-search" type="search" placeholder="Buscar secciones…" autocomplete="off" aria-label="Buscar secciones" />
        </div>
      </div>
      <div class="sections-grid" id="sections-grid">
        ${Array.from({ length: 6 }).map(() => `<div class="skeleton skeleton-card"></div>`).join("")}
      </div>
    </section>`;
}

async function renderHome() {
  const app = $("#app");
  app.innerHTML = homeShellHtml();
  const token = state.sectionLoadToken;
  const search = $("#section-search");
  search.value = state.sectionQuery;
  search.addEventListener("input", () => {
    state.sectionQuery = search.value;
    renderSectionsGrid();
  });
  try {
    const data = await api("/sections");
    if (token !== state.sectionLoadToken || state.route.name !== "home") return;
    state.sections = data.sections || [];
    state.totals = data.totals || { sections: 0, items: 0, votes: 0 };
    renderStatsStrip();
    renderSectionsGrid();
  } catch (err) {
    if (token !== state.sectionLoadToken || state.route.name !== "home") return;
    const grid = $("#sections-grid");
    if (grid) {
      grid.innerHTML = `<div class="panel error-panel grid-empty">
        <h3>No se pudieron cargar las secciones</h3>
        <p>${esc(err.message)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-action="retry-home">Reintentar</button>
      </div>`;
    }
  }
}

function renderStatsStrip() {
  const el = $("#stats-strip");
  if (!el || !state.totals) return;
  const t = state.totals;
  el.innerHTML = `
    <div class="stat-pill"><b>${fmtNum(t.sections)}</b><span>${t.sections === 1 ? "sección" : "secciones"}</span></div>
    <div class="stat-pill"><b>${fmtNum(t.items)}</b><span>${t.items === 1 ? "participante" : "participantes"}</span></div>
    <div class="stat-pill"><b>${fmtNum(t.votes)}</b><span>${t.votes === 1 ? "voto emitido" : "votos emitidos"}</span></div>`;
}

function sectionCardHtml(section) {
  const leader = section.top_name
    ? `<span class="leader-badge"><span class="leader-k">Líder</span> ${section.top_emoji ? esc(section.top_emoji) + " " : ""}${esc(section.top_name)}</span>`
    : `<span class="leader-badge muted">Sin votos aún</span>`;
  const votesLabel = `${section.vote_count} ${section.vote_count === 1 ? "voto" : "votos"}`;
  const reactionsLabel = section.reaction_count
    ? ` · ${section.reaction_count} ${section.reaction_count === 1 ? "reacción" : "reacciones"}`
    : "";
  return `<a class="section-card" href="#/s/${encodeURIComponent(section.slug)}">
    <span class="section-card-top">
      ${sectionGlyph(section)}
      <span class="section-count">${section.item_count} ${section.item_count === 1 ? "participante" : "participantes"}</span>
    </span>
    <h3 class="section-name">${esc(section.name)}</h3>
    <p class="section-desc">${esc(section.description || "Sin descripción.")}</p>
    <span class="section-card-foot">
      ${leader}
      <span class="vote-count">${votesLabel}${reactionsLabel}</span>
    </span>
    <span class="section-creator">${section.created_by ? `Creada por ${esc(section.creator_name)}` : "Sección de la comunidad"}</span>
  </a>`;
}

function renderSectionsGrid() {
  const grid = $("#sections-grid");
  if (!grid) return;
  const query = state.sectionQuery.trim();
  const lower = query.toLowerCase();
  const list = lower
    ? state.sections.filter((section) =>
        `${section.name} ${section.description || ""}`.toLowerCase().includes(lower),
      )
    : state.sections;

  if (!state.sections.length) {
    grid.innerHTML = `<div class="panel empty-state grid-empty">
      <h3>Aún no hay secciones</h3>
      <p>La comunidad todavía no ha creado ninguna temática. Puedes ser la primera persona en proponer una: anime, cine, comida, música, videojuegos…</p>
      <button class="btn btn-primary" type="button" data-action="create-section">Crear la primera sección</button>
    </div>`;
    return;
  }

  if (!list.length) {
    grid.innerHTML = `<div class="panel empty-state grid-empty">
      <h3>Sin coincidencias</h3>
      <p>Ninguna sección coincide con “${esc(query)}”.</p>
    </div>`;
    return;
  }

  const createCard = `<button class="section-card create-card" type="button" data-action="create-section">
    <span class="create-plus" aria-hidden="true">＋</span>
    <span class="create-label">Crear nueva sección</span>
    <small>Tu tema, tus reglas</small>
  </button>`;

  grid.innerHTML = list.map(sectionCardHtml).join("") + createCard;
}

// ---------------------------------------------------------------------------
// Sección: enfrentamiento + ranking en vivo
// ---------------------------------------------------------------------------

async function renderSection(slug) {
  const token = ++state.sectionLoadToken;
  const app = $("#app");
  app.innerHTML = `<div class="section-page">
    <a class="back-link" href="#/">← Todas las secciones</a>
    <div class="skeleton skeleton-title"></div>
    <div class="section-layout">
      <div class="skeleton" style="min-height:380px"></div>
      <div class="skeleton" style="min-height:380px"></div>
    </div>
  </div>`;
  try {
    const data = await api(`/sections/${encodeURIComponent(slug)}/items`);
    if (token !== state.sectionLoadToken || state.route.name !== "section" || state.route.slug !== slug) return;
    state.sectionData = { section: data.section, items: data.items || [] };
    state.reactions = data.reactions || [];
    state.rankingQuery = "";
    state.rankMoves = {};
    state.result = null;
    state.duel = null;
    state.duelError = null;
    renderSectionShell();
    startPolling(slug);
    await loadDuel(slug);
  } catch (err) {
    if (token !== state.sectionLoadToken || state.route.name !== "section") return;
    app.innerHTML = `<div class="section-page">
      <a class="back-link" href="#/">← Todas las secciones</a>
      <div class="panel empty-state">
        <h2>${err.status === 404 ? "Sección no encontrada" : "No se pudo cargar la sección"}</h2>
        <p>${esc(err.message)}</p>
        <a class="btn btn-primary" href="#/">Volver al inicio</a>
      </div>
    </div>`;
  }
}

function renderSectionShell() {
  const { section } = state.sectionData;
  const app = $("#app");
  const canEditSection = Boolean(state.user && section.created_by === state.user.id);
  app.innerHTML = `<div class="section-page">
    <a class="back-link" href="#/">← Todas las secciones</a>
    <header class="section-head">
      <div class="section-title-wrap">
        ${sectionGlyph(section, "big")}
        <div>
          <h1>${esc(section.name)}</h1>
          <p class="section-desc">${esc(section.description || "Sin descripción.")}</p>
          <div class="meta-row">
            <span class="chip"><span id="sec-items-count">${section.item_count}</span>&nbsp;${section.item_count === 1 ? "participante" : "participantes"}</span>
            <span class="chip"><span id="sec-votes-count">${section.vote_count}</span>&nbsp;${section.vote_count === 1 ? "voto" : "votos"}</span>
            <span class="chip">${section.created_by ? `Creada por ${esc(section.creator_name)}` : "Sección de la comunidad"}</span>
          </div>
          <div class="reactions-row">
            <span class="reactions-label">Reacciona</span>
            <div class="reactions-bar" id="reactions-bar" role="group" aria-label="Reacciones a esta sección"></div>
          </div>
        </div>
      </div>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="add-item">＋ Agregar participante</button>
        ${canEditSection ? `<button class="btn btn-ghost btn-sm" type="button" data-action="edit-section">Editar</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="delete-section">Eliminar</button>` : ""}
      </div>
    </header>
    <div class="section-layout">
      <section class="arena-col" aria-label="Enfrentamiento">
        <div class="panel arena-panel">
          <div class="arena-top">
            <div class="arena-heading"><h2>Duelo</h2><span>¿Cuál prefieres? Toca una tarjeta para votar.</span></div>
          </div>
          <div id="arena" class="arena-body"></div>
        </div>
      </section>
      <aside class="ranking-col" aria-label="Ranking en vivo">
        <div class="panel ranking-panel">
          <div class="panel-head">
            <h2>Ranking en vivo</h2>
            <span class="live-dot">En vivo</span>
          </div>
          <input class="input input-sm ranking-search" id="ranking-search" type="search" placeholder="Filtrar participantes…" autocomplete="off" aria-label="Filtrar participantes" />
          <ol class="ranking-list" id="ranking-list"></ol>
          <p class="ranking-note">El orden se actualiza solo mientras la gente vota.</p>
        </div>
      </aside>
    </div>
  </div>`;

  const search = $("#ranking-search");
  search.value = state.rankingQuery;
  search.addEventListener("input", () => {
    state.rankingQuery = search.value;
    renderRanking();
  });
  renderReactions();
  renderArena();
  renderRanking();
}

function renderReactions() {
  const bar = $("#reactions-bar");
  if (!bar) return;
  const reactions = state.reactions || [];
  bar.innerHTML = reactions
    .map(({ reaction, count, reacted }) => {
      const countLabel = count
        ? `, ${count} ${count === 1 ? "reacción" : "reacciones"}`
        : "";
      return `<button
        class="reaction-btn ${reacted ? "is-active" : ""}"
        type="button"
        data-action="react"
        data-reaction="${esc(reaction)}"
        aria-pressed="${reacted ? "true" : "false"}"
        aria-label="Reaccionar con ${esc(reaction)}${countLabel}"
        title="Reaccionar con ${esc(reaction)}"
      >
        <span class="reaction-emoji" aria-hidden="true">${esc(reaction)}</span>
        ${count > 0 ? `<span class="reaction-count">${fmtNum(count)}</span>` : ""}
      </button>`;
    })
    .join("");
}

async function toggleReaction(reaction) {
  if (!reaction || state.reacting || state.route.name !== "section") return;
  const slug = state.route.slug;
  state.reacting = true;
  try {
    const data = await api(`/sections/${encodeURIComponent(slug)}/reactions`, {
      method: "POST",
      body: { reaction },
    });
    if (state.route.name !== "section" || state.route.slug !== slug) return;
    state.reactions = data.reactions || [];
    renderReactions();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    state.reacting = false;
  }
}

function updateSectionCounts() {
  const section = state.sectionData.section;
  if (!section) return;
  const itemsEl = $("#sec-items-count");
  const votesEl = $("#sec-votes-count");
  if (itemsEl) itemsEl.textContent = String(section.item_count ?? 0);
  if (votesEl) votesEl.textContent = String(section.vote_count ?? 0);
}

async function loadDuel(slug) {
  state.duelLoading = true;
  state.duelError = null;
  state.result = null;
  renderArena();
  try {
    const data = await api(`/sections/${encodeURIComponent(slug)}/duel`);
    if (state.route.name !== "section" || state.route.slug !== slug) return;
    state.duel = { left: data.left, right: data.right };
    state.duelError = null;
  } catch (err) {
    if (state.route.name !== "section" || state.route.slug !== slug) return;
    state.duel = null;
    state.duelError = { status: err.status || 0, message: err.message };
  } finally {
    state.duelLoading = false;
    if (state.route.name === "section" && state.route.slug === slug) renderArena();
  }
}

function renderArena() {
  const arena = $("#arena");
  if (!arena) return;

  if (state.duelLoading && !state.duel) {
    arena.innerHTML = `<div class="arena-loading"><div class="skeleton"></div><div class="skeleton"></div></div>`;
    return;
  }

  if (!state.duel) {
    const err = state.duelError;
    const isMissing = err && err.status === 404;
    arena.innerHTML = `<div class="empty-state">
      <h3>${isMissing ? "Faltan participantes" : "No se pudo cargar el duelo"}</h3>
      <p>${esc(err ? err.message : "No hay ningún duelo disponible ahora mismo.")}${isMissing ? " Agrega al menos dos para que la gente pueda votar." : ""}</p>
      <div class="locked-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="add-item">＋ Agregar participante</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="retry-duel">Reintentar</button>
      </div>
    </div>`;
    return;
  }

  const { left, right } = state.duel;
  const result = state.result;
  const winnerId = result ? result.winner.id : null;
  const locked = state.voting || Boolean(result);

  const card = (item, side) => {
    const isWinner = Boolean(result && item.id === winnerId);
    const isLoser = Boolean(result && item.id !== winnerId);
    const classes = [
      "duel-card",
      `side-${side}`,
      isWinner ? "is-winner" : "",
      isLoser ? "is-loser" : "",
    ].join(" ");
    const tags = result
      ? isWinner
        ? `<span class="vote-tag">Tu voto</span>`
        : `<span class="lose-tag">Perdió</span>`
      : "";
    return `<button class="${classes}" type="button" data-action="vote" data-id="${item.id}" ${locked ? "disabled" : ""} aria-label="Votar por ${esc(item.name)}">
      <span class="option-tag">${side === "left" ? "Opción A" : "Opción B"}</span>
      ${tags}
      ${avatarHtml(item, "avatar-xl")}
      <span class="duel-name">${esc(item.name)}</span>
      ${item.description ? `<span class="duel-desc">${esc(item.description)}</span>` : ""}
      <span class="duel-elo">Elo ${fmtNum(item.elo)}</span>
    </button>`;
  };

  let outcome = "";
  if (result) {
    const record = result.record || {};
    const winnerPercent = clampPercent(record.winner_percent);
    const loserPercent = 100 - winnerPercent;
    const delta = Number(result.winner_delta) || 0;
    const deltaText = `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}`;
    outcome = `<div class="duel-outcome">
      <div class="outcome-head">
        <span class="outcome-title"><b>${esc(result.winner.name)}</b> gana este duelo</span>
        <span class="elo-delta ${delta >= 0 ? "up" : "down"}">${deltaText} Elo</span>
      </div>
      <div class="outcome-bar-wrap" title="Porcentaje de votos en enfrentamientos directos entre estos dos participantes">
        <div class="outcome-bar"><span class="bar-winner" style="width:${winnerPercent}%"></span></div>
        <div class="outcome-legend">
          <span>${esc(result.winner.name)} · ${winnerPercent}%</span>
          <span>${esc(result.loser.name)} · ${loserPercent}%</span>
        </div>
      </div>
      <div class="outcome-actions">
        <span class="auto-hint">Siguiente duelo en unos segundos…</span>
        <button class="btn btn-primary btn-sm" type="button" data-action="next-duel">Siguiente duelo →</button>
      </div>
    </div>`;
  } else if (state.voting) {
    outcome = `<div class="duel-outcome"><p class="auto-hint">Registrando tu voto…</p></div>`;
  }

  arena.innerHTML = `<div class="duel" data-state="${result ? "result" : state.voting ? "voting" : "ready"}">
    ${card(left, "left")}
    <div class="vs-badge" aria-hidden="true">vs</div>
    ${card(right, "right")}
  </div>${outcome}`;
}

function applyRanking(items) {
  const previous = new Map((state.sectionData.items || []).map((item, index) => [item.id, index + 1]));
  const moves = {};
  items.forEach((item, index) => {
    const oldRank = previous.get(item.id);
    if (oldRank && oldRank !== index + 1) moves[item.id] = oldRank - (index + 1);
  });
  state.rankMoves = moves;
  state.sectionData.items = items;
}

function renderRanking() {
  const list = $("#ranking-list");
  if (!list) return;
  const items = state.sectionData.items || [];
  const section = state.sectionData.section;
  if (!items.length) {
    list.innerHTML = `<li class="ranking-empty">Todavía no hay participantes. Agrega el primero para abrir la votación.</li>`;
    return;
  }
  const query = state.rankingQuery.trim().toLowerCase();
  const indexed = items.map((item, index) => ({ item, rank: index + 1 }));
  const filtered = query
    ? indexed.filter(({ item }) => (item.name || "").toLowerCase().includes(query))
    : indexed;
  if (!filtered.length) {
    list.innerHTML = `<li class="ranking-empty">Nadie coincide con “${esc(state.rankingQuery.trim())}”.</li>`;
    return;
  }
  const canEditSection = Boolean(state.user && section && state.user.id === section.created_by);
  list.innerHTML = filtered
    .map(({ item, rank }) => {
      const canEdit = Boolean(state.user && (item.created_by === state.user.id || canEditSection));
      const move = state.rankMoves[item.id];
      const moveHtml = move
        ? `<span class="rank-move ${move > 0 ? "up" : "down"}" title="${move > 0 ? "Subió" : "Bajó"} ${Math.abs(move)} ${Math.abs(move) === 1 ? "puesto" : "puestos"}">${move > 0 ? "▲" + move : "▼" + Math.abs(move)}</span>`
        : `<span class="rank-move"></span>`;
      const rowState = state.result
        ? state.result.winner.id === item.id
          ? "just-won"
          : "just-lost"
        : "";
      return `<li class="rank-row ${rowState}">
        <span class="rank-num ${rank <= 3 ? "top" + rank : ""}">${rank}</span>
        ${moveHtml}
        ${avatarHtml(item, "avatar-sm")}
        <span class="rank-main">
          <span class="rank-name">${esc(item.name)}</span>
          <span class="rank-sub" title="${item.wins} victorias, ${item.losses} derrotas">${item.wins}V · ${item.losses}D</span>
        </span>
        <span class="rank-elo" title="Puntaje Elo">${fmtNum(item.elo)}</span>
        ${
          canEdit
            ? `<span class="rank-actions">
                 <button class="icon-btn" type="button" data-action="edit-item" data-id="${item.id}" title="Editar" aria-label="Editar ${esc(item.name)}">✎</button>
                 <button class="icon-btn danger" type="button" data-action="delete-item" data-id="${item.id}" title="Eliminar" aria-label="Eliminar ${esc(item.name)}">✕</button>
               </span>`
            : ""
        }
      </li>`;
    })
    .join("");
}

async function castVote(winnerId) {
  if (state.voting || state.result || !state.duel) return;
  if (state.route.name !== "section") return;
  const slug = state.route.slug;
  const loser = state.duel.left.id === winnerId ? state.duel.right : state.duel.left;
  if (!loser || loser.id === winnerId) return;
  state.voting = true;
  renderArena();
  try {
    const res = await api(`/sections/${encodeURIComponent(slug)}/vote`, {
      method: "POST",
      body: { winner_id: winnerId, loser_id: loser.id },
    });
    if (state.route.name !== "section" || state.route.slug !== slug) return;
    state.voting = false;
    state.result = res;
    const previousLeftId = state.duel.left.id;
    const previousRightId = state.duel.right.id;
    state.duel = {
      left: (res.ranking || []).find((item) => item.id === previousLeftId) || state.duel.left,
      right: (res.ranking || []).find((item) => item.id === previousRightId) || state.duel.right,
    };
    applyRanking(res.ranking || []);
    if (state.sectionData.section) {
      state.sectionData.section.vote_count = (state.sectionData.section.vote_count || 0) + 1;
    }
    updateSectionCounts();
    renderArena();
    renderRanking();
    scheduleNextDuel(NEXT_DUEL_DELAY_MS);
  } catch (err) {
    state.voting = false;
    if (state.route.name === "section") renderArena();
    toast(err.message, "error");
  }
}

function scheduleNextDuel(delay) {
  clearTimeout(state.advanceTimer);
  state.advanceTimer = setTimeout(() => {
    nextDuelNow();
  }, delay);
}

async function nextDuelNow() {
  clearTimeout(state.advanceTimer);
  state.advanceTimer = null;
  if (state.route.name !== "section" || state.voting) return;
  await loadDuel(state.route.slug);
}

function startPolling(slug) {
  clearInterval(state.pollTimer);
  state.pollTimer = setInterval(async () => {
    if (state.route.name !== "section" || state.route.slug !== slug) return;
    if (document.visibilityState !== "visible") return;
    if (state.voting || state.result) return;
    try {
      const data = await api(`/sections/${encodeURIComponent(slug)}/items`);
      if (state.route.name !== "section" || state.route.slug !== slug) return;
      if (state.voting || state.result) return;
      state.sectionData = { section: data.section, items: data.items || [] };
      state.reactions = data.reactions || [];
      applyRanking(data.items || []);
      updateSectionCounts();
      renderReactions();
      renderRanking();
      if (state.duel) {
        const left = (data.items || []).find((item) => item.id === state.duel.left.id);
        const right = (data.items || []).find((item) => item.id === state.duel.right.id);
        if (left && right) {
          const changed = left.elo !== state.duel.left.elo || right.elo !== state.duel.right.elo;
          state.duel = { left, right };
          if (changed) renderArena();
        } else {
          await loadDuel(slug);
        }
      }
    } catch {
      /* el polling falla en silencio; la próxima vuelve a intentar */
    }
  }, POLL_MS);
}

// ---------------------------------------------------------------------------
// Panel de usuario
// ---------------------------------------------------------------------------

async function renderPanel() {
  const app = $("#app");
  if (!state.user) {
    app.innerHTML = `<div class="panel panel-locked">
      <h2>Tu panel es solo para ti</h2>
      <p>Inicia sesión para ver las secciones que creaste, tus participantes y tu historial de votos.</p>
      <div class="locked-actions">
        <button class="btn btn-primary" type="button" data-action="open-auth" data-mode="login">Iniciar sesión</button>
        <button class="btn btn-ghost" type="button" data-action="open-auth" data-mode="register">Crear cuenta</button>
      </div>
    </div>`;
    return;
  }
  app.innerHTML = `<div class="panel-page">
    <div class="page-head">
      <div>
        <span class="eyebrow">Tu actividad</span>
        <h1>Hola, ${esc(state.user.name)}</h1>
        <p class="page-sub">Este es tu resumen en Duelo 1v1.</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="create-section">＋ Crear sección</button>
    </div>
    <div class="panel-grid" id="panel-content">
      <div class="stats-grid">
        ${Array.from({ length: 6 }).map(() => `<div class="skeleton" style="height:96px;border-radius:14px"></div>`).join("")}
      </div>
      <div class="skeleton" style="height:180px;border-radius:16px"></div>
    </div>
  </div>`;
  const token = state.sectionLoadToken;
  try {
    const data = await api("/stats");
    if (token !== state.sectionLoadToken || state.route.name !== "panel") return;
    renderPanelContent(data);
  } catch (err) {
    if (token !== state.sectionLoadToken || state.route.name !== "panel") return;
    if (err.status === 401) {
      state.user = null;
      renderHeader();
      await render();
      return;
    }
    const content = $("#panel-content");
    if (content) {
      content.innerHTML = `<div class="panel error-panel">
        <h3>No se pudo cargar tu panel</h3>
        <p>${esc(err.message)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-action="reload-panel">Reintentar</button>
      </div>`;
    }
  }
}

function renderPanelContent(data) {
  const content = $("#panel-content");
  if (!content) return;
  const { totals, mine, my_sections: mySections, favorite, recent_votes: recentVotes } = data;
  const statCard = (label, value) => `<div class="stat-card">
    <span class="stat-card-label">${label}</span>
    <span class="stat-card-value">${fmtNum(value)}</span>
  </div>`;

  const favoriteHtml = favorite
    ? `<a class="favorite-card" href="#/s/${encodeURIComponent(favorite.section_slug)}">
         ${avatarHtml(favorite, "avatar-lg")}
         <div>
           <b>${esc(favorite.name)}</b>
           <span>Elegida ${favorite.times} ${favorite.times === 1 ? "vez" : "veces"} · ${esc(favorite.section_name)}</span>
         </div>
       </a>`
    : `<div class="mini-empty">
         <p>Aún no has votado. Tu opción favorita aparecerá aquí cuando empieces a votar.</p>
         <a class="btn btn-primary btn-sm" href="#/">Ir a votar</a>
       </div>`;

  const mySectionsHtml = mySections.length
    ? `<ul class="mini-list">${mySections
        .map(
          (section) => `<li>
            <a class="mini-row" href="#/s/${encodeURIComponent(section.slug)}">
              ${miniGlyph(section)}
              <span class="mini-main">
                <b>${esc(section.name)}</b>
                <small>${section.item_count} ${section.item_count === 1 ? "participante" : "participantes"} · ${section.vote_count} ${section.vote_count === 1 ? "voto" : "votos"}</small>
              </span>
              <span class="mini-arrow" aria-hidden="true">→</span>
            </a>
          </li>`,
        )
        .join("")}</ul>`
    : `<div class="mini-empty">
         <p>Todavía no creaste ninguna sección. Propón una temática y hazla pública.</p>
         <button class="btn btn-primary btn-sm" type="button" data-action="create-section">Crear mi primera sección</button>
       </div>`;

  const recentHtml = recentVotes.length
    ? `<ul class="vote-history">${recentVotes
        .map(
          (vote) => `<li class="history-row">
            ${historyGlyph(vote)}
            <span class="history-main">
              Votaste por <b>${vote.winner_emoji ? esc(vote.winner_emoji) + " " : ""}${esc(vote.winner_name)}</b> frente a ${vote.loser_emoji ? esc(vote.loser_emoji) + " " : ""}${esc(vote.loser_name)}
              <small>${esc(vote.section_name)} · ${timeAgo(vote.created_at)}</small>
            </span>
          </li>`,
        )
        .join("")}</ul>`
    : `<div class="mini-empty">
         <p>Cuando votes en una sección, tus últimos duelos aparecerán aquí.</p>
       </div>`;

  content.innerHTML = `
    <div class="stats-grid">
      ${statCard("Mis secciones", mine.sections)}
      ${statCard("Mis participantes", mine.items)}
      ${statCard("Mis votos", mine.votes)}
      ${statCard("Secciones totales", totals.sections)}
      ${statCard("Participantes totales", totals.items)}
      ${statCard("Votos totales", totals.votes)}
    </div>
    <div class="panel-columns">
      <div class="panel">
        <div class="panel-head"><h2>Tu opción favorita</h2></div>
        ${favoriteHtml}
      </div>
      <div class="panel">
        <div class="panel-head">
          <h2>Mis secciones</h2>
          <button class="btn btn-ghost btn-sm" type="button" data-action="create-section">＋ Nueva</button>
        </div>
        ${mySectionsHtml}
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>Tus últimos votos</h2></div>
      ${recentHtml}
    </div>`;
}

// ---------------------------------------------------------------------------
// Modales
// ---------------------------------------------------------------------------

function openModal(html, { onMount } = {}) {
  closeModal();
  if (!modalRoot) return;
  modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop>
    <div class="modal" role="dialog" aria-modal="true">${html}</div>
  </div>`;
  document.body.classList.add("modal-open");
  if (onMount) onMount($(".modal", modalRoot));
  const autofocus = $(".modal input:not([type='hidden']), .modal textarea", modalRoot);
  if (autofocus) {
    setTimeout(() => {
      if (document.body.classList.contains("modal-open") && document.activeElement !== autofocus) {
        autofocus.focus();
      }
    }, 40);
  }
}

function closeModal() {
  if (!modalRoot) return;
  modalRoot.innerHTML = "";
  document.body.classList.remove("modal-open");
}

if (modalRoot) {
  modalRoot.addEventListener("click", (event) => {
    if (event.target.matches("[data-modal-backdrop]")) closeModal();
    const closeBtn = event.target.closest("[data-modal-close]");
    if (closeBtn) closeModal();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeThemeMenu();
    if (modalRoot && modalRoot.innerHTML) closeModal();
  }
  if (event.key.toLowerCase() !== "t" || event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target && target.closest && target.closest("input, textarea, select, [contenteditable]")) return;
  closeThemeMenu();
  cycleTheme();
});

function emojiPickerHtml(emojis) {
  return `<div class="emoji-quick" aria-label="Sugerencias de emoji">${emojis
    .map((emoji) => `<button type="button" class="emoji-chip" data-emoji="${emoji}" title="Usar ${emoji}">${emoji}</button>`)
    .join("")}</div>`;
}

function bindEmojiPicker(modal, inputSelector) {
  const input = modal.querySelector(inputSelector);
  if (!input) return;
  for (const button of modal.querySelectorAll("[data-emoji]")) {
    button.addEventListener("click", () => {
      input.value = button.dataset.emoji;
      input.focus();
    });
  }
}

function openAuthModal(mode = "login", noticeText = "") {
  let currentMode = mode === "register" ? "register" : "login";
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">✕</button>
    <div class="auth-head">
      <div class="auth-logo"><img src="${SITE_AVATAR}" alt="Duelo 1v1" width="48" height="48" /></div>
      <h2 id="auth-title">Entra a la comunidad</h2>
      <p class="modal-sub" id="auth-sub">Inicia sesión para crear secciones y ver tu panel.</p>
    </div>
    <div class="tabs" role="tablist" aria-label="Entrar o crear cuenta">
      <button class="tab" type="button" role="tab" data-auth-tab="login">Entrar</button>
      <button class="tab" type="button" role="tab" data-auth-tab="register">Crear cuenta</button>
    </div>
    <form id="auth-form" class="form" novalidate>
      <div class="field hidden" id="auth-name-field">
        <label for="auth-name">Nombre</label>
        <input class="input" id="auth-name" name="name" maxlength="40" autocomplete="name" placeholder="¿Cómo te llamas?" />
      </div>
      <div class="field">
        <label for="auth-email">Correo</label>
        <input class="input" id="auth-email" name="email" type="email" maxlength="254" autocomplete="email" placeholder="tu@correo.com" />
      </div>
      <div class="field">
        <label for="auth-password">Contraseña</label>
        <input class="input" id="auth-password" name="password" type="password" maxlength="128" autocomplete="current-password" placeholder="Tu contraseña" />
      </div>
      <p class="field-hint hidden" id="auth-pass-hint">Al menos 8 caracteres, con una letra y un número.</p>
      <p class="form-error hidden" id="auth-error" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit" id="auth-submit">Entrar</button>
    </form>
    <p class="modal-note ${noticeText ? "" : "hidden"}" id="auth-notice"></p>`,
    {
      onMount(modal) {
        const q = (selector) => modal.querySelector(selector);
        const form = q("#auth-form");
        const errorEl = q("#auth-error");
        const submit = q("#auth-submit");
        const nameField = q("#auth-name-field");
        const passHint = q("#auth-pass-hint");
        const title = q("#auth-title");
        const subtitle = q("#auth-sub");
        const passwordInput = q("#auth-password");
        const notice = q("#auth-notice");
        if (noticeText) notice.textContent = noticeText;

        function applyMode() {
          const register = currentMode === "register";
          title.textContent = register ? "Crea tu cuenta" : "Entra a la comunidad";
          subtitle.textContent = register
            ? "Es gratis. Solo necesitas esto para publicar tus secciones y participantes."
            : "Inicia sesión para crear secciones y ver tu panel.";
          nameField.classList.toggle("hidden", !register);
          passHint.classList.toggle("hidden", !register);
          submit.textContent = register ? "Crear cuenta" : "Entrar";
          passwordInput.setAttribute("autocomplete", register ? "new-password" : "current-password");
          passwordInput.placeholder = register ? "Mínimo 8 caracteres" : "Tu contraseña";
          for (const tab of modal.querySelectorAll("[data-auth-tab]")) {
            const active = tab.dataset.authTab === currentMode;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", active ? "true" : "false");
          }
          setFormError(errorEl, "");
        }

        for (const tab of modal.querySelectorAll("[data-auth-tab]")) {
          tab.addEventListener("click", () => {
            currentMode = tab.dataset.authTab === "register" ? "register" : "login";
            applyMode();
            const first = currentMode === "register" ? q("#auth-name") : q("#auth-email");
            if (first) first.focus();
          });
        }
        applyMode();

        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          setFormError(errorEl, "");
          const name = q("#auth-name").value.trim();
          const email = q("#auth-email").value.trim();
          const password = passwordInput.value;
          if (currentMode === "register" && name.length < 2) {
            setFormError(errorEl, "El nombre debe tener al menos 2 caracteres.");
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            setFormError(errorEl, "Escribe un correo electrónico válido.");
            return;
          }
          if (password.length < 8) {
            setFormError(errorEl, "La contraseña debe tener al menos 8 caracteres.");
            return;
          }
          if (currentMode === "register" && (!/\p{L}/u.test(password) || !/\d/.test(password))) {
            setFormError(errorEl, "La contraseña debe incluir al menos una letra y un número.");
            return;
          }
          setBtnLoading(submit, true, currentMode === "register" ? "Creando cuenta…" : "Entrando…");
          try {
            const endpoint = currentMode === "register" ? "/auth/register" : "/auth/login";
            const body = currentMode === "register" ? { name, email, password } : { email, password };
            const data = await api(endpoint, { method: "POST", body });
            state.user = data.user;
            closeModal();
            toast(
              currentMode === "register" ? `Cuenta creada. Te damos la bienvenida, ${data.user.name}.` : `Sesión iniciada como ${data.user.name}.`,
              "success",
            );
            await render();
          } catch (err) {
            setFormError(errorEl, err.message);
            setBtnLoading(submit, false);
          }
        });
      },
    },
  );
}

function startCreateSection() {
  if (!state.user) {
    openAuthModal("register", "Crea una cuenta gratis para publicar tu propia sección.");
    return;
  }
  openSectionModal(null);
}

function openSectionModal(section) {
  const editing = Boolean(section);
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">✕</button>
    <h2>${editing ? "Editar sección" : "Nueva sección"}</h2>
    <p class="modal-sub">${editing ? "Cambia el nombre, el emoji o la descripción de tu sección." : "Una sección pública para que cualquiera vote entre sus participantes. Por ejemplo: Anime, Cine, Comida, Videojuegos…"}</p>
    <form id="section-form" class="form" novalidate>
      <div class="form-row">
        <div class="field emoji-field">
          <label for="section-emoji">Emoji</label>
          <input class="input emoji-input" id="section-emoji" maxlength="8" placeholder="—" value="${esc(section ? section.emoji || "" : "")}" />
        </div>
        <div class="field grow">
          <label for="section-name">Nombre</label>
          <input class="input" id="section-name" maxlength="60" placeholder="Ej: Anime, Cine, Comida…" value="${esc(section ? section.name : "")}" />
        </div>
      </div>
      <p class="field-hint">El emoji es opcional; si lo dejas vacío se usa la inicial del nombre.</p>
      ${emojiPickerHtml(SECTION_EMOJIS)}
      <div class="field">
        <label for="section-desc">Descripción <span class="counter" id="section-desc-count">0/200</span></label>
        <textarea class="input textarea" id="section-desc" maxlength="200" rows="3" placeholder="¿De qué trata esta sección?">${esc(section ? section.description : "")}</textarea>
      </div>
      <p class="form-error hidden" id="section-error" role="alert"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-modal-close>Cancelar</button>
        <button type="submit" class="btn btn-primary">${editing ? "Guardar cambios" : "Crear sección"}</button>
      </div>
    </form>`,
    {
      onMount(modal) {
        const q = (selector) => modal.querySelector(selector);
        const form = q("#section-form");
        const errorEl = q("#section-error");
        const submit = q('button[type="submit"]');
        const description = q("#section-desc");
        const counter = q("#section-desc-count");
        const updateCounter = () => {
          counter.textContent = `${description.value.length}/200`;
        };
        description.addEventListener("input", updateCounter);
        updateCounter();
        bindEmojiPicker(modal, "#section-emoji");

        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          setFormError(errorEl, "");
          const name = q("#section-name").value.trim();
          const emoji = q("#section-emoji").value.trim();
          const desc = description.value.trim();
          if (name.length < 3) {
            setFormError(errorEl, "El nombre debe tener al menos 3 caracteres.");
            return;
          }
          if (name.length > 60) {
            setFormError(errorEl, "El nombre no puede superar los 60 caracteres.");
            return;
          }
          if (desc.length > 200) {
            setFormError(errorEl, "La descripción no puede superar los 200 caracteres.");
            return;
          }
          setBtnLoading(submit, true, editing ? "Guardando…" : "Creando…");
          try {
            if (editing) {
              await api(`/sections/${encodeURIComponent(section.slug)}`, {
                method: "PATCH",
                body: { name, emoji, description: desc },
              });
              closeModal();
              toast("Sección actualizada", "success");
              await reloadSection(section.slug);
            } else {
              const data = await api("/sections", {
                method: "POST",
                body: { name, emoji, description: desc },
              });
              closeModal();
              toast("Sección creada. Ahora agrega al menos dos participantes.", "success");
              go(`#/s/${data.section.slug}`);
            }
          } catch (err) {
            setFormError(errorEl, err.message);
            setBtnLoading(submit, false);
          }
        });
      },
    },
  );
}

function startAddItem() {
  if (!state.user) {
    openAuthModal("login", "Inicia sesión para agregar participantes a esta sección.");
    return;
  }
  openItemModal(null);
}

function openItemModal(item) {
  const editing = Boolean(item);
  const section = state.sectionData.section;
  if (!section) return;
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">✕</button>
    <h2>${editing ? "Editar participante" : "Agregar participante"}</h2>
    <p class="modal-sub">${editing ? "Los cambios se aplican al instante en el ranking." : `Se suma a <b>${esc(section.name)}</b> y empieza con 1000 de Elo.`}</p>
    <form id="item-form" class="form" novalidate>
      <div class="form-row">
        <div class="field emoji-field">
          <label for="item-emoji">Emoji</label>
          <input class="input emoji-input" id="item-emoji" maxlength="8" placeholder="—" value="${esc(item && item.emoji ? item.emoji : "")}" />
        </div>
        <div class="field grow">
          <label for="item-name">Nombre</label>
          <input class="input" id="item-name" maxlength="60" placeholder="Ej: Un personaje, una película…" value="${esc(item ? item.name : "")}" />
        </div>
      </div>
      <p class="field-hint">El emoji es opcional; si lo dejas vacío se usan las iniciales.</p>
      ${emojiPickerHtml(ITEM_EMOJIS)}
      <div class="field">
        <label for="item-desc">Descripción corta (opcional) <span class="counter" id="item-desc-count">0/200</span></label>
        <textarea class="input textarea" id="item-desc" maxlength="200" rows="2" placeholder="Una frase que lo describa…">${esc(item && item.description ? item.description : "")}</textarea>
      </div>
      <div class="field">
        <label for="item-image">URL de imagen (opcional)</label>
        <input class="input" id="item-image" type="url" maxlength="500" placeholder="https://…" value="${esc(item && item.image_url ? item.image_url : "")}" />
        <p class="field-hint">Si la dejas vacía se usa el emoji o las iniciales. Debe empezar con http(s):// o /img/</p>
      </div>
      <p class="form-error hidden" id="item-error" role="alert"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-modal-close>Cancelar</button>
        <button type="submit" class="btn btn-primary">${editing ? "Guardar cambios" : "Agregar participante"}</button>
      </div>
    </form>`,
    {
      onMount(modal) {
        const q = (selector) => modal.querySelector(selector);
        const form = q("#item-form");
        const errorEl = q("#item-error");
        const submit = q('button[type="submit"]');
        const description = q("#item-desc");
        const counter = q("#item-desc-count");
        const updateCounter = () => {
          counter.textContent = `${description.value.length}/200`;
        };
        description.addEventListener("input", updateCounter);
        updateCounter();
        bindEmojiPicker(modal, "#item-emoji");

        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          setFormError(errorEl, "");
          const name = q("#item-name").value.trim();
          const emoji = q("#item-emoji").value.trim();
          const desc = description.value.trim();
          const image = q("#item-image").value.trim();
          if (name.length < 2) {
            setFormError(errorEl, "El nombre debe tener al menos 2 caracteres.");
            return;
          }
          if (name.length > 60) {
            setFormError(errorEl, "El nombre no puede superar los 60 caracteres.");
            return;
          }
          if (desc.length > 200) {
            setFormError(errorEl, "La descripción no puede superar los 200 caracteres.");
            return;
          }
          if (image && !/^https?:\/\//i.test(image) && !image.startsWith("/img/")) {
            setFormError(errorEl, "La imagen debe ser una URL que empiece con http(s):// o una ruta /img/.");
            return;
          }
          setBtnLoading(submit, true, editing ? "Guardando…" : "Agregando…");
          try {
            if (editing) {
              await api(`/items/${item.id}`, {
                method: "PATCH",
                body: { name, emoji, description: desc, image_url: image },
              });
              closeModal();
              toast("Participante actualizado", "success");
            } else {
              await api(`/sections/${encodeURIComponent(section.slug)}/items`, {
                method: "POST",
                body: { name, emoji, description: desc, image_url: image },
              });
              closeModal();
              toast(`“${name}” se sumó a la sección`, "success");
            }
            await reloadSection(section.slug);
          } catch (err) {
            setFormError(errorEl, err.message);
            setBtnLoading(submit, false);
          }
        });
      },
    },
  );
}

function openConfirm({ title, message, confirmText = "Eliminar", onConfirm }) {
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">✕</button>
    <h2>${esc(title)}</h2>
    <p class="modal-sub">${esc(message)}</p>
    <p class="form-error hidden" id="confirm-error" role="alert"></p>
    <div class="modal-actions">
      <button type="button" class="btn btn-ghost" data-modal-close>Cancelar</button>
      <button type="button" class="btn btn-danger" id="confirm-btn">${esc(confirmText)}</button>
    </div>`,
    {
      onMount(modal) {
        const button = modal.querySelector("#confirm-btn");
        const errorEl = modal.querySelector("#confirm-error");
        button.addEventListener("click", async () => {
          setFormError(errorEl, "");
          setBtnLoading(button, true, "Eliminando…");
          try {
            await onConfirm();
          } catch (err) {
            setFormError(errorEl, err.message);
            setBtnLoading(button, false);
          }
        });
      },
    },
  );
}

function confirmDeleteSection() {
  const section = state.sectionData.section;
  if (!section) return;
  openConfirm({
    title: "¿Eliminar esta sección?",
    message: `Se borrarán “${section.name}”, todos sus participantes y sus votos. Esta acción no se puede deshacer.`,
    confirmText: "Eliminar sección",
    onConfirm: async () => {
      await api(`/sections/${encodeURIComponent(section.slug)}`, { method: "DELETE" });
      closeModal();
      toast("Sección eliminada", "success");
      go("#/");
    },
  });
}

function confirmDeleteItem(itemId) {
  const item = (state.sectionData.items || []).find((entry) => entry.id === itemId);
  const section = state.sectionData.section;
  if (!item || !section) return;
  openConfirm({
    title: `¿Eliminar a ${item.name}?`,
    message: "También se borrarán los votos en los que participó. Esta acción no se puede deshacer.",
    confirmText: "Eliminar participante",
    onConfirm: async () => {
      await api(`/items/${item.id}`, { method: "DELETE" });
      closeModal();
      toast("Participante eliminado", "success");
      await reloadSection(section.slug);
    },
  });
}

// ---------------------------------------------------------------------------
// Acciones globales (delegación de eventos)
// ---------------------------------------------------------------------------

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;
  if (trigger.tagName === "A") return;
  const action = trigger.dataset.action;
  const id = trigger.dataset.id ? Number(trigger.dataset.id) : null;
  switch (action) {
    case "toggle-theme-menu":
      toggleThemeMenu();
      break;
    case "set-theme":
      applyTheme(trigger.dataset.theme);
      closeThemeMenu();
      break;
    case "open-auth":
      openAuthModal(trigger.dataset.mode || "login", "");
      break;
    case "logout":
      logout();
      break;
    case "create-section":
      startCreateSection();
      break;
    case "scroll-sections": {
      const target = $("#secciones");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    }
    case "retry-home":
      renderHome();
      break;
    case "reload-panel":
      renderPanel();
      break;
    case "react":
      if (trigger.dataset.reaction) toggleReaction(trigger.dataset.reaction);
      break;
    case "vote":
      if (id) castVote(id);
      break;
    case "next-duel":
      nextDuelNow();
      break;
    case "retry-duel":
      if (state.route.name === "section") loadDuel(state.route.slug);
      break;
    case "edit-section":
      if (state.sectionData.section) openSectionModal(state.sectionData.section);
      break;
    case "delete-section":
      confirmDeleteSection();
      break;
    case "add-item":
      if (state.route.name === "section") startAddItem();
      break;
    case "edit-item": {
      if (!id) break;
      const item = (state.sectionData.items || []).find((entry) => entry.id === id);
      if (item) openItemModal(item);
      break;
    }
    case "delete-item":
      if (id) confirmDeleteItem(id);
      break;
    default:
      break;
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest || !event.target.closest("#theme-picker")) closeThemeMenu();
});

// ---------------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------------

async function init() {
  syncThemeMeta(currentTheme());
  initCursorGlow();
  try {
    const data = await api("/auth/me");
    state.user = data.user;
  } catch {
    state.user = null;
  }
  window.addEventListener("hashchange", () => {
    render();
  });
  await render();
}

init();
