/* ML Interview Deck — app logic */

// Each category has a short label, a full label, and a colour theme.
// A theme is a soft background tint plus a stronger accent, kept muted so it
// sits calmly under dense text and maths.
const THEMES = [
  { tint: "#e8efec", accent: "#2f5d50", soft: "#e4ede9" }, // green
  { tint: "#eceef4", accent: "#3f5074", soft: "#e6e9f2" }, // indigo
  { tint: "#f3ece2", accent: "#8a5a2b", soft: "#efe4d4" }, // amber/brown
  { tint: "#f0eaf0", accent: "#6a4069", soft: "#ece0ec" }, // plum
  { tint: "#e6eff0", accent: "#2f6066", soft: "#dceaec" }, // teal
  { tint: "#f2e9ea", accent: "#8a3f4d", soft: "#eddfe1" }, // rose
  { tint: "#eaeef0", accent: "#41606f", soft: "#e0e8ec" }, // slate-blue
  { tint: "#eef0e6", accent: "#5c6a30", soft: "#e6ead6" }  // olive
];

// Seed categories, in order. Their colour is their index into THEMES.
const SEED_CATS = [
  { id: "gen",  short: "General ML",    full: "General ML Concepts" },
  { id: "math", short: "Mathematics",  full: "Mathematics & Theory" },
  { id: "algo", short: "Algorithms",   full: "Algorithms & Models" },
  { id: "eval", short: "Evaluation",   full: "Evaluation & Metrics" },
  { id: "sys",  short: "System Design", full: "System Design & Real-World" },
  { id: "llm",  short: "LLMs & GenAI",  full: "LLMs & Generative AI" }
];

// The live category list = seed categories + any the user has added (persisted).
// Built fresh so a newly added category appears immediately.
function allCategories() {
  const custom = (persist.customCats || []);
  return [...SEED_CATS, ...custom];
}
function catById(id) {
  return allCategories().find(c => c.id === id) || { id, short: id, full: id };
}
function themeFor(id) {
  const list = allCategories();
  const i = list.findIndex(c => c.id === id);
  return THEMES[(i < 0 ? 0 : i) % THEMES.length];
}

// ---- State ----
let cards = [];            // full working deck (seed + custom, minus nothing)
let view = [];             // current filtered/ordered indices into `cards`
let pos = 0;               // position within `view`
let activeCat = "all";
let reviewOnly = false;
let shuffled = false;

const STORE_KEY = "mldeck_state_v1";

// progress + custom cards + custom categories persist; seed answers come from data.js
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const s = raw ? JSON.parse(raw) : {};
    return {
      status: s.status || {},
      custom: s.custom || [],
      edits: s.edits || {},
      customCats: s.customCats || []
    };
  } catch { return { status: {}, custom: [], edits: {}, customCats: [] }; }
}
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(persist)); } catch {}
}
let persist = loadState();

// ---- Build working deck from seed + custom + edits ----
function buildDeck() {
  cards = [];
  SEED.forEach(c => {
    const edit = persist.edits[c.id];
    cards.push({
      id: c.id,
      cat: edit?.cat || c.cat,
      q: edit?.q ?? c.q,
      a: edit?.a ?? c.a,
      custom: false,
      idx: c.idx
    });
  });
  (persist.custom || []).forEach(c => {
    cards.push({ ...c, custom: true });
  });
}

// ---- Filtering / ordering ----
function rebuildView(keepId) {
  let arr = cards.map((c, i) => i);
  if (activeCat !== "all") arr = arr.filter(i => cards[i].cat === activeCat);
  if (reviewOnly) arr = arr.filter(i => persist.status[cards[i].id] === "review");
  if (shuffled) {
    for (let k = arr.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [arr[k], arr[j]] = [arr[j], arr[k]];
    }
  }
  view = arr;
  if (keepId != null) {
    const np = view.findIndex(i => cards[i].id === keepId);
    pos = np >= 0 ? np : 0;
  } else {
    pos = 0;
  }
  if (pos >= view.length) pos = Math.max(0, view.length - 1);
}

// ---- Rendering ----
const el = id => document.getElementById(id);
const card = el("card");

