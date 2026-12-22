/* ==========================================================================
   Duelo 1v1 — frontend sin dependencias (vanilla JS)
   ========================================================================== */

const GITHUB_URL = "https://github.com/frey2526/duelo-1v1";
const POLL_MS = 10000;
const NEXT_DUEL_DELAY_MS = 1200;

const SITE_AVATAR = "/img/perfil.jpg";

// Portadas remotas de las secciones (imágenes libres de Wikimedia Commons).
// No se guardan copias en el proyecto: el navegador las carga desde su origen.
const SECTION_COVERS = {
  "personajes-ficticios":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/DRAMAtical_Murder_%2813341655504%29.jpg/960px-DRAMAtical_Murder_%2813341655504%29.jpg",
  "celebridades":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/London-Madame_Tussauds_gallery_dome.jpg/960px-London-Madame_Tussauds_gallery_dome.jpg",
  "redes-sociales":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Social_media_collection_2020s.png/960px-Social_media_collection_2020s.png",
  "aplicaciones":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Android_phones.jpg/960px-Android_phones.jpg",
  "plataformas-digitales":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/SamsungSmartTV.JPG/960px-SamsungSmartTV.JPG",
  "mejores-asesinos-en-serie":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/00_3688_Graugans_%28Anser_anser%29.jpg/960px-00_3688_Graugans_%28Anser_anser%29.jpg",
  "mejores-criminales":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Robin_shoots_with_sir_Guy_by_Louis_Rhead_1912.png/960px-Robin_shoots_with_sir_Guy_by_Louis_Rhead_1912.png",
  "mejores-asesinatos":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Vincenzo_Camuccini_-_La_morte_di_Cesare.jpg/960px-Vincenzo_Camuccini_-_La_morte_di_Cesare.jpg",
  "mejores-guerras":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Sadler,_Battle_of_Waterloo.jpg/960px-Sadler,_Battle_of_Waterloo.jpg",
  "mejores-dictadores":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/David_-_Napoleon_crossing_the_Alps_-_Malmaison1.jpg/960px-David_-_Napoleon_crossing_the_Alps_-_Malmaison1.jpg",
  "anime-waifus":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/20140118174713IMG_5618_M_-_Desucon_Frostbite_2014_-_matiast1_%28cropped%29.jpg/960px-20140118174713IMG_5618_M_-_Desucon_Frostbite_2014_-_matiast1_%28cropped%29.jpg",
  musica:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/PLNT2018_0420_175038-8769_JMM.jpg/960px-PLNT2018_0420_175038-8769_JMM.jpg",
  comida:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Eataly_Las_Vegas_-_Feb_2019_-_Sarah_Stierch_12.jpg/960px-Eataly_Las_Vegas_-_Feb_2019_-_Sarah_Stierch_12.jpg",
  "lugares-del-mundo":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Machu_Picchu%2C_Peru_%282018%29.jpg/960px-Machu_Picchu%2C_Peru_%282018%29.jpg",
  "mejores-peliculas":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Texas_Theatre_at_night.jpg/960px-Texas_Theatre_at_night.jpg",
  "mejores-series":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/1990s_Television_Set.jpg/960px-1990s_Television_Set.jpg",
  "mejores-animes":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/2018_Anifest_225.jpg/960px-2018_Anifest_225.jpg",
};

// Frases tipo meme para las portadas (solo humor, nada serio).
const SECTION_MEMES = {
  "personajes-ficticios": { es: "más reales que tú", en: "more real than you" },
  celebridades: { es: "¿quién es más guapa?", en: "who's the fairest?" },
  "redes-sociales": { es: "el algoritmo nos oye", en: "the algorithm hears us" },
  aplicaciones: { es: "actualiza o muere", en: "update or die" },
  "plataformas-digitales": { es: "¿en cuál se ve?", en: "which one streams it?" },
  "mejores-asesinos-en-serie": { es: "no lo veas de noche", en: "don't watch at night" },
  "mejores-criminales": { es: "roba escena, no carteras", en: "steal the scene, not wallets" },
  "mejores-asesinatos": { es: "historia de película", en: "history like a movie" },
  "mejores-guerras": { es: "esto no era un juego", en: "this wasn't a game" },
  "mejores-dictadores": { es: "ego nivel imperio", en: "empire-sized ego" },
  "anime-waifus": { es: "¿quién es más guapa?", en: "who's the fairest?" },
  musica: { es: "sube el volumen", en: "turn it up" },
  comida: { es: "esto no se comparte", en: "no sharing allowed" },
  "lugares-del-mundo": { es: "falta presupuesto", en: "missing the budget" },
  "mejores-peliculas": { es: "¿cuál ves mil veces?", en: "which one do you rewatch?" },
  "mejores-series": { es: "un capítulo más y duermo", en: "one more episode then sleep" },
  "mejores-animes": { es: "opening favorito, sin saltarlo", en: "favorite opening, never skipped" },
};

// Traducciones al inglés de las secciones iniciales (el contenido creado por
// la comunidad se muestra tal cual lo escribió su autor).
const SECTION_I18N = {
  "personajes-ficticios": {
    name: "Fictional characters",
    description: "The most beloved (and feared) characters from comics, anime, movies and literature.",
  },
  celebridades: {
    name: "Best celebrity",
    description: "Who's the fairest? The most iconic stars going head to head.",
  },
  "redes-sociales": {
    name: "Best social network",
    description: "Which is the best social network? The community decides.",
  },
  aplicaciones: {
    name: "Best app",
    description: "Apps we use every day, facing off one on one.",
  },
  "plataformas-digitales": {
    name: "Best digital platform",
    description: "Streaming, music, video games and more: which platform do you prefer?",
  },
  "mejores-asesinos-en-serie": {
    name: "Best serial killer",
    description: "The most famous fictional serial killers, facing off in a duel.",
  },
  "mejores-criminales": {
    name: "Best criminal",
    description: "Criminals and cases that became legends.",
  },
  "mejores-asesinatos": {
    name: "Best historical assassination",
    description: "The most remembered assassinations in history, facing off in a duel.",
  },
  "mejores-guerras": {
    name: "Best historical war",
    description: "The most studied wars and conflicts in history. Which one changed the world the most?",
  },
  "mejores-dictadores": {
    name: "Best dictator",
    description: "Historical figures who concentrated all the power. Which one left the biggest mark?",
  },
  "anime-waifus": {
    name: "Best anime waifu",
    description: "Who's the fairest? The most beloved anime waifus going head to head.",
  },
  musica: {
    name: "Best artist or band",
    description: "Artists and bands we've all sung along to at full volume.",
  },
  comida: {
    name: "Best food",
    description: "Dishes and cravings that never fail. Which one takes the crown?",
  },
  "lugares-del-mundo": {
    name: "Best place in the world",
    description: "Destinations that make you want to pack your bags and disappear for a while.",
  },
  "mejores-peliculas": {
    name: "Best movie",
    description: "Classics and hits of world cinema facing off in a duel.",
  },
  "mejores-series": {
    name: "Best TV series",
    description: "The shows that hooked you from start to finish, head to head.",
  },
  "mejores-animes": {
    name: "Best anime",
    description: "The best anime in history facing off one on one.",
  },
};

// ---------------------------------------------------------------------------
// Idioma (español / inglés): detección automática + selector manual
// ---------------------------------------------------------------------------

const LANG_STORAGE_KEY = "duelo-lang";

function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "es" || saved === "en") return saved;
  } catch {
    /* almacenamiento no disponible */
  }
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "es"];
  const first = String(candidates.find(Boolean) || "es").toLowerCase();
  return first.startsWith("en") ? "en" : "es";
}

let LANG = detectLang();

function tr(es, en) {
  return LANG === "en" ? en : es;
}

function locale() {
  return LANG === "en" ? "en-US" : "es";
}

function countText(n, esOne, esMany, enOne, enMany) {
  return LANG === "en" ? `${n} ${n === 1 ? enOne : enMany}` : `${n} ${n === 1 ? esOne : esMany}`;
}

function setLang(lang) {
  LANG = lang === "en" ? "en" : "es";
  try {
    localStorage.setItem(LANG_STORAGE_KEY, LANG);
  } catch {
    /* almacenamiento no disponible */
  }
  document.documentElement.lang = LANG;
  applyStaticTranslations();
  closeThemeMenu();
  if (modalRoot && modalRoot.innerHTML) closeModal();
  render();
}

function applyStaticTranslations() {
  document.title = tr(
    "Duelo 1v1 — Peleas de internet, decididas por la gente",
    "Duelo 1v1 — Internet fights, decided by the people",
  );
  const meta = document.querySelector('meta[name="description"]');
  if (meta) {
    meta.setAttribute(
      "content",
      tr(
        "Elige una temática, compara dos opciones y vota sin cuenta. El ranking Elo se mueve en vivo; para crear tu propia sección sí necesitas una cuenta gratis.",
        "Pick a topic, compare two options and vote without an account. The Elo ranking moves live; to create your own section you do need a free account.",
      ),
    );
  }
  const tagline = document.getElementById("footer-tagline");
  if (tagline) {
    tagline.textContent = tr(
      "Hecho a mano por gente que discute por internet. Código abierto.",
      "Handmade by people who argue on the internet. Open source.",
    );
  }
  const code = document.getElementById("footer-code");
  if (code) code.textContent = tr("Ver código en GitHub ↗", "View source on GitHub ↗");
  const credits = document.getElementById("footer-credits");
  if (credits) credits.textContent = tr("Créditos de las fotos", "Photo credits");
}

