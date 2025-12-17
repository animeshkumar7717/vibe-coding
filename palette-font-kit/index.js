/* <script> (same as embedded in index.html) */
/* ============================================================
   Random Aesthetic Generator (Static)
   - Palette: 4–6 colors, cohesive (algorithmic + curated)
   - Fonts: curated Google Fonts list + known-good pairings
   - Favorites: localStorage aesthetic.favorites (array)
   - Settings: localStorage aesthetic.settings (theme)
   - Exports: CSS variables (copy) + JSON (copy/download)
   - Accessibility: keyboard, focus, ARIA, WCAG contrast badges
   Notes:
   - UI chrome never adopts generated palette; preview stays neutral.
   - Google Fonts are loaded lazily per selected pair by injecting a <link>.
   ============================================================ */

// ----------------------------
// DOM helpers
// ----------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// ----------------------------
// Storage keys (as required)
// ----------------------------
const LS_FAV = "aesthetic.favorites";
const LS_SETTINGS = "aesthetic.settings";

// ----------------------------
// Curated defaults (start non-empty)
// Minimal must be the first render (acceptance criteria)
// ----------------------------
const DEFAULTS = {
  Minimal: {
    label: "Minimal",
    palette: ["#111827", "#374151", "#9CA3AF", "#E5E7EB", "#F9FAFB"],
    fonts: { heading: "DM Sans", body: "Source Sans 3", headingWeights: [600,700], bodyWeights: [400,600] }
  },
  Playful: {
    label: "Playful",
    palette: ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#1F2937"],
    fonts: { heading: "Bree Serif", body: "Nunito", headingWeights: [400], bodyWeights: [400,700] }
  },
  Bold: {
    label: "Bold",
    palette: ["#0B1021", "#7C3AED", "#22C55E", "#F97316", "#F8FAFC"],
    fonts: { heading: "Space Grotesk", body: "Inter", headingWeights: [600,700], bodyWeights: [400,600] }
  }
};

// ----------------------------
// Curated fonts + known-good pairings
// Keep this list small for quality + performance.
// ----------------------------
const FONT_LIBRARY = [
  // Sans
  { name: "Inter", weights: [400,600,700] },
  { name: "Source Sans 3", weights: [400,600] },
  { name: "DM Sans", weights: [400,500,700] },
  { name: "Manrope", weights: [400,600,700] },
  { name: "Plus Jakarta Sans", weights: [400,600,700] },
  { name: "Work Sans", weights: [400,600,700] },
  { name: "Nunito", weights: [400,700] },
  { name: "Rubik", weights: [400,600,700] },

  // Serif
  { name: "Merriweather", weights: [400,700] },
  { name: "Playfair Display", weights: [600,700] },
  { name: "Bree Serif", weights: [400] },

  // Display / modern
  { name: "Space Grotesk", weights: [500,600,700] },
  { name: "Oswald", weights: [400,600] },
  { name: "Montserrat", weights: [500,600,700] },
  { name: "Poppins", weights: [400,600,700] }
];

// Pairings are biased toward legible body fonts + distinct headings.
// (Randomizing from this set avoids “bad” combos.)
const FONT_PAIRINGS = [
  { heading: "Playfair Display", body: "Source Sans 3" },
  { heading: "Space Grotesk", body: "Inter" },
  { heading: "Montserrat", body: "Source Sans 3" },
  { heading: "Oswald", body: "Inter" },
  { heading: "Bree Serif", body: "Nunito" },
  { heading: "Merriweather", body: "Work Sans" },
  { heading: "DM Sans", body: "Source Sans 3" },
  { heading: "Poppins", body: "Inter" },
  { heading: "Manrope", body: "Merriweather" },
  { heading: "Plus Jakarta Sans", body: "Inter" },
  { heading: "Rubik", body: "Source Sans 3" }
];