function renderCats() {
  const box = el("cats");
  box.innerHTML = "";
  const cats = allCategories();
  const counts = { all: cards.length };
  cats.forEach(cat => counts[cat.id] = cards.filter(c => c.cat === cat.id).length);

  const mk = (key, label, theme) => {
    const b = document.createElement("button");
    b.className = "cat-btn" + (activeCat === key ? " active" : "");
    b.innerHTML = escapeHtml(label) + `<span class="n">${counts[key] ?? 0}</span>`;
    if (theme) {
      // Colour the button by category. When active, fill with the accent;
      // otherwise show a subtle coloured border and text.
      if (activeCat === key) {
        b.style.background = theme.accent;
        b.style.borderColor = theme.accent;
        b.style.color = "#fff";
      } else {
        b.style.borderColor = theme.soft;
        b.style.color = theme.accent;
      }
    }
    b.onclick = () => { activeCat = key; shuffled = false; rebuildView(); renderAll(); };
    return b;
  };

  box.appendChild(mk("all", "All", null));
  cats.forEach(cat => box.appendChild(mk(cat.id, cat.short, themeFor(cat.id))));
}

function renderProgress() {
  const total = cards.length;
  const known = cards.filter(c => persist.status[c.id] === "known").length;
  const review = cards.filter(c => persist.status[c.id] === "review").length;
  el("prog-fill").style.width = total ? (known / total * 100) + "%" : "0%";
  el("prog-label").textContent = `${known} known · ${review} to review · ${total} total`;
}

function renderCount() {
  el("count-note").textContent = view.length
    ? `Card ${pos + 1} of ${view.length}`
    : "No cards match";
}

function renderCard() {
  card.classList.remove("flipped");
  document.querySelector(".stage").classList.remove("show-back");
  if (!view.length) {
    document.querySelectorAll(".face").forEach(f => {
      f.style.background = "var(--paper-raised)";
      f.style.borderColor = "var(--rule-strong)";
    });
    el("f-cat").textContent = "";
    el("f-num").textContent = "";
    el("f-q").innerHTML = '<span style="color:var(--ink-faint);font-style:italic;font-size:16px;">Nothing here yet. Try a different category, turn off “Review only”, or add a card.</span>';
    el("b-a").innerHTML = "";
    el("edit-front").style.display = "none";
    el("edit-back").style.display = "none";
    updateMarkButtons(null);
    return;
  }
  const c = cards[view[pos]];
  el("edit-front").style.display = "";
  el("edit-back").style.display = "";
  const cat = catById(c.cat);
  const theme = themeFor(c.cat);
  el("f-cat").textContent = cat.full;
  el("b-cat").textContent = cat.full;
  el("f-cat").style.color = theme.accent;
  el("b-cat").style.color = theme.accent;
  // Tint both faces of the card to the category colour.
  document.querySelectorAll(".face").forEach(f => {
    f.style.background = theme.tint;
    f.style.borderColor = theme.soft;
  });
  el("f-num").textContent = c.custom ? "Your card" : ("№ " + c.idx);
  el("f-q").innerHTML = renderInline(escapeHtml(c.q));

  const st = persist.status[c.id];
  el("b-status").innerHTML = st
    ? `<span class="status-dot ${st}"></span>${st === "known" ? "Known" : "To review"}`
    : "";

  if (c.a && c.a.trim()) {
    el("b-a").innerHTML = renderAnswer(c.a);
  } else {
    el("b-a").innerHTML = '<div class="no-answer">No answer yet for this card.<br>Tap “edit” to write one — it will be saved.</div>';
  }
  typesetMath(el("b-a"));
  updateMarkButtons(st);
  renderCount();
}

function updateMarkButtons(st) {
  el("mark-known").classList.toggle("active", st === "known");
  el("mark-review").classList.toggle("active", st === "review");
}

function renderAll() {
  renderCats();
  renderProgress();
  renderCard();
  el("review-filter").classList.toggle("on", reviewOnly);
  el("shuffle-btn").classList.toggle("on", shuffled);
}

// ---- Answer formatting: lightweight markdown-ish -> HTML, KaTeX-safe ----
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Inline: **bold**, *italic*, `code`, [why]/[pro]/[con] tags. Protect math spans.
function renderInline(s) {
  s = s.replace(/`([^`]+)`/g, (m, x) => `<code>${x}</code>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  s = s.replace(/\[why\]/gi, '<span class="tag why">Why</span>');
  s = s.replace(/\[pro\]/gi, '<span class="tag pro">Pro</span>');
  s = s.replace(/\[con\]/gi, '<span class="tag con">Con</span>');
  return s;
}