function localizedSectionName(section) {
  if (!section) return "";
  const i18n = LANG === "en" ? SECTION_I18N[section.slug] : null;
  return (i18n && i18n.name) || section.name || "";
}

function localizedSectionDescription(section) {
  if (!section) return "";
  const i18n = LANG === "en" ? SECTION_I18N[section.slug] : null;
  return (i18n && i18n.description) || section.description || "";
}

function localizedSectionNameBySlug(slug, fallbackName) {
  const i18n = LANG === "en" && slug ? SECTION_I18N[slug] : null;
  return (i18n && i18n.name) || fallbackName || "";
}

function sectionMeme(section) {
  const entry = section && SECTION_MEMES[section.slug];
  if (entry && typeof entry === "object") return entry[LANG] || entry.es;
  return tr("puro meme", "pure meme");
}

function sectionCover(section) {
  return (section && SECTION_COVERS[section.slug]) || "";
}

const SEARCH_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
  <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
</svg>`;

const SECTION_EMOJIS = ["📚", "🎬", "🎵", "🎮", "🍕", "🌍", "⚽", "🎨", "🔬", "💡", "📱", "🧩"];
const ITEM_EMOJIS = ["📚", "🎬", "🎵", "🎮", "🍕", "🌍", "⚽", "🎨", "⭐", "💡"];

const THEME_STORAGE_KEY = "duelo-theme-v3";
const THEMES = [
  { id: "grafito", label: "Grafito", labelEn: "Graphite", bg: "#0f1419", sw1: "#0f1419", sw2: "#2dd4bf" },
  { id: "tokyo-night", label: "Tokyo Night", bg: "#1a1b26", sw1: "#1a1b26", sw2: "#bb9af7" },
  { id: "papel", label: "Papel", labelEn: "Paper", bg: "#f4f2ec", sw1: "#f4f2ec", sw2: "#1f5d48" },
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
  tournament: null,
  fullscreenDuel: false,
  voting: false,
  reacting: false,
  reactions: [],
  rankMoves: {},
  rankingQuery: "",
  leaderboard: { sort: "votes", items: [], showAll: false },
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
  return Math.round(n).toLocaleString(locale());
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
  if (secs < 60) return tr("hace un momento", "just now");
  const mins = Math.floor(secs / 60);
  if (mins < 60) return tr(`hace ${mins} min`, `${mins} min ago`);
  const hours = Math.floor(mins / 60);
  if (hours < 24) return tr(`hace ${hours} h`, `${hours} h ago`);
  const days = Math.floor(hours / 24);
  if (days < 30) return tr(`hace ${days} d`, `${days} d ago`);
  return date.toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" });
}

function avatarHtml(item, sizeClass = "") {
  const emoji = item.emoji ? esc(item.emoji) : "";
  const fallback = emoji || esc(initials(item.name));
  const img = item.image_url
    ? `<img src="${esc(item.image_url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
    : "";
  return (
    `<span class="avatar ${sizeClass}" style="--hue:${hashHue(item.name)}" aria-hidden="true">` +
    img +
    `<span class="avatar-fallback">${fallback}</span></span>`
  );
}