// Optional curated palettes to blend with algorithmic generation
const CURATED_PALETTES = [
  ["#0F172A", "#334155", "#94A3B8", "#E2E8F0", "#F8FAFC"],
  ["#111827", "#2563EB", "#10B981", "#F59E0B", "#F9FAFB"],
  ["#201A3A", "#7C3AED", "#F472B6", "#22C55E", "#F8FAFC"],
  ["#0B1021", "#EF4444", "#F97316", "#EAB308", "#F8FAFC"],
  ["#0A0A0A", "#2DD4BF", "#60A5FA", "#F472B6", "#FAFAFA"]
];

// ----------------------------
// State
// ----------------------------
const state = {
  label: "Minimal",
  palette: DEFAULTS.Minimal.palette.slice(),
  fonts: { ...DEFAULTS.Minimal.fonts }
};

// ----------------------------
// Elements
// ----------------------------
const el = {
  themeToggle: $("#themeToggle"),
  currentLabel: $("#currentLabel"),
  paletteMeta: $("#paletteMeta"),
  swatches: $("#swatches"),
  headingChip: $("#headingFontChip"),
  bodyChip: $("#bodyFontChip"),
  preview: $("#preview"),
  shuffleBtn: $("#shuffleBtn"),
  saveBtn: $("#saveBtn"),
  copyCssBtn: $("#copyCssBtn"),
  exportJsonBtn: $("#exportJsonBtn"),
  jsonDialog: $("#jsonDialog"),
  closeJsonDialog: $("#closeJsonDialog"),
  jsonCode: $("#jsonCode"),
  copyJsonBtn: $("#copyJsonBtn"),
  downloadJsonBtn: $("#downloadJsonBtn"),
  favorites: $("#favorites"),
  favMeta: $("#favMeta"),
  toast: $("#toast"),
  generatedFontLink: $("#gf-generated"),
  defaultPills: $$(".pill")
};

const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ----------------------------
// Color utilities
// ----------------------------
function clamp(n, a, b){ return Math.min(b, Math.max(a, n)); }

function hexToRgb(hex){
  const h = hex.replace("#", "").trim();
  const full = h.length === 3 ? h.split("").map(ch => ch + ch).join("") : h;
  const int = parseInt(full, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255
  };
}

function rgbToHex({r,g,b}){
  const to = (v) => v.toString(16).padStart(2,"0");
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

function hslToRgb(h, s, l){
  // h: 0..360, s/l: 0..100
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2*l - 1)) * s;
  const hp = (h % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let [r1,g1,b1] = [0,0,0];

  if (0 <= hp && hp < 1) [r1,g1,b1] = [c,x,0];
  else if (1 <= hp && hp < 2) [r1,g1,b1] = [x,c,0];
  else if (2 <= hp && hp < 3) [r1,g1,b1] = [0,c,x];
  else if (3 <= hp && hp < 4) [r1,g1,b1] = [0,x,c];
  else if (4 <= hp && hp < 5) [r1,g1,b1] = [x,0,c];
  else if (5 <= hp && hp < 6) [r1,g1,b1] = [c,0,x];

  const m = l - c/2;
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255)
  };
}