// Full answer: split into paragraphs and bullet lists, protect $…$ and $$…$$ from escaping.
function renderAnswer(text) {
  // Protect math first
  const math = [];
  let t = text.replace(/\$\$([\s\S]+?)\$\$/g, (m, x) => { math.push({ d: true, x }); return `@@MATH${math.length - 1}@@`; });
  t = t.replace(/\$([^\$\n]+?)\$/g, (m, x) => { math.push({ d: false, x }); return `@@MATH${math.length - 1}@@`; });

  const blocks = t.split(/\n\s*\n/);
  let html = "";
  blocks.forEach(block => {
    const lines = block.split(/\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const isList = lines.every(l => l.startsWith("- "));
    if (isList) {
      html += "<ul>";
      lines.forEach(l => { html += "<li>" + renderInline(escapeHtml(l.slice(2))) + "</li>"; });
      html += "</ul>";
    } else {
      html += "<p>" + lines.map(l => renderInline(escapeHtml(l))).join(" ") + "</p>";
    }
  });

  // restore math placeholders (unescaped)
  html = html.replace(/@@MATH(\d+)@@/g, (m, i) => {
    const item = math[+i];
    if (!item) return "";
    return item.d
      ? `<span class="math-display" data-tex="${encodeURIComponent(item.x)}"></span>`
      : `<span class="math-inline" data-tex="${encodeURIComponent(item.x)}"></span>`;
  });
  return html;
}

function typesetMath(root) {
  root.querySelectorAll(".math-inline, .math-display").forEach(node => {
    const tex = decodeURIComponent(node.getAttribute("data-tex"));
    try {
      katex.render(tex, node, { displayMode: node.classList.contains("math-display"), throwOnError: false });
    } catch { node.textContent = tex; }
  });
}

// ---- Actions ----
const stage = document.querySelector(".stage");
function flip() {
  if (!view.length) return;
  card.classList.toggle("flipped");
  stage.classList.toggle("show-back", card.classList.contains("flipped"));
}
function go(delta) {
  if (!view.length) return;
  pos = (pos + delta + view.length) % view.length;
  renderCard();
}
function setStatus(status) {
  if (!view.length) return;
  const c = cards[view[pos]];
  if (persist.status[c.id] === status) delete persist.status[c.id];
  else persist.status[c.id] = status;
  saveState();
  renderProgress();
  const st = persist.status[c.id];
  updateMarkButtons(st);
  el("b-status").innerHTML = st ? `<span class="status-dot ${st}"></span>${st === "known" ? "Known" : "To review"}` : "";
}

// ---- Modal (add / edit) ----
let editingId = null;

// Fill the category dropdown from the live list, plus a "new category" choice.
function populateCatSelect(selectedId) {
  const sel = el("m-cat");
  sel.innerHTML = "";
  allCategories().forEach(cat => {
    const o = document.createElement("option");
    o.value = cat.id;
    o.textContent = cat.full;
    sel.appendChild(o);
  });
  const o = document.createElement("option");
  o.value = "__new__";
  o.textContent = "+ New category…";
  sel.appendChild(o);
  sel.value = selectedId || (allCategories()[0] && allCategories()[0].id) || "gen";
  toggleNewCatField();
}
function toggleNewCatField() {
  const isNew = el("m-cat").value === "__new__";
  el("m-newcat").style.display = isNew ? "" : "none";
  el("m-newcat-hint").style.display = isNew ? "" : "none";
  if (isNew) el("m-newcat").focus();
}

function openModal(editCard) {
  editingId = editCard ? editCard.id : null;
  el("modal-title").textContent = editCard ? "Edit card" : "Add a card";
  const startCat = editCard ? editCard.cat : (activeCat !== "all" ? activeCat : "gen");
  populateCatSelect(startCat);
  el("m-newcat").value = "";
  el("m-q").value = editCard ? editCard.q : "";
  el("m-a").value = editCard ? editCard.a : "";
  el("m-delete").style.display = (editCard && editCard.custom) ? "" : "none";
  el("modal-bg").classList.add("open");
  el("m-q").focus();
}
function closeModal() { el("modal-bg").classList.remove("open"); editingId = null; }

// Turn a typed category name into a stable id, and register it if new.
function resolveCategory() {
  let cat = el("m-cat").value;
  if (cat === "__new__") {
    const name = el("m-newcat").value.trim();
    if (!name) return null; // signal: needs a name
    // Reuse an existing category if the name matches (case-insensitive).
    const existing = allCategories().find(c => c.full.toLowerCase() === name.toLowerCase());
    if (existing) return existing.id;
    const id = "cat_" + Date.now();
    persist.customCats.push({ id, short: name, full: name });
    return id;
  }
  return cat;
}

function saveCard() {
  const q = el("m-q").value.trim();
  const a = el("m-a").value.trim();
  if (!q) { el("m-q").focus(); return; }
  const cat = resolveCategory();
  if (cat === null) { el("m-newcat").focus(); return; } // new category needs a name

  if (editingId != null) {
    const existing = cards.find(c => c.id === editingId);
    if (existing && existing.custom) {
      const cc = persist.custom.find(c => c.id === editingId);
      if (cc) { cc.cat = cat; cc.q = q; cc.a = a; }
    } else {
      persist.edits[editingId] = { cat, q, a };
    }
  } else {
    const id = "custom_" + Date.now();
    persist.custom.push({ id, cat, q, a });
    editingId = id;
  }
  saveState();
  buildDeck();
  rebuildView(editingId);
  renderAll();
  closeModal();
}

function deleteCard() {
  if (editingId == null) return;
  persist.custom = (persist.custom || []).filter(c => c.id !== editingId);
  delete persist.status[editingId];
  pruneEmptyCustomCats();
  if (!allCategories().some(c => c.id === activeCat)) activeCat = "all";
  saveState();
  buildDeck();
  rebuildView();
  renderAll();
  closeModal();
}

// Remove any user-created category that no longer has cards, so empty
// filters don't linger. Seed categories are never removed.
function pruneEmptyCustomCats() {
  const used = new Set((persist.custom || []).map(c => c.cat));
  // also count seed-card edits that moved a seed card into a custom category
  Object.values(persist.edits || {}).forEach(e => { if (e.cat) used.add(e.cat); });
  persist.customCats = (persist.customCats || []).filter(cat => used.has(cat.id));
}

// ---- Wire up ----
function init() {
  buildDeck();
  rebuildView();
  renderAll();

  card.addEventListener("click", (e) => {
    if (e.target.closest(".edit-mini")) return;
    flip();
  });

  // Swipe: left = next, right = prev. Vertical scroll is left untouched.
  let tsX = 0, tsY = 0, moved = false;
  card.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    tsX = t.clientX; tsY = t.clientY; moved = false;
  }, { passive: true });
  card.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - tsX, dy = t.clientY - tsY;
    // Horizontal, decisive, and more sideways than up/down → treat as swipe, not a tap or scroll
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      moved = true;
      go(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  // Suppress the tap-to-flip that would otherwise fire right after a swipe
  card.addEventListener("click", (e) => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
  el("prev-btn").onclick = () => go(-1);
  el("next-btn").onclick = () => go(1);
  el("mark-known").onclick = () => setStatus("known");
  el("mark-review").onclick = () => setStatus("review");

  el("shuffle-btn").onclick = () => { shuffled = true; rebuildView(); renderAll(); };
  el("reset-order").onclick = () => { shuffled = false; rebuildView(); renderAll(); };
  el("review-filter").onclick = () => { reviewOnly = !reviewOnly; rebuildView(); renderAll(); };

  el("add-card-btn").onclick = () => openModal(null);
  el("edit-front").onclick = (e) => { e.stopPropagation(); if (view.length) openModal(cards[view[pos]]); };
  el("edit-back").onclick = (e) => { e.stopPropagation(); if (view.length) openModal(cards[view[pos]]); };
  el("m-cancel").onclick = closeModal;
  el("m-save").onclick = saveCard;
  el("m-delete").onclick = deleteCard;
  el("m-cat").onchange = toggleNewCatField;
  el("modal-bg").onclick = (e) => { if (e.target === el("modal-bg")) closeModal(); };

  document.addEventListener("keydown", (e) => {
    if (el("modal-bg").classList.contains("open")) {
      if (e.key === "Escape") closeModal();
      return;
    }
    if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
    else if (e.key.toLowerCase() === "k") setStatus("known");
    else if (e.key.toLowerCase() === "r") setStatus("review");
  });
}

init();