function isVectorLogoUrl(url) {
  return Boolean(url && /\.svg(?:[?#]|$)/i.test(url));
}

function duelPhotoHtml(item) {
  const emoji = item.emoji ? esc(item.emoji) : "";
  const fallback = emoji || esc(initials(item.name));
  const logoClass = isVectorLogoUrl(item.image_url) ? " is-logo" : "";
  const img = item.image_url
    ? `<img src="${esc(item.image_url)}" alt="${esc(item.name)}" referrerpolicy="no-referrer" onerror="this.remove()" />`
    : "";
  return (
    `<span class="duel-photo${logoClass}" style="--hue:${hashHue(item.name)}">` +
    `<span class="duel-photo-fallback" aria-hidden="true">${fallback}</span>` +
    img +
    `</span>`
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
  const options = {
    method,
    credentials: "same-origin",
    headers: { "Accept-Language": LANG === "en" ? "en" : "es" },
  };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error(
      tr(
        "No se pudo conectar con el servidor. Revisa tu conexión.",
        "Could not connect to the server. Check your connection.",
      ),
    );
  }
  if (response.status === 204) return null;
  let data = null;
  try {
    data = await response.json();
  } catch {
    /* respuesta sin JSON */
  }
  if (!response.ok) {
    let message = tr("Algo salió mal. Inténtalo de nuevo.", "Something went wrong. Please try again.");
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
    button.textContent = label || tr("Un momento…", "One moment…");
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

function themeLabel(theme) {
  return LANG === "en" ? theme.labelEn || theme.label : theme.label;
}

function updateThemeUi() {
  if (!document.body) return;
  const theme = currentTheme();
  const labelText = themeLabel(theme);
  const swatch = $(".theme-btn .theme-swatch");
  if (swatch) {
    swatch.style.setProperty("--sw1", theme.sw1);
    swatch.style.setProperty("--sw2", theme.sw2);
  }
  const label = $(".theme-btn .theme-label");
  if (label) label.textContent = labelText;
  const button = $(".theme-btn");
  if (button) {
    button.setAttribute(
      "aria-label",
      tr(`Cambiar tema de color (actual: ${labelText})`, `Change color theme (current: ${labelText})`),
    );
    button.title = tr("Cambiar tema de color (tecla T)", "Change color theme (T key)");
  }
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
  const activeLabel = themeLabel(active);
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
        <span class="theme-option-name">${esc(themeLabel(theme))}</span>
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
        aria-label="${esc(tr(`Cambiar tema de color (actual: ${activeLabel})`, `Change color theme (current: ${activeLabel})`))}"
        title="${esc(tr("Cambiar tema de color (tecla T)", "Change color theme (T key)"))}"
      >
        <span class="theme-swatch" style="--sw1:${active.sw1};--sw2:${active.sw2}" aria-hidden="true"></span>
        <span class="theme-label">${esc(activeLabel)}</span>
        <span class="theme-caret" aria-hidden="true">▾</span>
      </button>
      <div class="theme-menu" role="listbox" aria-label="${esc(tr("Temas de color", "Color themes"))}" hidden>${options}</div>
    </div>`;
}

function langButtonHtml() {
  const next = LANG === "en" ? "ES" : "EN";
  const title = tr("Cambiar idioma a inglés", "Cambiar idioma a español");
  const aria = tr(
    `Cambiar idioma (actual: español, pasar a inglés)`,
    `Change language (current: English, switch to Spanish)`,
  );
  return `<button
      class="theme-btn lang-btn"
      type="button"
      data-action="toggle-lang"
      title="${esc(title)}"
      aria-label="${esc(aria)}"
    >
      <span class="lang-globe" aria-hidden="true">🌐</span>
      <span class="lang-label">${next}</span>
    </button>`;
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
         <button class="icon-btn" type="button" data-action="logout" title="${esc(tr("Cerrar sesión", "Log out"))}" aria-label="${esc(tr("Cerrar sesión", "Log out"))}">✕</button>
       </div>`
    : `<button class="btn btn-primary btn-sm" type="button" data-action="open-auth" data-mode="login">${esc(tr("Entrar", "Log in"))}</button>`;
  header.innerHTML = `
    <div class="header-inner">
      <a class="brand" href="#/" aria-label="${esc(tr("Duelo 1v1, ir al inicio", "Duelo 1v1, go to home"))}">
        <span class="brand-mark"><img src="${SITE_AVATAR}" alt="" width="32" height="32" /></span>
        <span class="brand-text">${esc(tr("Duelo", "Duelo"))}<span class="brand-accent"> 1v1</span></span>
      </a>
      ${themePickerHtml()}
      ${langButtonHtml()}
      <nav class="main-nav" aria-label="${esc(tr("Navegación principal", "Main navigation"))}">
        <a class="nav-link ${activeHome}" href="#/">${esc(tr("Inicio", "Home"))}</a>
        <button class="nav-link" type="button" data-action="create-section">${esc(tr("Crear sección", "Create section"))}</button>
        <a class="nav-link ${activePanel}" href="#/panel">${esc(tr("Panel", "Dashboard"))}</a>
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
  state.tournament = null;
  state.fullscreenDuel = false;
  document.body.classList.remove("is-duel-fullscreen");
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
  toast(tr("Sesión cerrada", "Logged out"), "info");
  if (state.route.name === "panel") go("#/");
  else await render();
}

// ---------------------------------------------------------------------------
// Inicio
// ---------------------------------------------------------------------------

function homeShellHtml() {
  const heroPhotos = ["personajes-ficticios", "mejores-criminales", "redes-sociales"];
  const hasHeroPhotos = heroPhotos.some((slug) => SECTION_COVERS[slug]);
  const heading = LANG === "en"
    ? `Internet fights.<br /><span class="marker">You decide</span><br />who wins.`
    : `Peleas de internet.<br /><span class="marker">Tú decides</span><br />quién gana.`;
  return `
    <section class="hero">
      <div class="hero-copy">
        <span class="tape-note">${esc(tr("votar no necesita cuenta ✌", "voting needs no account ✌"))}</span>
        <h1>${heading}</h1>
        <p class="hero-text">${esc(tr(
          "Elige una temática, mira dos opciones y toca la que más te guste. Sin registro para votar, sin algoritmo raro y sin vueltas: tu clic mueve el ranking Elo en vivo.",
          "Pick a topic, look at two options and tap the one you like best. No sign-up to vote, no weird algorithm and no hassle: your click moves the live Elo ranking.",
        ))}</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" type="button" data-action="scroll-sections">${esc(tr("Ver las peleas", "See the fights"))}</button>
          <button class="btn btn-ghost btn-lg" type="button" data-action="create-section">${esc(tr("Crear mi sección", "Create my section"))}</button>
        </div>
        <p class="hero-note"><span class="hand">${esc(tr("Para votar:", "To vote:"))}</span> ${esc(tr("cero cuenta, cero excusas.", "zero account, zero excuses."))} <span class="hand">${esc(tr("Para crear una sección:", "To create a section:"))}</span> ${esc(tr("sí te pedimos cuenta (así evitamos el spam).", "we do ask for an account (that's how we avoid spam)."))}</p>
      </div>
      <aside class="hero-collage" aria-label="${esc(tr("Cómo funciona", "How it works"))}">
        ${
          hasHeroPhotos
            ? `<figure class="polaroid pol-1">
          <img src="${SECTION_COVERS["personajes-ficticios"]}" alt="${esc(tr("Personajes de ficción en un cosplay", "Fictional characters in cosplay"))}" referrerpolicy="no-referrer" onerror="this.closest('.polaroid').remove()" />
          <figcaption>${esc(tr("esto es serio (mentira)", "this is serious (not really)"))}</figcaption>
        </figure>
        <figure class="polaroid pol-2">
          <img src="${SECTION_COVERS["mejores-criminales"]}" alt="${esc(tr("Ilustración de Robin Hood", "Illustration of Robin Hood"))}" referrerpolicy="no-referrer" onerror="this.closest('.polaroid').remove()" />
          <figcaption>${esc(tr("vota y ya", "just vote"))}</figcaption>
        </figure>
        <figure class="polaroid pol-3">
          <img src="${SECTION_COVERS["redes-sociales"]}" alt="${esc(tr("Colección de redes sociales", "Social media collection"))}" referrerpolicy="no-referrer" onerror="this.closest('.polaroid').remove()" />
          <figcaption>${esc(tr("sin vueltas", "no hassle"))}</figcaption>
        </figure>`
            : ""
        }
        <div class="sticky-note">
          <b class="sticky-title">${esc(tr("Cómo va la cosa", "How it works"))}</b>
          <ol class="sticky-steps">
            <li>${esc(tr("Elige una pelea de abajo.", "Pick a fight below."))}</li>
            <li>${esc(tr("Toca la opción que más te gusta.", "Tap the option you like best."))} <b>${esc(tr("Sin cuenta.", "No account."))}</b></li>
            <li>${esc(tr("Mira cómo el ranking se acomoda solito.", "Watch the ranking sort itself out."))}</li>
          </ol>
          <span class="sticky-sign">${esc(tr("— la comunidad", "— the community"))}</span>
        </div>
      </aside>
    </section>
    <div class="stats-strip" id="stats-strip">
      <div class="stat-pill"><b>—</b><span>${esc(tr("secciones", "sections"))}</span></div>
      <div class="stat-pill"><b>—</b><span>${esc(tr("participantes", "contestants"))}</span></div>
      <div class="stat-pill"><b>—</b><span>${esc(tr("votos emitidos", "votes cast"))}</span></div>
    </div>
    <section class="sections-block" id="secciones">
      <div class="block-head">
        <div>
          <h2>${esc(tr("Elige tu pelea", "Pick your fight"))} <span class="scribble">${esc(tr("de hoy", "for today"))}</span></h2>
          <p class="block-sub">${esc(tr(
            "Cada tarjeta es una sección. Entra, compara dos participantes y vota por el que más te guste. El ranking se mueve solito con cada voto.",
            "Each card is a section. Go in, compare two contestants and vote for your favorite. The ranking moves on its own with every vote.",
          ))}</p>
        </div>
        <div class="search-wrap">
          <span class="search-ico">${SEARCH_ICON}</span>
          <input class="input search-input" id="section-search" type="search" placeholder="${esc(tr("Buscar secciones…", "Search sections…"))}" autocomplete="off" aria-label="${esc(tr("Buscar secciones", "Search sections"))}" />
        </div>
      </div>
      <div class="sections-grid" id="sections-grid">
        ${Array.from({ length: 6 }).map(() => `<div class="skeleton skeleton-card"></div>`).join("")}
      </div>
    </section>
    <section class="global-ranking-block" id="ranking-global" aria-label="${esc(tr("Calificaciones generales de todas las batallas", "Overall ratings from all battles"))}">
      <div class="block-head lb-head">
        <div>
          <h2>${esc(tr("Calificaciones generales", "Overall ratings"))} <span class="scribble">${esc(tr("de todo", "of everything"))}</span></h2>
          <p class="block-sub">${esc(tr(
            "Todos los participantes de todas las secciones juntos, ordenados de lo más votado a lo menos votado.",
            "Every contestant from every section together, sorted from most voted to least voted.",
          ))}</p>
        </div>
        <div class="lb-controls" role="group" aria-label="${esc(tr("Ordenar calificaciones", "Sort ratings"))}">
          <button class="lb-sort is-active" type="button" data-action="leaderboard-sort" data-sort="votes">${esc(tr("Más votados", "Most voted"))}</button>
          <button class="lb-sort" type="button" data-action="leaderboard-sort" data-sort="elo">${esc(tr("Mayor Elo", "Highest Elo"))}</button>
        </div>
      </div>
      <div class="panel lb-panel" id="global-leaderboard">
        <div class="skeleton" style="min-height:220px"></div>
      </div>
    </section>`;
}

async function loadLeaderboard(sort = state.leaderboard.sort) {
  const token = state.sectionLoadToken;
  const nextSort = sort === "elo" ? "elo" : "votes";
  state.leaderboard.sort = nextSort;
  $$("[data-action='leaderboard-sort']").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.sort === nextSort);
  });
  try {
    const data = await api(`/leaderboard?sort=${encodeURIComponent(nextSort)}&limit=100`);
    if (token !== state.sectionLoadToken || state.route.name !== "home") return;
    state.leaderboard.items = data.items || [];
    renderGlobalLeaderboard();
  } catch (err) {
    if (token !== state.sectionLoadToken || state.route.name !== "home") return;
    const box = $("#global-leaderboard");
    if (box) {
      box.innerHTML = `<div class="empty-state">
        <h3>${esc(tr("No se pudieron cargar las calificaciones", "Could not load the ratings"))}</h3>
        <p>${esc(err.message)}</p>
      </div>`;
    }
  }
}

function renderGlobalLeaderboard() {
  const box = $("#global-leaderboard");
  if (!box) return;
  const items = state.leaderboard.items || [];
  if (!items.length) {
    box.innerHTML = `<div class="empty-state">
      <h3>${esc(tr("Aún no hay participantes clasificados", "No ranked contestants yet"))}</h3>
      <p>${esc(tr("En cuanto haya duelos y votos, aparecerán aquí ordenados de lo más votado a lo menos votado.", "As soon as there are duels and votes, they'll show up here sorted from most voted to least voted."))}</p>
    </div>`;
    return;
  }
  const limit = state.leaderboard.showAll ? items.length : 18;
  const visible = items.slice(0, limit);
  const maxDuels = Math.max(1, ...items.map((item) => Number(item.total_duels ?? (item.wins + item.losses)) || 0));

  const rowsHtml = visible
    .map((item, idx) => {
      const rank = idx + 1;
      const totalDuels = Number(item.total_duels ?? (item.wins + item.losses)) || 0;
      const winPct = totalDuels > 0 ? Math.round((item.wins / totalDuels) * 100) : 0;
      const barPct =
        state.leaderboard.sort === "votes"
          ? Math.round((totalDuels / maxDuels) * 100)
          : winPct;
      const duelsLabel = countText(totalDuels, "duelo", "duelos", "duel", "duels");
      const sectionLabel = localizedSectionNameBySlug(item.section_slug, item.section_name);
      return `<li class="lb-row">
        <span class="rank-num ${rank <= 3 ? "top" + rank : ""}">${rank}</span>
        ${avatarHtml(item, "avatar-sm")}
        <div class="lb-main">
          <div class="lb-title-line">
            <a class="lb-name" href="#/s/${encodeURIComponent(item.section_slug)}">${esc(item.name)}</a>
            <a class="lb-section-tag" href="#/s/${encodeURIComponent(item.section_slug)}">${esc(sectionLabel)}</a>
          </div>
          <div class="lb-bar-wrap" title="${esc(tr(`${winPct}% de victorias`, `${winPct}% win rate`))}">
            <span class="lb-bar"><i style="width:${barPct}%"></i></span>
            <span class="lb-meta">${duelsLabel} · ${item.wins}V · ${item.losses}D (${winPct}%)</span>
          </div>
        </div>
        <div class="lb-score">
          <b>${fmtNum(item.elo)}</b>
          <span>Elo</span>
        </div>
      </li>`;
    })
    .join("");

  const toggleBtn =
    items.length > 18
      ? `<div class="lb-more">
           <button class="btn btn-ghost btn-sm" type="button" data-action="leaderboard-toggle">
             ${esc(state.leaderboard.showAll ? tr("Mostrar menos", "Show less") : tr(`Ver todos (${items.length})`, `Show all (${items.length})`))}
           </button>
         </div>`
      : "";

  box.innerHTML = `<ol class="lb-list">${rowsHtml}</ol>${toggleBtn}`;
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
    await loadLeaderboard(state.leaderboard.sort);
  } catch (err) {
    if (token !== state.sectionLoadToken || state.route.name !== "home") return;
    const grid = $("#sections-grid");
    if (grid) {
      grid.innerHTML = `<div class="panel error-panel grid-empty">
        <h3>${esc(tr("No se pudieron cargar las secciones", "Could not load the sections"))}</h3>
        <p>${esc(err.message)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-action="retry-home">${esc(tr("Reintentar", "Retry"))}</button>
      </div>`;
    }
  }
}

function renderStatsStrip() {
  const el = $("#stats-strip");
  if (!el || !state.totals) return;
  const t = state.totals;
  el.innerHTML = `
    <div class="stat-pill"><b>${fmtNum(t.sections)}</b><span>${esc(tr(t.sections === 1 ? "sección" : "secciones", t.sections === 1 ? "section" : "sections"))}</span></div>
    <div class="stat-pill"><b>${fmtNum(t.items)}</b><span>${esc(tr(t.items === 1 ? "participante" : "participantes", t.items === 1 ? "contestant" : "contestants"))}</span></div>
    <div class="stat-pill"><b>${fmtNum(t.votes)}</b><span>${esc(tr(t.votes === 1 ? "voto emitido" : "votos emitidos", t.votes === 1 ? "vote cast" : "votes cast"))}</span></div>`;
}

function sectionCardHtml(section) {
  const cover = sectionCover(section);
  const leader = section.vote_count > 0 && section.top_name
    ? `<span class="leader-badge"><span class="leader-k">${esc(tr("Va ganando", "Currently leading"))}</span> ${section.top_emoji ? esc(section.top_emoji) + " " : ""}${esc(section.top_name)}</span>`
    : `<span class="leader-badge muted">${esc(tr("Aún sin votos", "No votes yet"))}</span>`;
  const votesLabel = countText(section.vote_count, "voto", "votos", "vote", "votes");
  const reactionsLabel = section.reaction_count
    ? ` · ${countText(section.reaction_count, "reacción", "reacciones", "reaction", "reactions")}`
    : "";
  const countLabel = countText(section.item_count, "participante", "participantes", "contestant", "contestants");
  return `<a class="section-card" href="#/s/${encodeURIComponent(section.slug)}">
    <span class="section-cover" style="--hue:${hashHue(section.name)}" aria-hidden="true">
      ${sectionGlyph(section, "cover-glyph")}
      ${cover ? `<img src="${esc(cover)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()" />` : ""}
      <span class="section-meme">${esc(sectionMeme(section))}</span>
      <span class="section-count">${countLabel}</span>
    </span>
    <span class="section-card-body">
      <h3 class="section-name">${esc(localizedSectionName(section))}</h3>
      <p class="section-desc">${esc(localizedSectionDescription(section) || tr("Sin descripción.", "No description."))}</p>
      <span class="section-card-foot">
        ${leader}
        <span class="vote-count">${votesLabel}${reactionsLabel}</span>
      </span>
    </span>
  </a>`;
}

function renderSectionsGrid() {
  const grid = $("#sections-grid");
  if (!grid) return;
  const query = state.sectionQuery.trim();
  const lower = query.toLowerCase();
  const list = lower
    ? state.sections.filter((section) =>
        `${localizedSectionName(section)} ${localizedSectionDescription(section)} ${section.name} ${section.description || ""}`
          .toLowerCase()
          .includes(lower),
      )
    : state.sections;

  if (!state.sections.length) {
    grid.innerHTML = `<div class="panel empty-state grid-empty">
      <h3>${esc(tr("Acá todavía no hay peleas", "No fights here yet"))}</h3>
      <p>${esc(tr("La comunidad todavía no ha armado ninguna sección. Sé la primera persona en proponer una: anime, comida, memes, fútbol, lo que sea.", "The community hasn't set up any section yet. Be the first to propose one: anime, food, memes, soccer, whatever you like."))}</p>
      <button class="btn btn-primary" type="button" data-action="create-section">${esc(tr("Crear la primera sección", "Create the first section"))}</button>
    </div>`;
    return;
  }

  if (!list.length) {
    grid.innerHTML = `<div class="panel empty-state grid-empty">
      <h3>${esc(tr("Sin coincidencias", "No matches"))}</h3>
      <p>${esc(tr(`Ninguna sección coincide con “${query}”. Prueba con otra palabra o crea tu propia sección.`, `No section matches “${query}”. Try another word or create your own section.`))}</p>
    </div>`;
    return;
  }

  const createCard = `<button class="section-card create-card" type="button" data-action="create-section">
    <span class="create-plus" aria-hidden="true">＋</span>
    <span class="create-label">${esc(tr("Crear nueva sección", "Create new section"))}</span>
    <small>${esc(tr("pide cuenta, prometemos que es rápido", "needs an account, promise it's quick"))}</small>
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
    <a class="back-link" href="#/">${esc(tr("← Todas las secciones", "← All sections"))}</a>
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
    startTournament(state.sectionData.items, { enterFullscreen: (state.sectionData.items || []).length >= 2 });
  } catch (err) {
    if (token !== state.sectionLoadToken || state.route.name !== "section") return;
    app.innerHTML = `<div class="section-page">
      <a class="back-link" href="#/">${esc(tr("← Todas las secciones", "← All sections"))}</a>
      <div class="panel empty-state">
        <h2>${esc(err.status === 404 ? tr("Sección no encontrada", "Section not found") : tr("No se pudo cargar la sección", "Could not load the section"))}</h2>
        <p>${esc(err.message)}</p>
        <a class="btn btn-primary" href="#/">${esc(tr("Volver al inicio", "Back to home"))}</a>
      </div>
    </div>`;
  }
}

function renderSectionShell() {
  const { section } = state.sectionData;
  const app = $("#app");
  const canEditSection = Boolean(state.user && section.created_by === state.user.id);
  const cover = sectionCover(section);
  const visual = cover
    ? `<figure class="section-cover-card">
        <span class="cover-fallback" aria-hidden="true">${sectionGlyph(section, "big")}</span>
        <img src="${esc(cover)}" alt="${esc(tr(`Portada de ${localizedSectionName(section)}`, `Cover of ${localizedSectionName(section)}`))}" referrerpolicy="no-referrer" onerror="this.remove()" />
        <figcaption>${esc(sectionMeme(section))}</figcaption>
      </figure>`
    : sectionGlyph(section, "big");
  const sectionTitle = localizedSectionName(section);
  const sectionDescription = localizedSectionDescription(section);
  app.innerHTML = `<div class="section-page">
    <a class="back-link" href="#/">${esc(tr("← Volver a las peleas", "← Back to the fights"))}</a>
    <header class="section-head">
      <div class="section-title-wrap">
        ${visual}
        <div>
          <h1>${esc(sectionTitle)}</h1>
          <p class="section-desc">${esc(sectionDescription || tr("Sin descripción.", "No description."))}</p>
          <div class="meta-row">
            <span class="chip"><span id="sec-items-count">${section.item_count}</span>&nbsp;${esc(tr(section.item_count === 1 ? "participante" : "participantes", section.item_count === 1 ? "contestant" : "contestants"))}</span>
            <span class="chip"><span id="sec-votes-count">${section.vote_count}</span>&nbsp;${esc(tr(section.vote_count === 1 ? "voto" : "votos", section.vote_count === 1 ? "vote" : "votes"))}</span>
            <span class="chip">${section.created_by ? esc(tr(`Creada por ${section.creator_name}`, `Created by ${section.creator_name}`)) : esc(tr("Sección de la comunidad", "Community section"))}</span>
          </div>
          <div class="reactions-row">
            <span class="reactions-label">${esc(tr("¿te gusta? deja tu reacción", "like it? leave a reaction"))}</span>
            <div class="reactions-bar" id="reactions-bar" role="group" aria-label="${esc(tr("Reacciones a esta sección", "Reactions to this section"))}"></div>
          </div>
        </div>
      </div>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="add-item" title="${esc(tr("Agregar participantes requiere una cuenta gratis", "Adding contestants requires a free account"))}">＋ ${esc(tr("Agregar participante", "Add contestant"))}</button>
        ${canEditSection ? `<button class="btn btn-ghost btn-sm" type="button" data-action="edit-section">${esc(tr("Editar", "Edit"))}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="delete-section">${esc(tr("Eliminar", "Delete"))}</button>` : ""}
      </div>
    </header>
    <div class="section-layout">
      <section class="arena-col" aria-label="${esc(tr("Enfrentamiento", "Head-to-head"))}">
        <div class="panel arena-panel" id="arena-panel">
          <div class="arena-top" id="arena-top">
            <div class="arena-heading">
              <h2>${esc(tr("El duelo", "The duel"))}</h2>
              <span id="arena-subtitle">${esc(tr("Torneo por eliminación directa · Toca una tarjeta para votar.", "Single-elimination tournament · Tap a card to vote."))}</span>
            </div>
            <div class="arena-controls">
              <button class="btn btn-ghost btn-sm" type="button" data-action="restart-tournament" title="${esc(tr("Barajar y empezar un torneo nuevo", "Shuffle and start a new tournament"))}">↻ ${esc(tr("Nuevo torneo", "New tournament"))}</button>
              <button class="btn btn-primary btn-sm" type="button" data-action="enter-fullscreen">⛶ ${esc(tr("Pantalla completa", "Fullscreen"))}</button>
            </div>
          </div>
          <div id="arena" class="arena-body"></div>
        </div>
      </section>
      <aside class="ranking-col" aria-label="${esc(tr("Ranking en vivo", "Live ranking"))}">
        <div class="panel ranking-panel">
          <div class="panel-head">
            <h2>${esc(tr("Ranking en vivo", "Live ranking"))}</h2>
            <span class="live-dot">${esc(tr("En vivo", "Live"))}</span>
          </div>
          <input class="input input-sm ranking-search" id="ranking-search" type="search" placeholder="${esc(tr("Filtrar participantes…", "Filter contestants…"))}" autocomplete="off" aria-label="${esc(tr("Filtrar participantes", "Filter contestants"))}" />
          <ol class="ranking-list" id="ranking-list"></ol>
          <p class="ranking-note">${esc(tr("El orden se actualiza solo mientras la gente vota. Los más votados suben.", "The order updates on its own while people vote. The most voted move up."))}</p>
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
        ? `, ${count} ${tr(count === 1 ? "reacción" : "reacciones", count === 1 ? "reaction" : "reactions")}`
        : "";
      return `<button
        class="reaction-btn ${reacted ? "is-active" : ""}"
        type="button"
        data-action="react"
        data-reaction="${esc(reaction)}"
        aria-pressed="${reacted ? "true" : "false"}"
        aria-label="${esc(tr(`Reaccionar con ${reaction}${countLabel}`, `React with ${reaction}${countLabel}`))}"
        title="${esc(tr(`Reaccionar con ${reaction}`, `React with ${reaction}`))}"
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

function shuffleList(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function roundLabel(pairCount, roundNum, hadBye) {
  if (!hadBye) {
    if (pairCount === 1) return tr("Final", "Final");
    if (pairCount === 2) return tr("Semifinales", "Semifinals");
    if (pairCount === 4) return tr("Cuartos de final", "Quarterfinals");
    if (pairCount === 8) return tr("Octavos de final", "Round of 16");
  }
  return tr(`Ronda ${roundNum}`, `Round ${roundNum}`);
}

function buildRound(contestants, roundNum) {
  const pairs = [];
  const winners = [];
  for (let i = 0; i + 1 < contestants.length; i += 2) {
    pairs.push([contestants[i], contestants[i + 1]]);
  }
  const hadBye = contestants.length % 2 === 1;
  if (hadBye) {
    winners.push(contestants[contestants.length - 1]);
  }
  return {
    round: roundNum,
    label: roundLabel(pairs.length, roundNum, hadBye),
    pairs,
    matchIndex: 0,
    winners,
    totalContestants: contestants.length,
    champion: null,
  };
}

function setFullscreenDuel(enabled) {
  state.fullscreenDuel = Boolean(enabled);
  document.body.classList.toggle("is-duel-fullscreen", state.fullscreenDuel);
  const panel = $("#arena-panel");
  if (panel) panel.classList.toggle("is-fullscreen", state.fullscreenDuel);
}

function startTournament(items, { enterFullscreen = false } = {}) {
  clearTimeout(state.advanceTimer);
  state.advanceTimer = null;
  state.result = null;
  state.duelError = null;
  state.duelLoading = false;
  if (!items || items.length < 2) {
    state.tournament = null;
    state.duel = null;
    state.duelError = { status: 404, message: tr("Se necesitan al menos 2 participantes para iniciar el torneo.", "At least 2 contestants are needed to start the tournament.") };
    setFullscreenDuel(false);
    renderArena();
    return;
  }
  const shuffled = shuffleList(items);
  const firstRound = buildRound(shuffled, 1);
  state.tournament = firstRound;
  state.duel = { left: firstRound.pairs[0][0], right: firstRound.pairs[0][1] };
  if (enterFullscreen) setFullscreenDuel(true);
  renderArena();
}

function syncTournamentItems(freshItems) {
  if (!state.tournament || !Array.isArray(freshItems)) return;
  const byId = new Map(freshItems.map((it) => [it.id, it]));
  state.tournament.pairs = state.tournament.pairs.map(([a, b]) => [byId.get(a.id) || a, byId.get(b.id) || b]);
  state.tournament.winners = state.tournament.winners.map((w) => byId.get(w.id) || w);
  if (state.tournament.champion) {
    state.tournament.champion = byId.get(state.tournament.champion.id) || state.tournament.champion;
  }
}

async function loadDuel(slug) {
  startTournament(state.sectionData.items || [], { enterFullscreen: state.fullscreenDuel });
}

function renderArena() {
  const arena = $("#arena");
  if (!arena) return;
  const panel = $("#arena-panel");
  if (panel) panel.classList.toggle("is-fullscreen", state.fullscreenDuel);
  document.body.classList.toggle("is-duel-fullscreen", state.fullscreenDuel);

  const section = state.sectionData.section;
  const t = state.tournament;
  const progressText = t
    ? t.champion
      ? tr("Torneo finalizado · Campeón", "Tournament finished · Champion")
      : tr(`${t.label} · Duelo ${t.matchIndex + 1} de ${t.pairs.length}`, `${t.label} · Duel ${t.matchIndex + 1} of ${t.pairs.length}`)
    : tr("El duelo", "The duel");

  const topEl = $("#arena-top");
  if (topEl) {
    if (state.fullscreenDuel) {
      topEl.innerHTML = `<div class="fs-bar">
        <div class="fs-bar-left">
          <button class="btn btn-ghost btn-sm" type="button" data-action="exit-fullscreen">${esc(tr("← Ver ranking", "← View ranking"))}</button>
          <span class="fs-section-name">${esc(section ? localizedSectionName(section) : "Duelo 1v1")}</span>
        </div>
        <span class="fs-progress-pill">${esc(progressText)}</span>
        <div class="fs-bar-right">
          <button class="btn btn-ghost btn-sm" type="button" data-action="restart-tournament">↻ ${esc(tr("Nuevo torneo", "New tournament"))}</button>
          <a class="btn btn-ghost btn-sm" href="#/">${esc(tr("Inicio", "Home"))}</a>
        </div>
      </div>`;
    } else {
      topEl.innerHTML = `<div class="arena-heading">
          <h2>${esc(progressText)}</h2>
          <span>${esc(tr("Avanzan los ganadores de cada ronda hasta coronar a uno.", "Winners from each round advance until one is crowned."))}</span>
        </div>
        <div class="arena-controls">
          <button class="btn btn-ghost btn-sm" type="button" data-action="restart-tournament" title="${esc(tr("Barajar y empezar un torneo nuevo", "Shuffle and start a new tournament"))}">↻ ${esc(tr("Nuevo torneo", "New tournament"))}</button>
          ${(state.sectionData.items || []).length >= 2 ? `<button class="btn btn-primary btn-sm" type="button" data-action="enter-fullscreen">⛶ ${esc(tr("Pantalla completa", "Fullscreen"))}</button>` : ""}
        </div>`;
    }
  }

  if (state.duelLoading && !state.duel) {
    arena.innerHTML = `<div class="arena-loading"><div class="skeleton"></div><div class="skeleton"></div></div>`;
    return;
  }

  if (t && t.champion) {
    const champ = t.champion;
    arena.innerHTML = `<div class="champion-stage">
      <span class="champion-badge">🏆 ${esc(tr("Campeón del torneo", "Tournament champion"))}</span>
      <div class="champion-card">
        ${duelPhotoHtml(champ)}
        <div class="champion-info">
          <h3>${esc(champ.name)}</h3>
          ${champ.description ? `<p>${esc(champ.description)}</p>` : ""}
          <span class="duel-elo">Elo ${fmtNum(champ.elo)} · ${champ.wins}${esc(tr("V", "W"))} · ${champ.losses}${esc(tr("D", "L"))}</span>
        </div>
      </div>
      <div class="champion-actions">
        <button class="btn btn-primary" type="button" data-action="restart-tournament">↻ ${esc(tr("Jugar otro torneo", "Play another tournament"))}</button>
        <button class="btn btn-ghost" type="button" data-action="exit-fullscreen">${esc(tr("Ver ranking completo", "View full ranking"))}</button>
      </div>
    </div>`;
    return;
  }

  if (!state.duel) {
    const err = state.duelError;
    const isMissing = err && err.status === 404;
    arena.innerHTML = `<div class="empty-state">
      <h3>${esc(isMissing ? tr("Faltan participantes", "Missing contestants") : tr("No se pudo cargar el duelo", "Could not load the duel"))}</h3>
      <p>${esc(err ? err.message : tr("No hay ningún duelo disponible ahora mismo.", "There is no duel available right now."))}${isMissing ? esc(tr(" Esta sección necesita al menos dos participantes para armar el duelo: agrega un par (para eso sí hace falta cuenta).", " This section needs at least two contestants to set up the duel: add a couple (that part does require an account).")) : ""}</p>
      <div class="locked-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="add-item">＋ ${esc(tr("Agregar participante", "Add contestant"))}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="retry-duel">${esc(tr("Reintentar", "Retry"))}</button>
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
        ? `<span class="vote-tag">${esc(tr("Tu voto", "Your vote"))}</span>`
        : `<span class="lose-tag">${esc(tr("Perdió", "Lost"))}</span>`
      : "";
    return `<button class="${classes}" type="button" data-action="vote" data-id="${item.id}" ${locked ? "disabled" : ""} aria-label="${esc(tr(`Votar por ${item.name}`, `Vote for ${item.name}`))}">
      <span class="option-tag">${esc(side === "left" ? tr("Opción A", "Option A") : tr("Opción B", "Option B"))}</span>
      ${tags}
      ${duelPhotoHtml(item)}
      <span class="duel-info">
        <span class="duel-name">${esc(item.name)}</span>
        ${item.description ? `<span class="duel-desc">${esc(item.description)}</span>` : ""}
        <span class="duel-elo">Elo ${fmtNum(item.elo)} · ${item.wins}${esc(tr("V", "W"))} · ${item.losses}${esc(tr("D", "L"))}</span>
      </span>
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
        <span class="outcome-title">${LANG === "en"
          ? `<b>${esc(result.winner.name)}</b> wins this duel`
          : `<b>${esc(result.winner.name)}</b> gana este duelo`}</span>
        <span class="elo-delta ${delta >= 0 ? "up" : "down"}">${deltaText} Elo</span>
      </div>
      <div class="outcome-bar-wrap" title="${esc(tr("Porcentaje de votos en enfrentamientos directos entre estos dos participantes", "Share of votes in head-to-head matches between these two contestants"))}">
        <div class="outcome-bar"><span class="bar-winner" style="width:${winnerPercent}%"></span></div>
        <div class="outcome-legend">
          <span>${esc(result.winner.name)} · ${winnerPercent}%</span>
          <span>${esc(result.loser.name)} · ${loserPercent}%</span>
        </div>
      </div>
      <div class="outcome-actions">
        <span class="auto-hint">${esc(tr("Siguiente duelo en unos segundos…", "Next duel in a few seconds…"))}</span>
        <button class="btn btn-primary btn-sm" type="button" data-action="next-duel">${esc(tr("Siguiente duelo →", "Next duel →"))}</button>
      </div>
    </div>`;
  } else if (state.voting) {
    outcome = `<div class="duel-outcome"><p class="auto-hint">${esc(tr("Registrando tu voto…", "Recording your vote…"))}</p></div>`;
  }

  arena.innerHTML = `<div class="duel" data-state="${result ? "result" : state.voting ? "voting" : "ready"}">
    ${card(left, "left")}
    <div class="vs-badge" aria-hidden="true">VS</div>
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
    list.innerHTML = `<li class="ranking-empty">${esc(tr("Todavía no hay participantes. Agrega el primero para abrir la votación.", "No contestants yet. Add the first one to open voting."))}</li>`;
    return;
  }
  const query = state.rankingQuery.trim().toLowerCase();
  const indexed = items.map((item, index) => ({ item, rank: index + 1 }));
  const filtered = query
    ? indexed.filter(({ item }) => (item.name || "").toLowerCase().includes(query))
    : indexed;
  if (!filtered.length) {
    list.innerHTML = `<li class="ranking-empty">${esc(tr(`Nadie coincide con “${state.rankingQuery.trim()}”.`, `No one matches “${state.rankingQuery.trim()}”.`))}</li>`;
    return;
  }
  const canEditSection = Boolean(state.user && section && state.user.id === section.created_by);
  list.innerHTML = filtered
    .map(({ item, rank }) => {
      const canEdit = Boolean(state.user && (item.created_by === state.user.id || canEditSection));
      const move = state.rankMoves[item.id];
      const moveAbs = Math.abs(move);
      const moveTitle = move > 0
        ? tr(`Subió ${moveAbs} ${moveAbs === 1 ? "puesto" : "puestos"}`, `Moved up ${moveAbs} ${moveAbs === 1 ? "place" : "places"}`)
        : tr(`Bajó ${moveAbs} ${moveAbs === 1 ? "puesto" : "puestos"}`, `Moved down ${moveAbs} ${moveAbs === 1 ? "place" : "places"}`);
      const moveHtml = move
        ? `<span class="rank-move ${move > 0 ? "up" : "down"}" title="${esc(moveTitle)}">${move > 0 ? "▲" + move : "▼" + moveAbs}</span>`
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
          <span class="rank-sub" title="${esc(tr(`${item.wins} victorias, ${item.losses} derrotas`, `${item.wins} wins, ${item.losses} losses`))}">${item.wins}${esc(tr("V", "W"))} · ${item.losses}${esc(tr("D", "L"))}</span>
        </span>
        <span class="rank-elo" title="${esc(tr("Puntaje Elo", "Elo rating"))}">${fmtNum(item.elo)}</span>
        ${
          canEdit
            ? `<span class="rank-actions">
                 <button class="icon-btn" type="button" data-action="edit-item" data-id="${item.id}" title="${esc(tr("Editar", "Edit"))}" aria-label="${esc(tr(`Editar ${item.name}`, `Edit ${item.name}`))}">✎</button>
                 <button class="icon-btn danger" type="button" data-action="delete-item" data-id="${item.id}" title="${esc(tr("Eliminar", "Delete"))}" aria-label="${esc(tr(`Eliminar ${item.name}`, `Delete ${item.name}`))}">✕</button>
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
    syncTournamentItems(res.ranking || []);
    if (state.tournament) {
      const updatedWinner = (res.ranking || []).find((item) => item.id === winnerId) || res.winner;
      const expectedCount = state.tournament.matchIndex + 1 + (state.tournament.totalContestants % 2 === 1 ? 1 : 0);
      if (state.tournament.winners.length < expectedCount) {
        state.tournament.winners.push(updatedWinner);
      }
    }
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
  const t = state.tournament;
  if (!t) {
    startTournament(state.sectionData.items || [], { enterFullscreen: state.fullscreenDuel });
    return;
  }
  t.matchIndex += 1;
  if (t.matchIndex < t.pairs.length) {
    state.duel = { left: t.pairs[t.matchIndex][0], right: t.pairs[t.matchIndex][1] };
    state.result = null;
    renderArena();
    return;
  }
  if (t.winners.length <= 1) {
    t.champion = t.winners[0] || null;
    state.duel = null;
    state.result = null;
    renderArena();
    return;
  }
  const nextRound = buildRound(t.winners, t.round + 1);
  state.tournament = nextRound;
  state.duel = { left: nextRound.pairs[0][0], right: nextRound.pairs[0][1] };
  state.result = null;
  renderArena();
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
      <h2>${esc(tr("Tu panel es solo tuyo", "Your dashboard is all yours"))}</h2>
      <p>${esc(tr("Inicia sesión para crear secciones, agregar participantes y ver tu actividad. Para votar no necesitas cuenta: eso es aparte y es anónimo.", "Log in to create sections, add contestants and see your activity. Voting needs no account: that's separate and anonymous."))}</p>
      <div class="locked-actions">
        <button class="btn btn-primary" type="button" data-action="open-auth" data-mode="login">${esc(tr("Iniciar sesión", "Log in"))}</button>
        <button class="btn btn-ghost" type="button" data-action="open-auth" data-mode="register">${esc(tr("Crear cuenta", "Create account"))}</button>
      </div>
    </div>`;
    return;
  }
  app.innerHTML = `<div class="panel-page">
    <div class="page-head">
      <div>
        <span class="eyebrow">${esc(tr("Tu actividad", "Your activity"))}</span>
        <h1>${esc(tr(`Hola, ${state.user.name}`, `Hi, ${state.user.name}`))}</h1>
        <p class="page-sub">${esc(tr("Este es tu resumen en Duelo 1v1.", "This is your Duelo 1v1 summary."))}</p>
      </div>
      <button class="btn btn-primary" type="button" data-action="create-section">＋ ${esc(tr("Crear sección", "Create section"))}</button>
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
        <h3>${esc(tr("No se pudo cargar tu panel", "Could not load your dashboard"))}</h3>
        <p>${esc(err.message)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-action="reload-panel">${esc(tr("Reintentar", "Retry"))}</button>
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
           <span>${esc(tr(
             `Elegida ${favorite.times} ${favorite.times === 1 ? "vez" : "veces"}`,
             `Picked ${favorite.times} ${favorite.times === 1 ? "time" : "times"}`,
           ))} · ${esc(localizedSectionNameBySlug(favorite.section_slug, favorite.section_name))}</span>
         </div>
       </a>`
    : `<div class="mini-empty">
         <p>${esc(tr("Aún no has votado. Tu opción favorita aparecerá aquí cuando empieces a votar.", "You haven't voted yet. Your favorite pick will show up here once you start voting."))}</p>
         <a class="btn btn-primary btn-sm" href="#/">${esc(tr("Ir a votar", "Go vote"))}</a>
       </div>`;

  const mySectionsHtml = mySections.length
    ? `<ul class="mini-list">${mySections
        .map(
          (section) => `<li>
            <a class="mini-row" href="#/s/${encodeURIComponent(section.slug)}">
              ${miniGlyph(section)}
              <span class="mini-main">
                <b>${esc(localizedSectionName(section))}</b>
                <small>${esc(countText(section.item_count, "participante", "participantes", "contestant", "contestants"))} · ${esc(countText(section.vote_count, "voto", "votos", "vote", "votes"))}</small>
              </span>
              <span class="mini-arrow" aria-hidden="true">→</span>
            </a>
          </li>`,
        )
        .join("")}</ul>`
    : `<div class="mini-empty">
         <p>${esc(tr("Todavía no creaste ninguna sección. Propón una temática y hazla pública.", "You haven't created any section yet. Propose a topic and make it public."))}</p>
         <button class="btn btn-primary btn-sm" type="button" data-action="create-section">${esc(tr("Crear mi primera sección", "Create my first section"))}</button>
       </div>`;

  const recentHtml = recentVotes.length
    ? `<ul class="vote-history">${recentVotes
        .map(
          (vote) => `<li class="history-row">
            ${historyGlyph(vote)}
            <span class="history-main">
              ${esc(tr("Votaste por", "You voted for"))} <b>${vote.winner_emoji ? esc(vote.winner_emoji) + " " : ""}${esc(vote.winner_name)}</b> ${esc(tr("frente a", "over"))} ${vote.loser_emoji ? esc(vote.loser_emoji) + " " : ""}${esc(vote.loser_name)}
              <small>${esc(localizedSectionNameBySlug(vote.section_slug, vote.section_name))} · ${timeAgo(vote.created_at)}</small>
            </span>
          </li>`,
        )
        .join("")}</ul>`
    : `<div class="mini-empty">
         <p>${esc(tr("Cuando votes en una sección, tus últimos duelos aparecerán aquí.", "Once you vote in a section, your latest duels will show up here."))}</p>
       </div>`;

  content.innerHTML = `
    <div class="stats-grid">
      ${statCard(esc(tr("Mis secciones", "My sections")), mine.sections)}
      ${statCard(esc(tr("Mis participantes", "My contestants")), mine.items)}
      ${statCard(esc(tr("Mis votos", "My votes")), mine.votes)}
      ${statCard(esc(tr("Secciones totales", "Total sections")), totals.sections)}
      ${statCard(esc(tr("Participantes totales", "Total contestants")), totals.items)}
      ${statCard(esc(tr("Votos totales", "Total votes")), totals.votes)}
    </div>
    <div class="panel-columns">
      <div class="panel">
        <div class="panel-head"><h2>${esc(tr("Tu opción favorita", "Your favorite pick"))}</h2></div>
        ${favoriteHtml}
      </div>
      <div class="panel">
        <div class="panel-head">
          <h2>${esc(tr("Mis secciones", "My sections"))}</h2>
          <button class="btn btn-ghost btn-sm" type="button" data-action="create-section">＋ ${esc(tr("Nueva", "New"))}</button>
        </div>
        ${mySectionsHtml}
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>${esc(tr("Tus últimos votos", "Your latest votes"))}</h2></div>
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
    if (modalRoot && modalRoot.innerHTML) {
      closeModal();
      return;
    }
    if (state.fullscreenDuel) {
      setFullscreenDuel(false);
      renderArena();
      return;
    }
  }
  const target = event.target;
  if (target && target.closest && target.closest("input, textarea, select, [contenteditable]")) return;
  if (state.route.name === "section" && !(modalRoot && modalRoot.innerHTML)) {
    if (state.duel && !state.result && !state.voting) {
      if (event.key === "1" || event.key === "ArrowLeft") {
        event.preventDefault();
        castVote(state.duel.left.id);
        return;
      }
      if (event.key === "2" || event.key === "ArrowRight") {
        event.preventDefault();
        castVote(state.duel.right.id);
        return;
      }
    } else if (state.result && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      nextDuelNow();
      return;
    }
  }
  if (event.key.toLowerCase() !== "t" || event.metaKey || event.ctrlKey || event.altKey) return;
  closeThemeMenu();
  cycleTheme();
});

function emojiPickerHtml(emojis) {
  return `<div class="emoji-quick" aria-label="${esc(tr("Sugerencias de emoji", "Emoji suggestions"))}">${emojis
    .map((emoji) => `<button type="button" class="emoji-chip" data-emoji="${emoji}" title="${esc(tr(`Usar ${emoji}`, `Use ${emoji}`))}">${emoji}</button>`)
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
    `<button class="modal-close" type="button" data-modal-close aria-label="${esc(tr("Cerrar", "Close"))}">✕</button>
    <div class="auth-head">
      <div class="auth-logo"><img src="${SITE_AVATAR}" alt="Duelo 1v1" width="48" height="48" /></div>
      <h2 id="auth-title">${esc(tr("Entra a la comunidad", "Join the community"))}</h2>
      <p class="modal-sub" id="auth-sub">${esc(tr("Entra para crear secciones, agregar participantes y ver tu panel. Para votar no hace falta cuenta.", "Log in to create sections, add contestants and see your dashboard. Voting needs no account."))}</p>
    </div>
    <div class="tabs" role="tablist" aria-label="${esc(tr("Entrar o crear cuenta", "Log in or create account"))}">
      <button class="tab" type="button" role="tab" data-auth-tab="login">${esc(tr("Entrar", "Log in"))}</button>
      <button class="tab" type="button" role="tab" data-auth-tab="register">${esc(tr("Crear cuenta", "Create account"))}</button>
    </div>
    <form id="auth-form" class="form" novalidate>
      <div class="field hidden" id="auth-name-field">
        <label for="auth-name">${esc(tr("Nombre", "Name"))}</label>
        <input class="input" id="auth-name" name="name" maxlength="40" autocomplete="name" placeholder="${esc(tr("¿Cómo te llamas?", "What's your name?"))}" />
      </div>
      <div class="field">
        <label for="auth-email">${esc(tr("Correo", "Email"))}</label>
        <input class="input" id="auth-email" name="email" type="email" maxlength="254" autocomplete="email" placeholder="${esc(tr("tu@correo.com", "you@email.com"))}" />
      </div>
      <div class="field">
        <label for="auth-password">${esc(tr("Contraseña", "Password"))}</label>
        <input class="input" id="auth-password" name="password" type="password" maxlength="128" autocomplete="current-password" placeholder="${esc(tr("Tu contraseña", "Your password"))}" />
      </div>
      <p class="field-hint hidden" id="auth-pass-hint">${esc(tr("Al menos 8 caracteres, con una letra y un número.", "At least 8 characters, with one letter and one number."))}</p>
      <p class="form-error hidden" id="auth-error" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit" id="auth-submit">${esc(tr("Entrar", "Log in"))}</button>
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
          title.textContent = register
            ? tr("Crea tu cuenta", "Create your account")
            : tr("Entra a la comunidad", "Join the community");
          subtitle.textContent = register
            ? tr(
                "Es gratis. Con tu cuenta creas secciones y agregas participantes. Para votar no la necesitas.",
                "It's free. With your account you create sections and add contestants. Voting doesn't need one.",
              )
            : tr(
                "Entra para crear secciones, agregar participantes y ver tu panel. Para votar no hace falta cuenta.",
                "Log in to create sections, add contestants and see your dashboard. Voting needs no account.",
              );
          nameField.classList.toggle("hidden", !register);
          passHint.classList.toggle("hidden", !register);
          submit.textContent = register ? tr("Crear cuenta", "Create account") : tr("Entrar", "Log in");
          passwordInput.setAttribute("autocomplete", register ? "new-password" : "current-password");
          passwordInput.placeholder = register
            ? tr("Mínimo 8 caracteres", "At least 8 characters")
            : tr("Tu contraseña", "Your password");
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
            setFormError(errorEl, tr("El nombre debe tener al menos 2 caracteres.", "Your name must be at least 2 characters long."));
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            setFormError(errorEl, tr("Escribe un correo electrónico válido.", "Enter a valid email address."));
            return;
          }
          if (password.length < 8) {
            setFormError(errorEl, tr("La contraseña debe tener al menos 8 caracteres.", "The password must be at least 8 characters long."));
            return;
          }
          if (currentMode === "register" && (!/\p{L}/u.test(password) || !/\d/.test(password))) {
            setFormError(errorEl, tr("La contraseña debe incluir al menos una letra y un número.", "The password must include at least one letter and one number."));
            return;
          }
          setBtnLoading(
            submit,
            true,
            currentMode === "register" ? tr("Creando cuenta…", "Creating account…") : tr("Entrando…", "Logging in…"),
          );
          try {
            const endpoint = currentMode === "register" ? "/auth/register" : "/auth/login";
            const body = currentMode === "register" ? { name, email, password } : { email, password };
            const data = await api(endpoint, { method: "POST", body });
            state.user = data.user;
            closeModal();
            toast(
              currentMode === "register"
                ? tr(`Cuenta creada. Te damos la bienvenida, ${data.user.name}.`, `Account created. Welcome, ${data.user.name}.`)
                : tr(`Sesión iniciada como ${data.user.name}.`, `Logged in as ${data.user.name}.`),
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
    openAuthModal(
      "register",
      tr(
        "Crea tu cuenta gratis para publicar una sección. Para votar no hace falta cuenta.",
        "Create your free account to publish a section. Voting needs no account.",
      ),
    );
    return;
  }
  openSectionModal(null);
}

function openSectionModal(section) {
  const editing = Boolean(section);
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="${esc(tr("Cerrar", "Close"))}">✕</button>
    <h2>${esc(editing ? tr("Editar sección", "Edit section") : tr("Nueva sección", "New section"))}</h2>
    <p class="modal-sub">${esc(editing
      ? tr("Cambia el nombre, el emoji o la descripción de tu sección.", "Change the name, emoji or description of your section.")
      : tr(
          "Una sección pública para que cualquiera vote entre sus participantes. Por ejemplo: Anime, Cine, Comida, Videojuegos… Ojo: las fotos meme son solo de las secciones clásicas; las nuevas usan su emoji o inicial.",
          "A public section where anyone can vote among its contestants. For example: Anime, Movies, Food, Video games… Note: meme photos are only for the classic sections; new ones use their emoji or initial.",
        ))}</p>
    <form id="section-form" class="form" novalidate>
      <div class="form-row">
        <div class="field emoji-field">
          <label for="section-emoji">Emoji</label>
          <input class="input emoji-input" id="section-emoji" maxlength="8" placeholder="—" value="${esc(section ? section.emoji || "" : "")}" />
        </div>
        <div class="field grow">
          <label for="section-name">${esc(tr("Nombre", "Name"))}</label>
          <input class="input" id="section-name" maxlength="60" placeholder="${esc(tr("Ej: Anime, Cine, Comida…", "E.g.: Anime, Movies, Food…"))}" value="${esc(section ? section.name : "")}" />
        </div>
      </div>
      <p class="field-hint">${esc(tr("El emoji es opcional; si lo dejas vacío se usa la inicial del nombre.", "The emoji is optional; if you leave it blank, the first letter of the name is used."))}</p>
      ${emojiPickerHtml(SECTION_EMOJIS)}
      <div class="field">
        <label for="section-desc">${esc(tr("Descripción", "Description"))} <span class="counter" id="section-desc-count">0/200</span></label>
        <textarea class="input textarea" id="section-desc" maxlength="200" rows="3" placeholder="${esc(tr("¿De qué trata esta sección?", "What is this section about?"))}">${esc(section ? section.description : "")}</textarea>
      </div>
      <p class="form-error hidden" id="section-error" role="alert"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-modal-close>${esc(tr("Cancelar", "Cancel"))}</button>
        <button type="submit" class="btn btn-primary">${esc(editing ? tr("Guardar cambios", "Save changes") : tr("Crear sección", "Create section"))}</button>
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
            setFormError(errorEl, tr("El nombre debe tener al menos 3 caracteres.", "The name must be at least 3 characters long."));
            return;
          }
          if (name.length > 60) {
            setFormError(errorEl, tr("El nombre no puede superar los 60 caracteres.", "The name cannot exceed 60 characters."));
            return;
          }
          if (desc.length > 200) {
            setFormError(errorEl, tr("La descripción no puede superar los 200 caracteres.", "The description cannot exceed 200 characters."));
            return;
          }
          setBtnLoading(submit, true, editing ? tr("Guardando…", "Saving…") : tr("Creando…", "Creating…"));
          try {
            if (editing) {
              await api(`/sections/${encodeURIComponent(section.slug)}`, {
                method: "PATCH",
                body: { name, emoji, description: desc },
              });
              closeModal();
              toast(tr("Sección actualizada", "Section updated"), "success");
              await reloadSection(section.slug);
            } else {
              const data = await api("/sections", {
                method: "POST",
                body: { name, emoji, description: desc },
              });
              closeModal();
              toast(
                tr("Sección creada. Ahora agrega al menos dos participantes.", "Section created. Now add at least two contestants."),
                "success",
              );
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
    openAuthModal(
      "login",
      tr(
        "Inicia sesión para agregar participantes a esta sección (votar no necesita cuenta).",
        "Log in to add contestants to this section (voting needs no account).",
      ),
    );
    return;
  }
  openItemModal(null);
}

function openItemModal(item) {
  const editing = Boolean(item);
  const section = state.sectionData.section;
  if (!section) return;
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="${esc(tr("Cerrar", "Close"))}">✕</button>
    <h2>${esc(editing ? tr("Editar participante", "Edit contestant") : tr("Agregar participante", "Add contestant"))}</h2>
    <p class="modal-sub">${editing
      ? esc(tr("Los cambios se aplican al instante en el ranking.", "Changes apply to the ranking instantly."))
      : LANG === "en"
        ? `Joins <b>${esc(localizedSectionName(section))}</b> starting with 1000 Elo.`
        : `Se suma a <b>${esc(section.name)}</b> y empieza con 1000 de Elo.`}</p>
    <form id="item-form" class="form" novalidate>
      <div class="form-row">
        <div class="field emoji-field">
          <label for="item-emoji">Emoji</label>
          <input class="input emoji-input" id="item-emoji" maxlength="8" placeholder="—" value="${esc(item && item.emoji ? item.emoji : "")}" />
        </div>
        <div class="field grow">
          <label for="item-name">${esc(tr("Nombre", "Name"))}</label>
          <input class="input" id="item-name" maxlength="60" placeholder="${esc(tr("Ej: Un personaje, una película…", "E.g.: A character, a movie…"))}" value="${esc(item ? item.name : "")}" />
        </div>
      </div>
      <p class="field-hint">${esc(tr("El emoji es opcional; si lo dejas vacío se usan las iniciales.", "The emoji is optional; if you leave it blank, initials are used."))}</p>
      ${emojiPickerHtml(ITEM_EMOJIS)}
      <div class="field">
        <label for="item-desc">${esc(tr("Descripción corta (opcional)", "Short description (optional)"))} <span class="counter" id="item-desc-count">0/200</span></label>
        <textarea class="input textarea" id="item-desc" maxlength="200" rows="2" placeholder="${esc(tr("Una frase que lo describa…", "One sentence that describes it…"))}">${esc(item && item.description ? item.description : "")}</textarea>
      </div>
      <div class="field">
        <label for="item-image">${esc(tr("URL de imagen (opcional)", "Image URL (optional)"))}</label>
        <input class="input" id="item-image" type="url" maxlength="500" placeholder="https://…" value="${esc(item && item.image_url ? item.image_url : "")}" />
        <p class="field-hint">${esc(tr("Si la dejas vacía se usa el emoji o las iniciales. Debe empezar con http(s):// o /img/", "If you leave it blank, the emoji or initials are used. It must start with http(s):// or /img/"))}</p>
      </div>
      <p class="form-error hidden" id="item-error" role="alert"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-modal-close>${esc(tr("Cancelar", "Cancel"))}</button>
        <button type="submit" class="btn btn-primary">${esc(editing ? tr("Guardar cambios", "Save changes") : tr("Agregar participante", "Add contestant"))}</button>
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
            setFormError(errorEl, tr("El nombre debe tener al menos 2 caracteres.", "The name must be at least 2 characters long."));
            return;
          }
          if (name.length > 60) {
            setFormError(errorEl, tr("El nombre no puede superar los 60 caracteres.", "The name cannot exceed 60 characters."));
            return;
          }
          if (desc.length > 200) {
            setFormError(errorEl, tr("La descripción no puede superar los 200 caracteres.", "The description cannot exceed 200 characters."));
            return;
          }
          if (image && !/^https?:\/\//i.test(image) && !image.startsWith("/img/")) {
            setFormError(
              errorEl,
              tr(
                "La imagen debe ser una URL que empiece con http(s):// o una ruta /img/.",
                "The image must be a URL starting with http(s):// or an /img/ path.",
              ),
            );
            return;
          }
          setBtnLoading(submit, true, editing ? tr("Guardando…", "Saving…") : tr("Agregando…", "Adding…"));
          try {
            if (editing) {
              await api(`/items/${item.id}`, {
                method: "PATCH",
                body: { name, emoji, description: desc, image_url: image },
              });
              closeModal();
              toast(tr("Participante actualizado", "Contestant updated"), "success");
            } else {
              await api(`/sections/${encodeURIComponent(section.slug)}/items`, {
                method: "POST",
                body: { name, emoji, description: desc, image_url: image },
              });
              closeModal();
              toast(tr(`“${name}” se sumó a la sección`, `“${name}” joined the section`), "success");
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

function openConfirm({ title, message, confirmText = tr("Eliminar", "Delete"), onConfirm }) {
  openModal(
    `<button class="modal-close" type="button" data-modal-close aria-label="${esc(tr("Cerrar", "Close"))}">✕</button>
    <h2>${esc(title)}</h2>
    <p class="modal-sub">${esc(message)}</p>
    <p class="form-error hidden" id="confirm-error" role="alert"></p>
    <div class="modal-actions">
      <button type="button" class="btn btn-ghost" data-modal-close>${esc(tr("Cancelar", "Cancel"))}</button>
      <button type="button" class="btn btn-danger" id="confirm-btn">${esc(confirmText)}</button>
    </div>`,
    {
      onMount(modal) {
        const button = modal.querySelector("#confirm-btn");
        const errorEl = modal.querySelector("#confirm-error");
        button.addEventListener("click", async () => {
          setFormError(errorEl, "");
          setBtnLoading(button, true, tr("Eliminando…", "Deleting…"));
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
    title: tr("¿Eliminar esta sección?", "Delete this section?"),
    message: tr(
      `Se borrarán “${section.name}”, todos sus participantes y sus votos. Esta acción no se puede deshacer.`,
      `“${section.name}”, all its contestants and its votes will be deleted. This action cannot be undone.`,
    ),
    confirmText: tr("Eliminar sección", "Delete section"),
    onConfirm: async () => {
      await api(`/sections/${encodeURIComponent(section.slug)}`, { method: "DELETE" });
      closeModal();
      toast(tr("Sección eliminada", "Section deleted"), "success");
      go("#/");
    },
  });
}

function confirmDeleteItem(itemId) {
  const item = (state.sectionData.items || []).find((entry) => entry.id === itemId);
  const section = state.sectionData.section;
  if (!item || !section) return;
  openConfirm({
    title: tr(`¿Eliminar a ${item.name}?`, `Delete ${item.name}?`),
    message: tr(
      "También se borrarán los votos en los que participó. Esta acción no se puede deshacer.",
      "Votes it took part in will also be deleted. This action cannot be undone.",
    ),
    confirmText: tr("Eliminar participante", "Delete contestant"),
    onConfirm: async () => {
      await api(`/items/${item.id}`, { method: "DELETE" });
      closeModal();
      toast(tr("Participante eliminado", "Contestant deleted"), "success");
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
    case "toggle-lang":
      setLang(LANG === "en" ? "es" : "en");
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
    case "leaderboard-sort":
      if (trigger.dataset.sort) loadLeaderboard(trigger.dataset.sort);
      break;
    case "leaderboard-toggle":
      state.leaderboard.showAll = !state.leaderboard.showAll;
      renderGlobalLeaderboard();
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
    case "restart-tournament":
      if (state.route.name === "section") {
        startTournament(state.sectionData.items || [], { enterFullscreen: state.fullscreenDuel });
      }
      break;
    case "enter-fullscreen":
      if (state.route.name === "section") {
        setFullscreenDuel(true);
        renderArena();
      }
      break;
    case "exit-fullscreen":
      setFullscreenDuel(false);
      renderArena();
      break;
    case "retry-duel":
      if (state.route.name === "section") {
        startTournament(state.sectionData.items || [], { enterFullscreen: state.fullscreenDuel });
      }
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
  document.documentElement.lang = LANG;
  applyStaticTranslations();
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