// ----------------------------
// WCAG contrast checker (WCAG 2.1)
// ratio = (L1 + 0.05) / (L2 + 0.05)
// where L1 is lighter luminance.
// ----------------------------
function srgbToLinear(c){
  c /= 255;
  return (c <= 0.03928) ? (c / 12.92) : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex){
  const {r,g,b} = hexToRgb(hex);
  const R = srgbToLinear(r);
  const G = srgbToLinear(g);
  const B = srgbToLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function checkContrast(hexA, hexB){
  const L1 = relativeLuminance(hexA);
  const L2 = relativeLuminance(hexB);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return ratio;
}

// ----------------------------
// Random palette generator (4–6 colors)
// Strategy:
// - Either pick from curated list or generate an HSL-based “scheme”
// - Keep it cohesive by anchoring around a base hue (analogous / complement / triad)
// - Ensure at least one dark-ish and one light-ish for usable ranges.
// ----------------------------
function getRandomPalette(){
  const useCurated = Math.random() < 0.4; // 40% curated, 60% algorithmic
  const count = 4 + Math.floor(Math.random() * 3); // 4..6

  if (useCurated){
    const base = CURATED_PALETTES[Math.floor(Math.random() * CURATED_PALETTES.length)];
    // If count differs, slice or pad by generating tonal variants (simple and stable)
    if (base.length === count) return base.slice();
    if (base.length > count) return base.slice(0, count);
    const out = base.slice();
    while (out.length < count){
      const src = out[out.length - 1] || out[0];
      const {r,g,b} = hexToRgb(src);
      // Slightly nudge brightness to create a related tone (keeps cohesion)
      const nudged = {
        r: clamp(r + (Math.random() < 0.5 ? -18 : 18), 0, 255),
        g: clamp(g + (Math.random() < 0.5 ? -18 : 18), 0, 255),
        b: clamp(b + (Math.random() < 0.5 ? -18 : 18), 0, 255)
      };
      out.push(rgbToHex(nudged));
    }
    return out;
  }

  const scheme = ["analogous", "complement", "triad"][Math.floor(Math.random() * 3)];
  const baseHue = Math.floor(Math.random() * 360);

  // Pick hue offsets by scheme
  let offsets;
  if (scheme === "analogous") offsets = [0, 18, 36, 220, 250, 280];
  else if (scheme === "complement") offsets = [0, 12, 180, 192, 210, 330];
  else offsets = [0, 120, 240, 18, 138, 258]; // triad + adjacent accents

  // Build HSL colors with varied lightness/saturation for usability
  const satBase = 62 + Math.floor(Math.random() * 18); // 62..79
  const lightnessSteps = [
    22 + Math.floor(Math.random() * 6),  // dark anchor
    36 + Math.floor(Math.random() * 6),  // deep
    52 + Math.floor(Math.random() * 6),  // mid
    68 + Math.floor(Math.random() * 6),  // light
    84 + Math.floor(Math.random() * 6),  // very light
    44 + Math.floor(Math.random() * 6)   // extra mid for 6 colors
  ];

  const palette = [];
  for (let i = 0; i < count; i++){
    const hue = (baseHue + offsets[i]) % 360;
    const s = clamp(satBase + (i === 0 ? -14 : (i === count-1 ? -18 : 0)), 35, 85);
    const l = clamp(lightnessSteps[i], 12, 92);
    palette.push(rgbToHex(hslToRgb(hue, s, l)));
  }

  // Light cleanup: avoid exact duplicates in rare cases
  return Array.from(new Set(palette)).slice(0, count);
}

// ----------------------------
// Font pairing picker
// ----------------------------
function pickFontPair(){
  const pair = FONT_PAIRINGS[Math.floor(Math.random() * FONT_PAIRINGS.length)];
  // Lookup weight sets; if missing, fall back to sensible defaults
  const h = FONT_LIBRARY.find(f => f.name === pair.heading);
  const b = FONT_LIBRARY.find(f => f.name === pair.body);
  return {
    heading: pair.heading,
    body: pair.body,
    headingWeights: h ? h.weights : [600,700],
    bodyWeights: b ? b.weights : [400,600]
  };
}

// ----------------------------
// Dynamic Google Fonts loader
// Inject a single <link> that only loads the selected families & weights.
// Note: We set media="print" first to avoid render-blocking, then switch to "all" on load.
// ----------------------------
function applyFonts(fonts){
  const fam = (name, weights) => {
    const qName = encodeURIComponent(name).replace(/%20/g, "+");
    const uniq = Array.from(new Set(weights)).sort((a,b)=>a-b).join(";");
    return `family=${qName}:wght@${uniq}`;
  };

  const href =
    `https://fonts.googleapis.com/css2?` +
    `${fam(fonts.heading, fonts.headingWeights || [600,700])}&` +
    `${fam(fonts.body, fonts.bodyWeights || [400,600])}&display=swap`;

  el.generatedFontLink.setAttribute("href", href);
  el.generatedFontLink.media = "print";
  el.generatedFontLink.onload = () => { el.generatedFontLink.media = "all"; };

  // Scope to preview only via CSS variables
  document.documentElement.style.setProperty("--gen-heading-font", `"${fonts.heading}", ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`);
  document.documentElement.style.setProperty("--gen-body-font", `"${fonts.body}", ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`);
}

// ----------------------------
// Rendering
// ----------------------------
function animateSwap(node, renderFn){
  if (prefersReducedMotion){
    renderFn();
    return;
  }
  node.classList.remove("is-in");
  node.classList.add("is-out");
  window.setTimeout(() => {
    renderFn();
    node.classList.remove("is-out");
    node.classList.add("is-in");
  }, 160);
}

function renderPalette(palette){
  el.paletteMeta.textContent = `${palette.length} color${palette.length === 1 ? "" : "s"}`;

  const frag = document.createDocumentFragment();

  palette.forEach((hex, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch";
    btn.dataset.hex = hex;
    btn.setAttribute("aria-label", `Copy ${hex} to clipboard`);
    btn.setAttribute("title", "Copy HEX");

    const color = document.createElement("div");
    color.className = "swatch-color";
    color.style.background = hex;

    const meta = document.createElement("div");
    meta.className = "swatch-meta";

    const code = document.createElement("div");
    code.className = "hex";
    code.textContent = hex;

    const hint = document.createElement("div");
    hint.className = "hint";
    hint.innerHTML = `<span>Swatch ${idx+1}</span><span class="copy-tag" aria-hidden="true">Click to copy</span>`;

    const badges = document.createElement("div");
    badges.className = "badges";

    const ratioWhite = checkContrast(hex, "#FFFFFF");
    const ratioBlack = checkContrast(hex, "#000000");
    badges.appendChild(makeContrastBadge("White", ratioWhite));
    badges.appendChild(makeContrastBadge("Black", ratioBlack));

    meta.appendChild(code);
    meta.appendChild(hint);
    meta.appendChild(badges);

    btn.appendChild(color);
    btn.appendChild(meta);

    btn.addEventListener("click", () => copyHex(hex));

    frag.appendChild(btn);
  });

  el.swatches.replaceChildren(frag);
}

function makeContrastBadge(against, ratio){
  const pass = ratio >= 4.5;
  const span = document.createElement("span");
  span.className = `badge ${pass ? "badge-pass" : "badge-fail"}`;
  span.setAttribute(
    "aria-label",
    `Contrast against ${against}: ${ratio.toFixed(2)} to 1, ${pass ? "passes" : "fails"} AA for normal text`
  );
  span.innerHTML = `AA on <strong>${against}</strong>: ${pass ? "Pass" : "Fail"} <span class="sr-only">(${ratio.toFixed(2)}:1)</span>`;
  return span;
}

function renderPreview(fonts){
  el.headingChip.textContent = `Heading: ${fonts.heading}`;
  el.bodyChip.textContent = `Body: ${fonts.body}`;
}

// ----------------------------
// Favorites (localStorage)
// ----------------------------
function loadFavorites(){
  try{
    const raw = localStorage.getItem(LS_FAV);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  }catch{
    return [];
  }
}

function saveFavorites(list){
  localStorage.setItem(LS_FAV, JSON.stringify(list));
}

function signatureOf(current){
  return JSON.stringify({
    palette: current.palette.map(x => x.toUpperCase()),
    fonts: { heading: current.fonts.heading, body: current.fonts.body }
  });
}

function saveFavorite(){
  const list = loadFavorites();
  const sig = signatureOf(state);
  const exists = list.some(item => item.sig === sig);
  if (exists){
    announce("Already saved.");
    return;
  }

  const item = {
    id: cryptoId(),
    createdAt: new Date().toISOString(),
    label: state.label && state.label !== "Random" ? state.label : "Favorite",
    palette: state.palette.slice(),
    fonts: { heading: state.fonts.heading, body: state.fonts.body },
    sig
  };

  list.unshift(item);
  saveFavorites(list);
  renderFavorites();
  announce("Saved to Favorites.");
}

function deleteFavorite(id){
  const list = loadFavorites().filter(x => x.id !== id);
  saveFavorites(list);
  renderFavorites();
  announce("Deleted favorite.");
}

function applyFavorite(item){
  setState({
    label: "Favorite",
    palette: item.palette.slice(),
    fonts: { ...state.fonts, heading: item.fonts.heading, body: item.fonts.body }
  });
  announce("Applied favorite.");
}

function renderFavorites(){
  const list = loadFavorites();
  el.favMeta.textContent = `${list.length} saved`;
  if (!list.length){
    el.favorites.innerHTML = `<div class="fav-empty">No favorites yet. Press <span class="kbd">S</span> to save the current combination.</div>`;
    return;
  }

  const frag = document.createDocumentFragment();

  list.forEach((item) => {
    const wrap = document.createElement("div");
    wrap.className = "fav-item";

    const top = document.createElement("div");
    top.className = "fav-top";

    const title = document.createElement("div");
    title.className = "fav-title";
    const when = formatWhen(item.createdAt);
    title.innerHTML = `<strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(item.fonts.heading)} + ${escapeHtml(item.fonts.body)} · ${when}</span>`;

    const actions = document.createElement("div");
    actions.className = "fav-actions";

    const applyBtn = document.createElement("button");
    applyBtn.className = "btn";
    applyBtn.type = "button";
    applyBtn.textContent = "Apply";
    applyBtn.setAttribute("aria-label", "Apply this favorite");
    applyBtn.addEventListener("click", () => applyFavorite(item));

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger";
    delBtn.type = "button";
    delBtn.textContent = "Delete";
    delBtn.setAttribute("aria-label", "Delete this favorite");
    delBtn.addEventListener("click", () => deleteFavorite(item.id));

    actions.appendChild(applyBtn);
    actions.appendChild(delBtn);

    top.appendChild(title);
    top.appendChild(actions);

    const minis = document.createElement("div");
    minis.className = "mini-swatches";
    minis.setAttribute("aria-hidden", "true");
    (item.palette || []).slice(0, 6).forEach((hex) => {
      const dot = document.createElement("div");
      dot.className = "mini";
      dot.style.background = hex;
      minis.appendChild(dot);
    });

    wrap.appendChild(top);
    wrap.appendChild(minis);

    frag.appendChild(wrap);
  });

  el.favorites.replaceChildren(frag);
}

// ----------------------------
// Exports
// ----------------------------
function exportCSSVars(){
  const lines = [];
  lines.push(`:root {`);
  state.palette.forEach((hex, i) => {
    lines.push(`  --color-${i+1}: ${hex};`);
  });
  lines.push(`  --font-heading: "${state.fonts.heading}";`);
  lines.push(`  --font-body: "${state.fonts.body}";`);
  lines.push(`}`);
  return lines.join("\n");
}

function exportJSON(){
  return {
    palette: state.palette.slice(),
    fonts: { heading: state.fonts.heading, body: state.fonts.body }
  };
}

// ----------------------------
// Clipboard (with fallback)
// ----------------------------
async function copyText(text){
  try{
    if (navigator.clipboard && navigator.clipboard.writeText){
      await navigator.clipboard.writeText(text);
      return true;
    }
  }catch{}

  try{
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }catch{
    return false;
  }
}

async function copyHex(hex){
  const ok = await copyText(hex);
  announce(ok ? `Copied ${hex}` : `Could not copy ${hex}`);
}

// ----------------------------
// Theme persistence
// ----------------------------
function loadSettings(){
  try{
    const raw = localStorage.getItem(LS_SETTINGS);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && (parsed.theme === "dark" || parsed.theme === "light")) return parsed;
  }catch{}
  const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return { theme: systemDark ? "dark" : "light" };
}

function saveSettings(settings){
  localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
}

function applyTheme(theme){
  const html = document.documentElement;
  html.classList.toggle("theme-dark", theme === "dark");
  html.classList.toggle("theme-light", theme !== "dark");
  el.themeToggle.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
}

// ----------------------------
// State updates
// ----------------------------
function setState(next){
  state.label = next.label ?? state.label;
  state.palette = next.palette ? next.palette.slice() : state.palette;
  state.fonts = next.fonts ? { ...state.fonts, ...next.fonts } : state.fonts;

  el.currentLabel.textContent = `Loaded: ${state.label}`;

  animateSwap(el.swatches, () => renderPalette(state.palette));
  renderPreview(state.fonts);
  applyFonts(state.fonts);
}

function shuffle(){
  setState({
    label: "Random",
    palette: getRandomPalette(),
    fonts: pickFontPair()
  });
  setDefaultPillPressed(null);
  announce("Shuffled palette and fonts.");
}

// ----------------------------
// Defaults UI
// ----------------------------
function setDefaultPillPressed(name){
  el.defaultPills.forEach(p => {
    const pressed = name && p.dataset.default === name;
    p.setAttribute("aria-pressed", pressed ? "true" : "false");
  });
}

// ----------------------------
// JSON dialog
// ----------------------------
function openJsonDialog(){
  const json = exportJSON();
  const pretty = JSON.stringify(json, null, 2);
  el.jsonCode.textContent = pretty;
  el.jsonDialog.showModal();
}

function closeJsonDialog(){
  el.jsonDialog.close();
}

function downloadJson(){
  const json = exportJSON();
  const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `aesthetic-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  announce("Downloaded JSON.");
}

// ----------------------------
// Toast / announcements
// ----------------------------
let toastTimer = null;
function announce(message){
  el.toast.textContent = message;
  el.toast.classList.add("show");
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.toast.classList.remove("show"), prefersReducedMotion ? 1200 : 1600);
}

// ----------------------------
// Keyboard shortcuts
// Space = Shuffle
// S = Save current
// C = Copy CSS variables
// Guard: ignore when typing in inputs/textarea or when dialog is open.
// ----------------------------
function isTypingTarget(target){
  if (!target) return false;
  const tag = (target.tagName || "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

function onKeydown(e){
  if (el.jsonDialog.open) return;
  if (isTypingTarget(e.target)) return;

  const k = e.key.toLowerCase();

  if (e.code === "Space"){
    e.preventDefault();
    shuffle();
  }else if (k === "s"){
    e.preventDefault();
    saveFavorite();
  }else if (k === "c"){
    e.preventDefault();
    copyText(exportCSSVars()).then(ok => announce(ok ? "Copied CSS variables." : "Could not copy CSS variables."));
  }
}

// ----------------------------
// Misc helpers
// ----------------------------
function cryptoId(){
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return `id_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function formatWhen(iso){
  try{
    const d = new Date(iso);
    return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  }catch{
    return "—";
  }
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  }[m]));
}

// ----------------------------
// Wire up events
// ----------------------------
function init(){
  const settings = loadSettings();
  applyTheme(settings.theme);

  el.themeToggle.addEventListener("click", () => {
    const nowDark = document.documentElement.classList.contains("theme-dark");
    const next = nowDark ? "light" : "dark";
    applyTheme(next);
    saveSettings({ theme: next });
    announce(`UI mode: ${next}`);
  });

  el.shuffleBtn.addEventListener("click", shuffle);
  el.saveBtn.addEventListener("click", saveFavorite);

  el.copyCssBtn.addEventListener("click", async () => {
    const ok = await copyText(exportCSSVars());
    announce(ok ? "Copied CSS variables." : "Could not copy CSS variables.");
  });

  el.exportJsonBtn.addEventListener("click", openJsonDialog);
  el.closeJsonDialog.addEventListener("click", closeJsonDialog);
  el.jsonDialog.addEventListener("click", (e) => {
    const rect = el.jsonDialog.getBoundingClientRect();
    const inDialog = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inDialog) closeJsonDialog();
  });

  el.copyJsonBtn.addEventListener("click", async () => {
    const ok = await copyText(JSON.stringify(exportJSON(), null, 2));
    announce(ok ? "Copied JSON." : "Could not copy JSON.");
  });

  el.downloadJsonBtn.addEventListener("click", downloadJson);

  el.defaultPills.forEach(p => {
    p.addEventListener("click", () => {
      const name = p.dataset.default;
      const def = DEFAULTS[name];
      if (!def) return;
      setDefaultPillPressed(name);
      setState({ label: def.label, palette: def.palette, fonts: def.fonts });
      announce(`Loaded ${name}.`);
    });
  });

  window.addEventListener("keydown", onKeydown);

  // Initial render: Minimal default (required)
  setDefaultPillPressed("Minimal");
  setState(DEFAULTS.Minimal);
  renderFavorites();
}

init();
