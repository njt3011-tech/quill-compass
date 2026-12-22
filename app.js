// ---------- IndexedDB ----------// ---------- IndexedDB (LOCKED — DO NOT CHANGE THESE TWO LINES) ----------
const DB_NAME = "quill_compass_v2";
const DB_VERSION = 2;

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist();
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      ["worlds", "characters", "events", "arcs", "notes", "manuscript"].forEach((name) => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: "id" });
        }
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAll(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function dbPut(store, item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(item);
    tx.oncomplete = () => resolve(item);
    tx.onerror = () => reject(tx.error);
  });
}
async function dbDelete(store, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function dbClear(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ---------- Schemas ----------
const SCHEMAS = {
  worlds: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "category", label: "Category", type: "select",
      options: ["Region", "City", "Culture", "Magic System", "History", "Faction", "Other"] },
    { name: "tags", label: "Tags (comma separated)", type: "text", placeholder: "e.g. desert, ancient, magic" },
    { name: "summary", label: "Summary", type: "textarea" },
    { name: "details", label: "Details", type: "textarea" },
    { name: "image", label: "Image", type: "image" },
  ],
  characters: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Role", type: "text", placeholder: "Protagonist, Antagonist, Ally…" },
    { name: "image", label: "Portrait", type: "image" },

    // --- Demographics ---
    { name: "age", label: "Age", type: "text" },
    { name: "gender", label: "Gender", type: "text" },
    { name: "birth", label: "Birth", type: "text" },
    { name: "species", label: "Species", type: "text" },
    { name: "country", label: "Country", type: "text" },
    { name: "language", label: "Language", type: "textarea" },

    // --- Backstory ---
    { name: "backstory", label: "Backstory", type: "textarea" },
    { name: "goal", label: "Goal", type: "textarea" },
    { name: "trauma", label: "Trauma", type: "textarea" },
    { name: "obsession", label: "Obsession", type: "textarea" },

    // --- MBTI & Traits ---
    { name: "mbti", label: "MBTI", type: "text" },
    { name: "traits", label: "Traits", type: "tags" },
    { name: "strengths", label: "Strengths", type: "tags" },
    { name: "weaknesses", label: "Weaknesses", type: "tags" },

    // --- Personality Details ---
    { name: "archetype", label: "Archetype", type: "textarea" },
    { name: "conflict", label: "Conflict", type: "textarea" },
    { name: "motivation", label: "Motivation", type: "textarea" },

    // --- Physical Appearance ---
    { name: "height", label: "Height", type: "text" },
    { name: "weight", label: "Weight", type: "text" },
    { name: "build", label: "Build", type: "text" },
    { name: "eyeColor", label: "Eye Colour", type: "textarea" },
    { name: "hairColor", label: "Hair Colour", type: "textarea" },
    { name: "clothing", label: "Clothing", type: "textarea" },
    { name: "expression", label: "Expression", type: "textarea" },
    { name: "posture", label: "Posture", type: "textarea" },
    { name: "tics", label: "Tics", type: "textarea" },
    { name: "voice", label: "Voice", type: "textarea" },
    { name: "scent", label: "Scent", type: "textarea" },
    { name: "aesthetic", label: "Aesthetic", type: "textarea" },

    // --- Links ---
    { name: "tags", label: "Tags (comma separated)", type: "text", placeholder: "e.g. hero, pov" },
    { name: "worldId", label: "Home World Entry", type: "world-select" },
    { name: "relationships", label: "Relationships", type: "relationships" },
  ],
  events: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "date", label: "Date (free text)", type: "text", placeholder: "e.g. Year 412 of the Third Age" },
    { name: "sortKey", label: "Sort key (number, optional)", type: "text", placeholder: "e.g. 412 or -50" },
    { name: "worldId", label: "World Entry", type: "world-select" },
    { name: "characterIds", label: "Linked Characters", type: "character-multi" },
    { name: "tags", label: "Tags (comma separated)", type: "text", placeholder: "e.g. battle, founding, prophecy" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Image", type: "image" },
  ],
  arcs: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "status", label: "Status", type: "select", options: ["planned", "drafting", "done"] },
    { name: "characterIds", label: "Characters", type: "character-multi" },
    { name: "worldIds", label: "World Entries", type: "world-multi" },
    { name: "eventIds", label: "Events", type: "event-multi" },
    { name: "tags", label: "Tags", type: "text", placeholder: "e.g. main plot, redemption" },
    { name: "summary", label: "Summary", type: "textarea" },
  ],
  notes: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "tags", label: "Tags (comma separated)", type: "text" },
    { name: "body", label: "Body", type: "textarea" },
  ],
};

// ---------- Templates ----------
const TEMPLATES = [
  {
    label: "Protagonist",
    store: "characters",
    seed: {
      role: "Protagonist",
      tags: "hero, pov",
      motivation: "**What do they want?**\n\n- Surface goal:\n- Deep need:\n- What they fear:",
      backstory: "## Before the story\n\n- Home:\n- Defining wound:\n- Turning point:",
    },
  },
  {
    label: "Antagonist",
    store: "characters",
    seed: {
      role: "Antagonist",
      tags: "villain",
      motivation: "**What do they want?**\n\n- Goal:\n- Why they think they're right:\n- What they'd never do:",
      backstory: "## Rise to power\n\n- Origin:\n- Grievance:\n- Method:",
    },
  },
  {
    label: "Ally / Supporting",
    store: "characters",
    seed: { role: "Ally", tags: "support" },
  },
  {
    label: "City",
    store: "worlds",
    seed: {
      category: "City",
      summary: "**Population:**\n**Ruler:**\n**Known for:**",
      details: "## Sights\n\n-\n\n## Districts\n\n-\n\n## Rumours\n\n-",
    },
  },
  {
    label: "Region",
    store: "worlds",
    seed: {
      category: "Region",
      summary: "**Terrain:**\n**Climate:**\n**Peoples:**",
      details: "## Landmarks\n\n-\n\n## History\n\n-",
    },
  },
  {
    label: "Faction",
    store: "worlds",
    seed: {
      category: "Faction",
      summary: "**Leader:**\n**Creed:**\n**Seat of power:**",
      details: "## Goals\n\n-\n\n## Allies & enemies\n\n-\n\n## Secrets\n\n-",
    },
  },
  {
    label: "Battle / Event",
    store: "events",
    seed: {
      tags: "battle",
      description: "## Prelude\n\n-\n\n## The battle\n\n-\n\n## Aftermath\n\n-",
    },
  },
  {
    label: "Prophecy",
    store: "events",
    seed: { tags: "prophecy", description: "> " },
  },
  {
    label: "Blank note",
    store: "notes",
    seed: {},
  },
];

// ---------- State ----------
const state = {
  view: "worlds",
  search: "",
  searchFilter: "all",
  timelineWorld: "",
  collapsedGroups: new Set(),
  expandedCards: new Set(),
};

let editingId = null;
let currentStore = null;

// ---------- Utilities ----------
function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : "id-" + Math.random().toString(36).slice(2);
}
function parseTags(str) {
  if (Array.isArray(str)) return str;
  return (str || "").split(",").map(t => t.trim()).filter(Boolean);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderMarkdown(text) {
  if (!text) return "";
  const raw = window.marked ? window.marked.parse(text, { breaks: true, gfm: true }) : text;
  return window.DOMPurify ? window.DOMPurify.sanitize(raw) : raw;
}
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 2200);
}
function wordCount(str) {
  if (!str) return 0;
  return str.trim().split(/\s+/).filter(Boolean).length;
}
function stripMarkdown(s) {
  return (s || "").replace(/[#>*_`~\-]+/g, " ").replace(/\s+/g, " ").trim();
}
function inverseRelation(type) {
  const map = {
    "mentor": "student",
    "student": "mentor",
    "ally": "ally",
    "rival": "rival",
    "family": "family",
    "love interest": "love interest",
    "enemy": "enemy",
    "friend": "friend",
  };
  return map[type] || type || "other";
}

// ---------- Theme ----------
(function initTheme() {
  const saved = localStorage.getItem("qc-theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
})();
document.getElementById("theme-toggle").addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  const next = cur === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("qc-theme", next);
});

// ---------- Navigation ----------
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.view = btn.dataset.view;
    state.search = "";
    document.getElementById("search-input").value = "";
    renderView();
  });
});

// ---------- Search ----------
document.getElementById("search-input").addEventListener("input", (e) => {
  state.search = e.target.value.toLowerCase().trim();
  renderView();
});

// ---------- Filter chips ----------
const FILTERS = [
  { id: "all", label: "All" },
  { id: "favourites", label: "★ Favourites" },
  { id: "images", label: "Has image" },
  { id: "worlds", label: "Worlds" },
  { id: "characters", label: "Characters" },
  { id: "events", label: "Events" },
  { id: "arcs", label: "Arcs" },
  { id: "notes", label: "Notes" },
];

function renderFilterBar() {
  const bar = document.getElementById("filter-bar");
  bar.innerHTML = "";
  if (!state.search) return;
  for (const f of FILTERS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter-chip" + (state.searchFilter === f.id ? " active" : "");
    b.textContent = f.label;
    b.addEventListener("click", () => {
      state.searchFilter = f.id;
      renderView();
    });
    bar.appendChild(b);
  }
}

// ---------- View dispatch ----------
async function renderView() {
  const area = document.getElementById("content-area");
  const titleEl = document.getElementById("page-title");
  const subEl = document.getElementById("page-subtitle");
  const addBtn = document.getElementById("add-btn");
  const addLabel = document.getElementById("add-btn-label");
  const templateBtn = document.getElementById("template-btn");
  const hero = document.getElementById("hero");

  area.innerHTML = "";
  hero.style.display = "";
  addBtn.style.display = "";
  templateBtn.style.display = "";
  addLabel.textContent = "New Entry";

  renderFilterBar();

  if (state.search && state.view !== "home") {
    titleEl.textContent = "Search";
    subEl.textContent = `Results for "${state.search}"`;
    addBtn.style.display = "none";
    templateBtn.style.display = "none";
    hero.style.display = "none";
    await renderGlobalSearch(area);
    return;
  }

  switch (state.view) {
    case "home":
      titleEl.textContent = "Home";
      subEl.textContent = "A quick look at your world.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      await renderHome(area);
      return;
    case "worlds":
      titleEl.textContent = "World-Building";
      subEl.textContent = "Forge your realm, one entry at a time.";
      addLabel.textContent = "New World Entry";
      await renderGrid("worlds", area);
      return;
    case "characters":
      titleEl.textContent = "Characters";
      subEl.textContent = "Give your cast a voice, a motive, and a past.";
      addLabel.textContent = "New Character";
      await renderGrid("characters", area);
      return;
    case "relationships":
      titleEl.textContent = "Relationships";
      subEl.textContent = "Who stands with whom, and against whom.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      await renderRelationshipsGraph(area);
      return;
    case "events":
      titleEl.textContent = "Timeline";
      subEl.textContent = "Chronology of the tale, from first spark to final echo.";
      addLabel.textContent = "New Event";
      await renderTimeline(area);
      return;
    case "arcs":
      titleEl.textContent = "Story Arcs";
      subEl.textContent = "Threads that weave the tale together.";
      addLabel.textContent = "New Arc";
      await renderGrid("arcs", area);
      return;
    case "notes":
      titleEl.textContent = "Notes";
      subEl.textContent = "Scratchpad, fragments, and ideas.";
      addLabel.textContent = "New Note";
      await renderGrid("notes", area);
      return;
    case "manuscript":
      titleEl.textContent = "Manuscript";
      subEl.textContent = "Draft your novel — Parts, Chapters, and the characters in them.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      hero.style.display = "none";
      await renderManuscript(area);
      return;
    case "favourites":
      titleEl.textContent = "Favourites";
      subEl.textContent = "Your pinned entries, across all categories.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      hero.style.display = "none";
      await renderFavourites(area);
      return;
  }
}

// ---------- Home ----------
async function renderHome(container) {
  const [worlds, chars, events, arcs, notes, ms] = await Promise.all([
    dbGetAll("worlds"), dbGetAll("characters"), dbGetAll("events"),
    dbGetAll("arcs"), dbGetAll("notes"), dbGetAll("manuscript")
  ]);

  const msWords = ms.reduce((s, ch) => s + wordCount(ch.body || ""), 0);

  const allEntries = [
    ...worlds.map(x => ({ ...x, _type: "world", _text: [x.summary, x.details].filter(Boolean).join(" ") })),
    ...chars.map(x => ({ ...x, _type: "character", _text: [x.motivation, x.backstory, x.goal, x.trauma, x.obsession, x.conflict].filter(Boolean).join(" ") })),
    ...events.map(x => ({ ...x, _type: "event", _text: x.description || "" })),
    ...arcs.map(x => ({ ...x, _type: "arc", _text: x.summary || "" })),
    ...notes.map(x => ({ ...x, _type: "note", _text: x.body || "" })),
  ];

  const totalWords = allEntries.reduce((sum, e) => sum + wordCount(e._text), 0);
  const perSectionWords = {
    "Worlds": worlds.reduce((s, w) => s + wordCount((w.summary || "") + " " + (w.details || "")), 0),
    "Characters": chars.reduce((s, c) => s + wordCount([c.motivation, c.backstory, c.goal, c.trauma, c.obsession, c.conflict].filter(Boolean).join(" ")), 0),
    "Events": events.reduce((s, e) => s + wordCount(e.description || ""), 0),
    "Story Arcs": arcs.reduce((s, a) => s + wordCount(a.summary || ""), 0),
    "Notes": notes.reduce((s, n) => s + wordCount(n.body || ""), 0),
    "Manuscript": msWords,
  };

  const stats = document.createElement("div");
  stats.className = "stats-grid";
  const statCards = [
    { label: "Worlds", value: worlds.length },
    { label: "Characters", value: chars.length },
    { label: "Events", value: events.length },
    { label: "Story Arcs", value: arcs.length },
    { label: "Notes", value: notes.length },
    { label: "Chapters", value: ms.length },
    { label: "Total words", value: totalWords.toLocaleString() },
  ];
  for (const s of statCards) {
    const c = document.createElement("div");
    c.className = "stat-card";
    c.innerHTML = `<div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div>`;
    stats.appendChild(c);
  }
  container.appendChild(stats);

  const sectionHeader = document.createElement("h2");
  sectionHeader.textContent = "Words by section";
  sectionHeader.style.marginTop = "0.5rem";
  container.appendChild(sectionHeader);

  const sectionStats = document.createElement("div");
  sectionStats.className = "stats-grid";
  for (const [label, count] of Object.entries(perSectionWords)) {
    const c = document.createElement("div");
    c.className = "stat-card";
    c.innerHTML = `<div class="stat-label">${label}</div><div class="stat-value">${count.toLocaleString()}</div>`;
    sectionStats.appendChild(c);
  }
  container.appendChild(sectionStats);

  const recents = allEntries
    .filter(e => e.updatedAt || e.createdAt)
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
    .slice(0, 12);

  const h = document.createElement("h2");
  h.textContent = "Recently edited";
  h.style.marginTop = "1.25rem";
  container.appendChild(h);

  if (recents.length === 0) {
    const p = document.createElement("p");
    p.textContent = "Nothing edited yet — create your first entry.";
    p.style.color = "var(--ink-soft)";
    container.appendChild(p);
    return;
  }

  const list = document.createElement("div");
  list.className = "recent-list";
  for (const r of recents) {
    const row = document.createElement("div");
    row.className = "recent-item";
    const when = new Date(r.updatedAt || r.createdAt).toLocaleString();
    row.innerHTML = `
      <span><span class="recent-type">${r._type}</span> &nbsp; ${escapeHtml(r.name || r.title || "(Untitled)")}</span>
      <span style="color:var(--ink-soft);font-size:0.78rem">${escapeHtml(when)}</span>`;
    row.style.cursor = "pointer";
    row.addEventListener("click", () => {
      const storeMap = { world: "worlds", character: "characters", event: "events", arc: "arcs", note: "notes" };
      openModal(storeMap[r._type], r);
    });
    list.appendChild(row);
  }
  container.appendChild(list);
}

// ---------- Global search ----------
async function renderGlobalSearch(container) {
  const q = state.search;
  if (!q) return;

  const [worlds, chars, events, arcs, notes] = await Promise.all([
    dbGetAll("worlds"), dbGetAll("characters"), dbGetAll("events"),
    dbGetAll("arcs"), dbGetAll("notes")
  ]);

  function match(item, fields) {
    const hay = fields
      .map(f => Array.isArray(item[f]) ? item[f].join(" ") : (item[f] || ""))
      .join(" ").toLowerCase();
    return hay.includes(q);
  }

  let groups = [
    { id: "worlds", label: "Worlds", store: "worlds", items: worlds.filter(w => match(w, ["name", "category", "summary", "details", "tags"])) },
    { id: "characters", label: "Characters", store: "characters", items: chars.filter(c => match(c, ["name", "role", "motivation", "backstory", "tags", "goal", "trauma", "obsession", "conflict", "mbti", "archetype", "country", "language"])) },
    { id: "events", label: "Events", store: "events", items: events.filter(e => match(e, ["title", "date", "description", "tags"])) },
    { id: "arcs", label: "Arcs", store: "arcs", items: arcs.filter(a => match(a, ["title", "summary", "tags"])) },
    { id: "notes", label: "Notes", store: "notes", items: notes.filter(n => match(n, ["title", "body", "tags"])) },
  ];

  if (state.searchFilter === "favourites") {
    groups = groups.map(g => ({ ...g, items: g.items.filter(i => i.favourite) }));
  } else if (state.searchFilter === "images") {
    groups = groups.map(g => ({ ...g, items: g.items.filter(i => i.image) }));
  } else if (state.searchFilter !== "all") {
    groups = groups.map(g => g.id === state.searchFilter ? g : { ...g, items: [] });
  }

  const total = groups.reduce((s, g) => s + g.items.length, 0);
  if (total === 0) {
    const p = document.createElement("p");
    p.textContent = "No results.";
    p.style.color = "var(--ink-soft)";
    container.appendChild(p);
    return;
  }

  for (const g of groups) {
    if (!g.items.length) continue;
    const wrap = document.createElement("div");
    wrap.className = "search-results-group";
    const h = document.createElement("h2");
    h.textContent = `${g.label} (${g.items.length})`;
    wrap.appendChild(h);

    for (const it of g.items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result";
      const title = it.name || it.title || "(Untitled)";
      const bodyStr = it.summary || it.motivation || it.backstory || it.description || it.body || "";
      const snippet = stripMarkdown(bodyStr).slice(0, 140);
      const hi = (str, term) => {
        const idx = str.toLowerCase().indexOf(term);
        if (idx < 0) return escapeHtml(str);
        return escapeHtml(str.slice(0, idx)) +
          "<mark>" + escapeHtml(str.slice(idx, idx + term.length)) + "</mark>" +
          escapeHtml(str.slice(idx + term.length));
      };
      btn.innerHTML = `<div class="sr-title">${hi(title, q)}</div>
        ${snippet ? `<div class="sr-snippet">${hi(snippet, q)}</div>` : ""}`;
      btn.addEventListener("click", () => openModal(g.store, it));
      wrap.appendChild(btn);
    }
    container.appendChild(wrap);
  }
}

// ---------- Grid ----------
function passesSearch(item) {
  if (!state.search) return true;
  const tagStr = parseTags(item.tags).join(" ");
  const hay = [
    item.name, item.title, item.category, item.role,
    item.summary, item.details, item.motivation, item.backstory,
    item.description, item.date, item.body, tagStr,
    item.goal, item.trauma, item.obsession, item.conflict, item.mbti, item.archetype
  ].filter(Boolean).join(" ").toLowerCase();
  return hay.includes(state.search);
}

async function renderGrid(store, container) {
  const items = (await dbGetAll(store)).filter(passesSearch);
  const grid = document.createElement("div");
  grid.className = "card-grid";
  container.appendChild(grid);

  if (items.length === 0) {
    grid.appendChild(renderEmpty(store));
    return;
  }

  items.sort((a, b) => {
    if (!!b.favourite !== !!a.favourite) return b.favourite ? 1 : -1;
    const oa = typeof a.order === "number" ? a.order : Number.MAX_SAFE_INTEGER;
    const ob = typeof b.order === "number" ? b.order : Number.MAX_SAFE_INTEGER;
    if (oa !== ob) return oa - ob;
    return (a.name || a.title || "").localeCompare(b.name || b.title || "");
  });

  const canReorder = !state.search;
  items.forEach((item, idx) => {
    grid.appendChild(renderCard(store, item, items, idx, canReorder));
  });
}

function renderEmpty(store) {
  const el = document.createElement("div");
  el.className = "empty";
  const label =
    store === "favourites" ? "No favourites yet"
    : store === "events" ? "No events yet"
    : store === "worlds" ? "No world entries yet"
    : store === "arcs" ? "No story arcs yet"
    : store === "notes" ? "No notes yet"
    : store === "manuscript" ? "No chapters yet"
    : "No characters yet";
  const hint =
    store === "favourites" ? "Star an entry to pin it here."
    : store === "events" ? "Add your first event to start the chronology."
    : "Click the button above to create your first one.";

  el.innerHTML = `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M32 14 L35 28 L32 32 L29 28 Z" fill="currentColor"/>
      <path d="M32 50 L29 36 L32 32 L35 36 Z" fill="currentColor" opacity="0.5"/>
      <path d="M14 32 L28 29 L32 32 L28 35 Z" fill="currentColor" opacity="0.5"/>
      <path d="M50 32 L36 35 L32 32 L36 29 Z" fill="currentColor"/>
    </svg>
    <h3>${label}</h3>
    <p>${hint}</p>
  `;
  return el;
}

function renderCard(store, item, siblings, idx, canReorder) {
  const card = document.createElement("div");
  card.className = "card";

  const head = document.createElement("div");
  head.className = "card-head";

  const title = document.createElement("h3");
  title.textContent = item.name || item.title || "(Untitled)";
  head.appendChild(title);

  const star = document.createElement("button");
  star.className = "star-btn" + (item.favourite ? " active" : "");
  star.title = item.favourite ? "Unpin" : "Pin to Favourites";
  star.innerHTML = `<svg viewBox="0 0 24 24" class="icon"><path d="M12 3 L14.9 9.3 L21.8 10.2 L16.7 15 L18 21.8 L12 18.5 L6 21.8 L7.3 15 L2.2 10.2 L9.1 9.3 Z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`;
  star.addEventListener("click", async (e) => {
    e.stopPropagation();
    item.favourite = !item.favourite;
    await dbPut(store, item);
    renderView();
    toast(item.favourite ? "Pinned" : "Unpinned");
  });
  head.appendChild(star);
  card.appendChild(head);

  if (item.image) {
    const img = document.createElement("div");
    img.className = "card-image";
    img.style.backgroundImage = `url("${item.image}")`;
    card.appendChild(img);
  }

  if (store === "worlds" && item.category) card.appendChild(chipRow([item.category], "cat"));
  if (store === "characters" && item.role) card.appendChild(chipRow([item.role], "cat"));
  if (store === "arcs") {
    const row = document.createElement("div");
    row.className = "tag-row";
    const s = document.createElement("span");
    s.className = `arc-status ${item.status || "planned"}`;
    s.textContent = item.status || "planned";
    row.appendChild(s);
    card.appendChild(row);
  }

  const tagList = parseTags(item.tags);
  if (tagList.length) card.appendChild(chipRow(tagList));

  if (store === "characters") {
    const rels = Array.isArray(item.relationships) ? item.relationships : [];
    if (rels.length) {
      const p = document.createElement("p");
      p.innerHTML = `<em>${rels.length} relationship${rels.length === 1 ? "" : "s"}</em>`;
      card.appendChild(p);
    }
  }

  const preview =
    item.summary || item.motivation || item.backstory ||
    item.description || item.body || "";
  if (preview) {
    const p = document.createElement("div");
    p.className = "md-body";
    const isExpanded = state.expandedCards.has(item.id);
    const limit = 160;
    const needsToggle = preview.length > limit;
    const shown = isExpanded || !needsToggle ? preview : preview.slice(0, limit) + "…";
    p.innerHTML = renderMarkdown(shown);
    card.appendChild(p);

    if (needsToggle) {
      const toggle = document.createElement("button");
      toggle.className = "card-toggle";
      toggle.textContent = isExpanded ? "Show less" : "Read more";
      toggle.addEventListener("click", () => {
        if (state.expandedCards.has(item.id)) state.expandedCards.delete(item.id);
        else state.expandedCards.add(item.id);
        renderView();
      });
      card.appendChild(toggle);
    }
  }

  const actions = document.createElement("div");
  actions.className = "card-actions";

  if (canReorder && siblings.length > 1) {
    const up = document.createElement("button");
    up.className = "btn reorder";
    up.textContent = "↑";
    up.disabled = idx === 0;
    up.addEventListener("click", () => reorder(store, siblings, idx, -1));

    const down = document.createElement("button");
    down.className = "btn reorder";
    down.textContent = "↓";
    down.disabled = idx === siblings.length - 1;
    down.addEventListener("click", () => reorder(store, siblings, idx, 1));

    actions.appendChild(up);
    actions.appendChild(down);
  }

  const editBtn = document.createElement("button");
  editBtn.className = "btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openModal(store, item));

  const delBtn = document.createElement("button");
  delBtn.className = "btn danger";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", async () => {
    if (confirm(`Delete "${item.name || item.title || "this entry"}"?`)) {
      await dbDelete(store, item.id);
      renderView();
      toast("Deleted");
    }
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);
  card.appendChild(actions);

  return card;
}

function chipRow(list, extraClass = "") {
  const row = document.createElement("div");
  row.className = "tag-row";
  for (const t of list) {
    const s = document.createElement("span");
    s.className = "tag" + (extraClass ? " " + extraClass : "");
    s.textContent = t;
    row.appendChild(s);
  }
  return row;
}

async function reorder(store, siblings, idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= siblings.length) return;

  siblings.forEach((s, i) => {
    if (typeof s.order !== "number") s.order = i;
  });

  const tmp = siblings[idx].order;
  siblings[idx].order = siblings[target].order;
  siblings[target].order = tmp;

  await dbPut(store, siblings[idx]);
  await dbPut(store, siblings[target]);
  renderView();
}

// ---------- Timeline ----------
async function renderTimeline(container) {
  const [events, worlds, chars] = await Promise.all([
    dbGetAll("events"), dbGetAll("worlds"), dbGetAll("characters")
  ]);

  const filterBar = document.createElement("div");
  filterBar.className = "timeline-filter";
  filterBar.innerHTML = `<span>World:</span>`;
  const sel = document.createElement("select");
  const allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.textContent = "All worlds";
  sel.appendChild(allOpt);
  worlds.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  for (const w of worlds) {
    const o = document.createElement("option");
    o.value = w.id;
    o.textContent = w.name || "(Untitled)";
    sel.appendChild(o);
  }
  sel.value = state.timelineWorld;
  sel.addEventListener("change", () => {
    state.timelineWorld = sel.value;
    renderView();
  });
  filterBar.appendChild(sel);
  container.appendChild(filterBar);

  let list = events.filter(passesSearch);
  if (state.timelineWorld) list = list.filter(ev => ev.worldId === state.timelineWorld);

  if (list.length === 0) {
    container.appendChild(renderEmpty("events"));
    return;
  }

  list.sort((a, b) => {
    const ka = parseFloat(a.sortKey);
    const kb = parseFloat(b.sortKey);
    const aHas = !isNaN(ka), bHas = !isNaN(kb);
    if (aHas && bHas) return ka - kb;
    if (aHas) return -1;
    if (bHas) return 1;
    return (a.date || "").localeCompare(b.date || "") ||
           (a.title || "").localeCompare(b.title || "");
  });

  const groups = new Map();
  for (const ev of list) {
    const w = worlds.find(x => x.id === ev.worldId);
    const label = w ? w.name : "Unassigned";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(ev);
  }

  const tl = document.createElement("div");
  tl.className = "timeline";
  container.appendChild(tl);

  for (const label of groups.keys()) {
    const collapsed = state.collapsedGroups.has(label);

    const groupLabel = document.createElement("div");
    groupLabel.className = "tl-group-label" + (collapsed ? " collapsed" : "");
    groupLabel.textContent = label;
    groupLabel.addEventListener("click", () => {
      if (state.collapsedGroups.has(label)) state.collapsedGroups.delete(label);
      else state.collapsedGroups.add(label);
      renderView();
    });
    tl.appendChild(groupLabel);

    const body = document.createElement("div");
    body.className = "tl-group-body" + (collapsed ? " hidden" : "");
    tl.appendChild(body);

    for (const ev of groups.get(label)) {
      body.appendChild(await renderTimelineItem(ev, chars));
    }
  }
}

async function renderTimelineItem(ev, chars) {
  const item = document.createElement("div");
  item.className = "tl-item";

  const head = document.createElement("div");
  head.className = "tl-item-head";

  const title = document.createElement("h4");
  title.textContent = ev.title || "(Untitled event)";
  head.appendChild(title);

  const right = document.createElement("div");
  right.style.display = "flex";
  right.style.alignItems = "center";
  right.style.gap = "0.4rem";

  if (ev.date) {
    const date = document.createElement("span");
    date.className = "tl-date";
    date.textContent = ev.date;
    right.appendChild(date);
  }

  const star = document.createElement("button");
  star.className = "star-btn" + (ev.favourite ? " active" : "");
  star.innerHTML = `<svg viewBox="0 0 24 24" class="icon"><path d="M12 3 L14.9 9.3 L21.8 10.2 L16.7 15 L18 21.8 L12 18.5 L6 21.8 L7.3 15 L2.2 10.2 L9.1 9.3 Z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`;
  star.addEventListener("click", async (e) => {
    e.stopPropagation();
    ev.favourite = !ev.favourite;
    await dbPut("events", ev);
    renderView();
    toast(ev.favourite ? "Pinned" : "Unpinned");
  });
  right.appendChild(star);

  head.appendChild(right);
  item.appendChild(head);

  if (!chars) chars = await dbGetAll("characters");
  const eventKey = parseFloat(ev.sortKey);
  const charChips = [];
  if (Array.isArray(ev.characterIds) && ev.characterIds.length) {
    for (const id of ev.characterIds) {
      const c = chars.find(x => x.id === id);
      if (!c) continue;
      let label = c.name || "(Untitled)";
      const ageVal = parseFloat(c.age);
      if (!isNaN(ageVal) && !isNaN(eventKey)) {
        if (ageVal < 0 || ageVal > 200) {
          const atEvent = Math.round(eventKey - ageVal);
          if (atEvent >= 0 && atEvent < 200) label += ` (age ${atEvent})`;
        }
      }
      charChips.push(label);
    }
  }

  const meta = document.createElement("div");
  meta.className = "tl-meta";
  for (const cn of charChips) {
    const tag = document.createElement("span");
    tag.className = "tag cat";
    tag.textContent = cn;
    meta.appendChild(tag);
  }
  for (const t of parseTags(ev.tags)) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = t;
    meta.appendChild(tag);
  }
  if (meta.children.length) item.appendChild(meta);

  if (ev.description) {
    const body = document.createElement("div");
    body.className = "md-body";
    body.innerHTML = renderMarkdown(ev.description);
    item.appendChild(body);
  }

  const actions = document.createElement("div");
  actions.className = "tl-item-actions";
  const editBtn = document.createElement("button");
  editBtn.className = "btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openModal("events", ev));
  const delBtn = document.createElement("button");
  delBtn.className = "btn danger";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", async () => {
    if (confirm(`Delete "${ev.title || "this event"}"?`)) {
      await dbDelete("events", ev.id);
      renderView();
      toast("Deleted");
    }
  });
  actions.appendChild(editBtn);
  actions.appendChild(delBtn);
  item.appendChild(actions);

  return item;
}

// ---------- Relationships graph ----------
async function renderRelationshipsGraph(container) {
  const chars = await dbGetAll("characters");
  if (chars.length === 0) {
    container.appendChild(renderEmpty("characters"));
    return;
  }

  const byId = new Map(chars.map(c => [c.id, c]));
  const edges = [];
  const seen = new Set();

  for (const c of chars) {
    const rels = Array.isArray(c.relationships) ? c.relationships : [];
    for (const r of rels) {
      if (!r || !r.targetId || !byId.has(r.targetId)) continue;
      const key = [c.id, r.targetId].sort().join("|") + "|" + (r.type || "");
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: c.id, to: r.targetId, type: r.type || "link" });
    }
  }

  const wrap = document.createElement("div");
  wrap.className = "graph-wrap";
  container.appendChild(wrap);

  if (edges.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No relationships yet. Edit a character and add one.";
    p.style.color = "var(--ink-soft)";
    wrap.appendChild(p);
    return;
  }

  const size = Math.max(360, chars.length * 70);
  const cx = size / 2, cy = size / 2, r = size * 0.38;
  const positions = new Map();
  chars.forEach((c, i) => {
    const ang = (i / chars.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(c.id, { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) });
  });

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);

  for (const e of edges) {
    const a = positions.get(e.from);
    const b = positions.get(e.to);
    if (!a || !b) continue;
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
    line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
    line.setAttribute("stroke", "var(--brass)");
    line.setAttribute("stroke-width", "1.6");
    line.setAttribute("stroke-opacity", "0.65");
    svg.appendChild(line);

    const label = document.createElementNS(svgNS, "text");
    label.setAttribute("x", (a.x + b.x) / 2);
    label.setAttribute("y", (a.y + b.y) / 2 - 4);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("font-size", "10");
    label.setAttribute("fill", "var(--ink-soft)");
    label.textContent = e.type;
    svg.appendChild(label);
  }

  for (const c of chars) {
    const p = positions.get(c.id);
    const g = document.createElementNS(svgNS, "g");

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", p.x); circle.setAttribute("cy", p.y);
    circle.setAttribute("r", 18);
    circle.setAttribute("fill", "var(--paper-2)");
    circle.setAttribute("stroke", "var(--brass)");
    circle.setAttribute("stroke-width", "2");
    circle.style.cursor = "pointer";
    circle.addEventListener("click", () => openModal("characters", c));
    g.appendChild(circle);

    const text = document.createElementNS(svgNS, "text");
    text.setAttribute("x", p.x);
    text.setAttribute("y", p.y + 30);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "11");
    text.setAttribute("fill", "var(--ink)");
    text.textContent = (c.name || "(?)").slice(0, 14);
    g.appendChild(text);

    svg.appendChild(g);
  }

  wrap.appendChild(svg);

  const listWrap = document.createElement("div");
  listWrap.style.marginTop = "1rem";
  const h = document.createElement("h2");
  h.textContent = "All connections";
  h.style.fontSize = "1rem";
  h.style.marginBottom = "0.5rem";
  listWrap.appendChild(h);

  const ul = document.createElement("div");
  ul.className = "recent-list";
  for (const c of chars) {
    const rels = Array.isArray(c.relationships) ? c.relationships : [];
    for (const r of rels) {
      const target = byId.get(r.targetId);
      if (!target) continue;
      const row = document.createElement("div");
      row.className = "recent-item";
      row.innerHTML = `<span>${escapeHtml(c.name || "(?)")} <em>${escapeHtml(r.type || "link")}</em> ${escapeHtml(target.name || "(?)")}</span>
        <span style="color:var(--ink-soft);font-size:0.8rem">${escapeHtml(inverseRelation(r.type))}</span>`;
      ul.appendChild(row);
    }
  }
  listWrap.appendChild(ul);
  wrap.appendChild(listWrap);
}

// ---------- Manuscript ----------
async function renderManuscript(container) {
  const chapters = await dbGetAll("manuscript");

  const wrapper = document.createElement("div");
  wrapper.className = "ms-wrapper";
  container.appendChild(wrapper);

  const toolbar = document.createElement("div");
  toolbar.style.display = "flex";
  toolbar.style.gap = "0.5rem";
  toolbar.style.flexWrap = "wrap";
  const addPartBtn = document.createElement("button");
  addPartBtn.className = "btn primary";
  addPartBtn.textContent = "+ New Part / Act";
  addPartBtn.addEventListener("click", () => {
    const name = prompt("Part / Act title:", "Part One");
    if (!name) return;
    const newChapter = {
      id: uid(),
      partTitle: name.trim(),
      chapterTitle: "Chapter 1",
      body: "",
      characterIds: [],
      order: chapters.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isChapter: true,
    };
    dbPut("manuscript", newChapter).then(() => renderView());
  });
  toolbar.appendChild(addPartBtn);
  wrapper.appendChild(toolbar);

  if (chapters.length === 0) {
    wrapper.appendChild(renderEmpty("manuscript"));
    return;
  }

  const partsMap = new Map();
  const sorted = [...chapters].sort((a, b) => (a.order || 0) - (b.order || 0));
  for (const ch of sorted) {
    const key = ch.partTitle || "Untitled Part";
    if (!partsMap.has(key)) partsMap.set(key, []);
    partsMap.get(key).push(ch);
  }

  for (const [partTitle, chs] of partsMap.entries()) {
    const partDiv = document.createElement("div");
    partDiv.className = "ms-part";

    const head = document.createElement("div");
    head.className = "ms-part-head";
    const titleEl = document.createElement("h3");
    titleEl.className = "ms-part-title";
    titleEl.textContent = partTitle;
    head.appendChild(titleEl);

    const actions = document.createElement("div");
    actions.className = "ms-part-actions";
    const addChBtn = document.createElement("button");
    addChBtn.className = "btn";
    addChBtn.textContent = "+ Chapter";
    addChBtn.addEventListener("click", () => {
      const nextNum = chs.length + 1;
      const newChapter = {
        id: uid(),
        partTitle,
        chapterTitle: `Chapter ${nextNum}`,
        body: "",
        characterIds: [],
        order: (Math.max(...chapters.map(c => c.order || 0)) || 0) + 1,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isChapter: true,
      };
      dbPut("manuscript", newChapter).then(() => renderView());
    });
    actions.appendChild(addChBtn);

    const delPartBtn = document.createElement("button");
    delPartBtn.className = "btn danger";
    delPartBtn.textContent = "Delete part";
    delPartBtn.addEventListener("click", async () => {
      if (!confirm(`Delete the entire "${partTitle}" part and all its chapters?`)) return;
      for (const ch of chs) await dbDelete("manuscript", ch.id);
      renderView();
    });
    actions.appendChild(delPartBtn);

    head.appendChild(actions);
    partDiv.appendChild(head);

    const list = document.createElement("div");
    list.className = "ms-chapter-list";
    for (const ch of chs) {
      const row = document.createElement("div");
      row.className = "ms-chapter";

      const left = document.createElement("div");
      left.style.flex = "1";
      left.style.minWidth = "0";
      const titleLine = document.createElement("div");
      titleLine.className = "ms-chapter-title";
      titleLine.textContent = ch.chapterTitle || "(Untitled chapter)";
      left.appendChild(titleLine);

      const meta = document.createElement("div");
      meta.className = "ms-chapter-meta";
      const wc = wordCount(ch.body || "");
      const charCount = (ch.characterIds || []).length;
      meta.textContent = `${wc.toLocaleString()} words${charCount ? " · " + charCount + " character" + (charCount === 1 ? "" : "s") : ""}`;
      left.appendChild(meta);

      row.appendChild(left);

      const right = document.createElement("div");
      right.className = "ms-chapter-actions";

      const openBtn = document.createElement("button");
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openManuscriptEditor(ch);
      });
      right.appendChild(openBtn);

      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!confirm(`Delete "${ch.chapterTitle}"?`)) return;
        await dbDelete("manuscript", ch.id);
        renderView();
      });
      right.appendChild(delBtn);

      row.appendChild(right);
      row.addEventListener("click", () => openManuscriptEditor(ch));
      list.appendChild(row);
    }
    partDiv.appendChild(list);
    wrapper.appendChild(partDiv);
  }
}

let activeMsEditor = null;

async function openManuscriptEditor(chapter) {
  activeMsEditor = chapter;
  const chars = await dbGetAll("characters");

  const overlay = document.createElement("div");
  overlay.className = "ms-editor";
  overlay.id = "ms-editor-overlay";

  const head = document.createElement("div");
  head.className = "ms-editor-head";

  const titleInput = document.createElement("input");
  titleInput.className = "ms-editor-title";
  titleInput.value = chapter.chapterTitle || "Chapter";
  titleInput.placeholder = "Chapter title";

  const tools = document.createElement("div");
  tools.className = "ms-editor-tools";

  const insertCharBtn = document.createElement("button");
  insertCharBtn.className = "btn";
  insertCharBtn.textContent = "@ Character";
  insertCharBtn.addEventListener("click", () => {
    const picker = document.getElementById("ms-char-picker");
    if (!picker) return;
    picker.classList.toggle("hidden");
  });

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn primary";
  saveBtn.textContent = "Save";
  saveBtn.addEventListener("click", () => saveManuscript(chapter, titleInput.value, textarea.value));

  const closeBtn = document.createElement("button");
  closeBtn.className = "btn";
  closeBtn.textContent = "Close";
  closeBtn.addEventListener("click", () => {
    saveManuscript(chapter, titleInput.value, textarea.value).then(() => {
      overlay.remove();
      activeMsEditor = null;
      renderView();
    });
  });

  tools.appendChild(insertCharBtn);
  tools.appendChild(saveBtn);
  tools.appendChild(closeBtn);

  head.appendChild(titleInput);
  head.appendChild(tools);
  overlay.appendChild(head);

  const body = document.createElement("div");
  body.className = "ms-editor-body";
  const textarea = document.createElement("textarea");
  textarea.value = chapter.body || "";
  textarea.placeholder = "Begin your chapter…";
  body.appendChild(textarea);
  overlay.appendChild(body);

  const picker = document.createElement("div");
  picker.className = "ms-char-picker hidden";
  picker.id = "ms-char-picker";

  if (chars.length === 0) {
    const note = document.createElement("div");
    note.style.padding = "0.7rem";
    note.style.fontSize = "0.85rem";
    note.style.color = "var(--ink-soft)";
    note.textContent = "No characters yet. Create one first.";
    picker.appendChild(note);
  } else {
    for (const c of chars) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c.name || "(Untitled)";
      b.addEventListener("click", () => {
        const insert = `@${c.name || "Character"} `;
        const start = textarea.selectionStart || textarea.value.length;
        const end = textarea.selectionEnd || textarea.value.length;
        textarea.value = textarea.value.slice(0, start) + insert + textarea.value.slice(end);
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + insert.length;

        const ids = new Set(chapter.characterIds || []);
        ids.add(c.id);
        chapter.characterIds = [...ids];

        picker.classList.add("hidden");
      });
      picker.appendChild(b);
    }
  }
  overlay.appendChild(picker);

  const status = document.createElement("div");
  status.className = "ms-editor-status";
  const wcEl = document.createElement("span");
  const draftEl = document.createElement("span");
  draftEl.className = "ms-draft-badge";
  status.appendChild(wcEl);
  status.appendChild(draftEl);
  overlay.appendChild(status);

  const updateStatus = () => {
    wcEl.textContent = `${wordCount(textarea.value).toLocaleString()} words · ${textarea.value.length.toLocaleString()} characters`;
    draftEl.textContent = "Auto-saving…";
  };
  textarea.addEventListener("input", updateStatus);
  updateStatus();

  let saveTimer = null;
  const scheduleAutosave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      await saveManuscript(chapter, titleInput.value, textarea.value);
      draftEl.textContent = "Saved";
    }, 4000);
  };
  textarea.addEventListener("input", scheduleAutosave);
  titleInput.addEventListener("input", scheduleAutosave);

  document.body.appendChild(overlay);
}

async function saveManuscript(chapter, title, body) {
  const updated = {
    ...chapter,
    chapterTitle: title || "Untitled chapter",
    body: body || "",
    updatedAt: Date.now(),
  };
  await dbPut("manuscript", updated);
  if (activeMsEditor && activeMsEditor.id === updated.id) {
    activeMsEditor = updated;
  }
}

// ---------- Favourites ----------
async function renderFavourites(container) {
  const worlds = (await dbGetAll("worlds")).filter(w => w.favourite);
  const chars = (await dbGetAll("characters")).filter(c => c.favourite);
  const events = (await dbGetAll("events")).filter(ev => ev.favourite);
  const arcs = (await dbGetAll("arcs")).filter(a => a.favourite);
  const notes = (await dbGetAll("notes")).filter(n => n.favourite);

  if (!worlds.length && !chars.length && !events.length && !arcs.length && !notes.length) {
    container.appendChild(renderEmpty("favourites"));
    return;
  }

  const sections = [
    { label: "Worlds", store: "worlds", items: worlds, kind: "grid" },
    { label: "Characters", store: "characters", items: chars, kind: "grid" },
    { label: "Story Arcs", store: "arcs", items: arcs, kind: "grid" },
    { label: "Notes", store: "notes", items: notes, kind: "grid" },
    { label: "Events", store: "events", items: events, kind: "timeline" },
  ];

  for (const s of sections) {
    if (!s.items.length) continue;
    const h = document.createElement("h2");
    h.textContent = s.label;
    h.style.marginTop = "1.25rem";
    container.appendChild(h);

    if (s.kind === "grid") {
      const grid = document.createElement("div");
      grid.className = "card-grid";
      container.appendChild(grid);
      s.items.forEach((it, i) => grid.appendChild(renderCard(s.store, it, s.items, i, false)));
    } else {
      const tl = document.createElement("div");
      tl.className = "timeline";
      container.appendChild(tl);
      for (const ev of s.items) tl.appendChild(await renderTimelineItem(ev));
    }
  }
}

// ---------- Modal form building ----------
async function buildFormFields(store) {
  const fieldsEl = document.getElementById("form-fields");
  fieldsEl.innerHTML = "";
  for (const field of SCHEMAS[store]) {
    if (field.type === "world-select") {
      const wrapper = document.createElement("div");
      wrapper.className = "field";
      const label = document.createElement("label");
      label.textContent = field.label;
      wrapper.appendChild(label);
      const select = document.createElement("select");
      select.id = `field-${field.name}`;
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "— none —";
      select.appendChild(blank);
      const worlds = await dbGetAll("worlds");
      worlds.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      for (const w of worlds) {
        const o = document.createElement("option");
        o.value = w.id;
        o.textContent = w.name || "(Untitled)";
        select.appendChild(o);
      }
      wrapper.appendChild(select);
      fieldsEl.appendChild(wrapper);
      continue;
    }

    if (field.type === "character-multi") {
      fieldsEl.appendChild(await buildChipMulti(field, "characters", "name"));
      continue;
    }
    if (field.type === "world-multi") {
      fieldsEl.appendChild(await buildChipMulti(field, "worlds", "name"));
      continue;
    }
    if (field.type === "event-multi") {
      fieldsEl.appendChild(await buildChipMulti(field, "events", "title"));
      continue;
    }
    if (field.type === "relationships") {
      fieldsEl.appendChild(await buildRelationshipsEditor(field));
      continue;
    }
    if (field.type === "image") {
      fieldsEl.appendChild(buildImagePicker(field));
      continue;
    }

    if (field.type === "tags") {
      const wrapper = document.createElement("div");
      wrapper.className = "field";
      const label = document.createElement("label");
      label.textContent = field.label;
      wrapper.appendChild(label);

      const chipBox = document.createElement("div");
      chipBox.className = "chip-select";
      chipBox.dataset.tagsField = field.name;

      const inputRow = document.createElement("div");
      inputRow.style.display = "flex";
      inputRow.style.gap = "0.4rem";
      inputRow.style.marginTop = "0.4rem";

      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "+ Add tag…";
      input.style.flex = "1";
      input.style.padding = "0.4rem 0.55rem";
      input.style.border = "1px solid var(--border)";
      input.style.borderRadius = "var(--radius-sm)";
      input.style.background = "var(--paper)";
      input.style.color = "var(--ink)";

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn";
      addBtn.textContent = "Add";
      addBtn.style.padding = "0.35rem 0.7rem";
      addBtn.style.fontSize = "0.82rem";

      const addTag = () => {
        const val = input.value.trim();
        if (!val) return;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip selected";
        chip.textContent = val;
        chip.addEventListener("click", () => chip.remove());
        chipBox.appendChild(chip);
        input.value = "";
      };

      addBtn.addEventListener("click", addTag);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addTag();
        }
      });

      inputRow.appendChild(input);
      inputRow.appendChild(addBtn);
      wrapper.appendChild(chipBox);
      wrapper.appendChild(inputRow);
      fieldsEl.appendChild(wrapper);
      continue;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "field";
    const label = document.createElement("label");
    label.textContent = field.type === "textarea"
      ? field.label + "  (Markdown supported)"
      : field.label;
    label.setAttribute("for", `field-${field.name}`);
    wrapper.appendChild(label);

    let input;
    if (field.type === "textarea") {
      input = document.createElement("textarea");
    } else if (field.type === "select") {
      input = document.createElement("select");
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "—";
      input.appendChild(blank);
      for (const opt of field.options) {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        input.appendChild(o);
      }
    } else {
      input = document.createElement("input");
      input.type = "text";
      if (field.placeholder) input.placeholder = field.placeholder;
    }
    input.id = `field-${field.name}`;
    input.name = field.name;
    if (field.required) input.required = true;

    if (field.type === "textarea") {
      const split = document.createElement("div");
      split.className = "editor-split";

      const previewWrap = document.createElement("div");
      const previewLabel = document.createElement("div");
      previewLabel.className = "editor-preview-label";
      previewLabel.textContent = "Preview";
      const preview = document.createElement("div");
      preview.className = "editor-preview md-body";
      previewWrap.appendChild(previewLabel);
      previewWrap.appendChild(preview);

      const update = () => {
        preview.innerHTML = renderMarkdown(input.value) ||
          '<span style="color:var(--ink-soft);font-style:italic">Nothing to preview yet…</span>';
      };
      input.addEventListener("input", update);
      split.appendChild(input);
      split.appendChild(previewWrap);
      wrapper.appendChild(split);
      input._updatePreview = update;
    } else {
      wrapper.appendChild(input);
    }
    fieldsEl.appendChild(wrapper);
  }
}

async function buildChipMulti(field, store, labelField) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = field.label;
  wrapper.appendChild(label);

  const chipBox = document.createElement("div");
  chipBox.className = "chip-select";
  chipBox.dataset.multiField = field.name;
  chipBox.dataset.multiStore = store;

  const items = await dbGetAll(store);
  items.sort((a, b) => (a[labelField] || "").localeCompare(b[labelField] || ""));

  if (items.length === 0) {
    const empty = document.createElement("span");
    empty.className = "chip-empty";
    empty.textContent = "None available yet.";
    chipBox.appendChild(empty);
  } else {
    for (const it of items) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = it[labelField] || "(Untitled)";
      chip.dataset.refId = it.id;
      chip.addEventListener("click", () => chip.classList.toggle("selected"));
      chipBox.appendChild(chip);
    }
  }
  wrapper.appendChild(chipBox);
  return wrapper;
}

async function buildRelationshipsEditor(field) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = field.label;
  wrapper.appendChild(label);

  const list = document.createElement("div");
  list.className = "rel-list";
  list.dataset.relField = field.name;

  const chars = await dbGetAll("characters");
  const currentId = editingId;
  const others = chars.filter(c => c.id !== currentId);
  others.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  const addRow = (targetId = "", type = "", note = "") => {
    const row = document.createElement("div");
    row.className = "rel-row";

    const sel = document.createElement("select");
    const blank = document.createElement("option");
    blank.value = ""; blank.textContent = "— character —";
    sel.appendChild(blank);
    for (const c of others) {
      const o = document.createElement("option");
      o.value = c.id;
      o.textContent = c.name || "(Untitled)";
      if (c.id === targetId) o.selected = true;
      sel.appendChild(o);
    }

    const typeSel = document.createElement("select");
    for (const t of ["ally", "rival", "mentor", "student", "family", "love interest", "enemy", "friend", "other"]) {
      const o = document.createElement("option");
      o.value = t; o.textContent = t;
      if (t === type) o.selected = true;
      typeSel.appendChild(o);
    }

    const noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.placeholder = "note (optional)";
    noteInput.value = note;

    const rm = document.createElement("button");
    rm.type = "button";
    rm.textContent = "✕";
    rm.addEventListener("click", () => row.remove());

    row.appendChild(sel);
    row.appendChild(typeSel);
    row.appendChild(noteInput);
    row.appendChild(rm);
    list.appendChild(row);
  };

  wrapper.appendChild(list);

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn rel-add-btn";
  addBtn.textContent = "+ Add relationship";
  addBtn.addEventListener("click", () => addRow());
  wrapper.appendChild(addBtn);

  wrapper._populateRelationships = (rels = []) => {
    list.innerHTML = "";
    for (const r of rels) addRow(r.targetId, r.type, r.note || "");
  };

  return wrapper;
}

function buildImagePicker(field) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = field.label;
  wrapper.appendChild(label);

  const picker = document.createElement("div");
  picker.className = "image-picker";
  picker.dataset.imageField = field.name;

  const preview = document.createElement("div");
  preview.className = "image-picker-preview";
  picker.appendChild(preview);

  const actions = document.createElement("div");
  actions.className = "image-picker-actions";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;

  const chooseBtn = document.createElement("button");
  chooseBtn.type = "button";
  chooseBtn.className = "btn";
  chooseBtn.textContent = "Choose image…";
  chooseBtn.addEventListener("click", () => fileInput.click());

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "btn";
  clearBtn.textContent = "Remove";
  clearBtn.addEventListener("click", () => {
    preview.style.backgroundImage = "";
    picker.dataset.imageValue = "";
  });

  actions.appendChild(chooseBtn);
  actions.appendChild(clearBtn);
  actions.appendChild(fileInput);
  picker.appendChild(actions);
  wrapper.appendChild(picker);

  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      preview.style.backgroundImage = `url("${dataUrl}")`;
      picker.dataset.imageValue = dataUrl;
    };
    reader.readAsDataURL(f);
  });

  wrapper._setImageValue = (dataUrl) => {
    picker.dataset.imageValue = dataUrl || "";
    preview.style.backgroundImage = dataUrl ? `url("${dataUrl}")` : "";
  };

  return wrapper;
}

async function openModal(store, item = null) {
  currentStore = store;
  editingId = item ? item.id : null;

  const titleEl = document.getElementById("modal-title");
  const noun =
    store === "worlds" ? "World Entry"
    : store === "characters" ? "Character"
    : store === "arcs" ? "Story Arc"
    : store === "notes" ? "Note"
    : "Event";
  titleEl.textContent = (item ? "Edit " : "New ") + noun;

  await buildFormFields(store);

  if (item) {
    for (const field of SCHEMAS[store]) {
      if (["world-select", "character-multi", "world-multi", "event-multi", "relationships", "image", "tags"].includes(field.type)) continue;
      const el = document.getElementById(`field-${field.name}`);
      if (!el) continue;
      el.value = field.name === "tags" ? parseTags(item.tags).join(", ") : (item[field.name] || "");
    }
  }

  for (const field of SCHEMAS[store]) {
    if (field.type === "world-select") {
      const el = document.getElementById(`field-${field.name}`);
      if (el && item) el.value = item[field.name] || "";
    }
    if (["character-multi", "world-multi", "event-multi"].includes(field.type) && item) {
      const box = document.querySelector(`[data-multi-field="${field.name}"]`);
      if (!box) continue;
      const selected = new Set(item[field.name] || []);
      box.querySelectorAll(".chip").forEach(chip => {
        if (selected.has(chip.dataset.refId)) chip.classList.add("selected");
      });
    }
    if (field.type === "tags" && item) {
      const box = document.querySelector(`[data-tags-field="${field.name}"]`);
      if (!box) continue;
      box.innerHTML = "";
      const list = Array.isArray(item[field.name]) ? item[field.name] : parseTags(item[field.name]);
      for (const t of list) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip selected";
        chip.textContent = t;
        chip.addEventListener("click", () => chip.remove());
        box.appendChild(chip);
      }
    }
    if (field.type === "relationships" && item) {
      const allFields = document.querySelectorAll("#form-fields > .field");
      for (const f of allFields) {
        if (f._populateRelationships) {
          f._populateRelationships(item[field.name] || []);
          break;
        }
      }
    }
    if (field.type === "image") {
      const picker = document.querySelector(`[data-image-field="${field.name}"]`);
      const wrapper = picker?.closest(".field");
      if (wrapper && wrapper._setImageValue && item) {
        wrapper._setImageValue(item[field.name] || "");
      }
    }
    if (field.type === "textarea") {
      const el = document.getElementById(`field-${field.name}`);
      if (el && el._updatePreview) el._updatePreview();
    }
  }

  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
  editingId = null;
}

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("cancel-btn").addEventListener("click", closeModal);

// ---------- Auto-save drafts for standard modals ----------
let draftTimer = null;
function scheduleDraftSave() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(async () => {
    if (!currentStore || !editingId) return;
    const existing = (await dbGetAll(currentStore)).find(i => i.id === editingId);
    if (!existing) return;
    const data = { ...existing, updatedAt: Date.now() };
    for (const field of SCHEMAS[currentStore]) {
      if (["world-select", "character-multi", "world-multi", "event-multi", "relationships", "image", "tags"].includes(field.type)) continue;
      const el = document.getElementById(`field-${field.name}`);
      if (!el) continue;
      const val = el.value.trim();
      data[field.name] = field.name === "tags" ? parseTags(val) : val;
    }
    await dbPut(currentStore, data);
  }, 3000);
}
document.getElementById("modal-form").addEventListener("input", scheduleDraftSave);

// ---------- Form submit ----------
document.getElementById("modal-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const existing = editingId
    ? (await dbGetAll(currentStore)).find(i => i.id === editingId)
    : null;

  const data = {
    id: editingId || uid(),
    favourite: existing?.favourite || false,
    order: existing?.order,
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now(),
  };

  for (const field of SCHEMAS[currentStore]) {
    if (["world-select", "character-multi", "world-multi", "event-multi", "relationships", "image", "tags"].includes(field.type)) continue;
    const el = document.getElementById(`field-${field.name}`);
    if (!el) continue;
    const val = el.value.trim();
    data[field.name] = field.name === "tags" ? parseTags(val) : val;
  }

  for (const field of SCHEMAS[currentStore]) {
    if (field.type === "world-select") {
      const el = document.getElementById(`field-${field.name}`);
      if (el) data[field.name] = el.value;
    }
    if (["character-multi", "world-multi", "event-multi"].includes(field.type)) {
      const box = document.querySelector(`[data-multi-field="${field.name}"]`);
      data[field.name] = box
        ? [...box.querySelectorAll(".chip.selected")].map(c => c.dataset.refId)
        : [];
    }
    if (field.type === "tags") {
      const box = document.querySelector(`[data-tags-field="${field.name}"]`);
      data[field.name] = box
        ? [...box.querySelectorAll(".chip")].map(c => c.textContent)
        : [];
    }
    if (field.type === "relationships") {
      const allFields = document.querySelectorAll("#form-fields > .field");
      let found = null;
      for (const f of allFields) {
        if (f._populateRelationships) { found = f; break; }
      }
      const rels = [];
      if (found) {
        const rows = found.querySelectorAll(".rel-row");
        rows.forEach(row => {
          const selects = row.querySelectorAll("select");
          const sel = selects[0];
          const typeSel = selects[1];
          const noteInput = row.querySelector("input");
          if (!sel.value) return;
          rels.push({
            targetId: sel.value,
            type: typeSel ? typeSel.value : "other",
            note: noteInput ? noteInput.value.trim() : "",
          });
        });
      }
      data[field.name] = rels;
    }
    if (field.type === "image") {
      const picker = document.querySelector(`[data-image-field="${field.name}"]`);
      data[field.name] = picker?.dataset.imageValue || "";
    }
  }

  await dbPut(currentStore, data);

  if (currentStore === "characters" && Array.isArray(data.relationships)) {
    const chars = await dbGetAll("characters");
    for (const rel of data.relationships) {
      const target = chars.find(c => c.id === rel.targetId);
      if (!target) continue;
      const targetRels = Array.isArray(target.relationships) ? [...target.relationships] : [];
      const hasBack = targetRels.some(r => r.targetId === data.id);
      if (!hasBack) {
        targetRels.push({
          targetId: data.id,
          type: inverseRelation(rel.type),
          note: "",
        });
        await dbPut("characters", { ...target, relationships: targetRels, updatedAt: Date.now() });
      }
    }
  }

  closeModal();
  renderView();
  toast("Saved");
});

// ---------- Add / Templates / Quick capture / Prompt ----------
document.getElementById("add-btn").addEventListener("click", () => {
  const map = {
    worlds: "worlds", characters: "characters", events: "events",
    arcs: "arcs", notes: "notes"
  };
  const store = map[state.view];
  if (store) openModal(store);
});

document.getElementById("template-btn").addEventListener("click", () => openTemplateModal());
document.getElementById("template-close").addEventListener("click", () => {
  document.getElementById("template-modal").classList.add("hidden");
});

function openTemplateModal() {
  const list = document.getElementById("template-list");
  list.innerHTML = "";
  for (const t of TEMPLATES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.style.justifyContent = "flex-start";
    btn.innerHTML = `<strong>${escapeHtml(t.label)}</strong>&nbsp;<span style="color:var(--ink-soft);font-size:0.82rem">→ ${t.store}</span>`;
    btn.addEventListener("click", async () => {
      document.getElementById("template-modal").classList.add("hidden");
      await createFromTemplate(t);
    });
    list.appendChild(btn);
  }
  document.getElementById("template-modal").classList.remove("hidden");
}

async function createFromTemplate(t) {
  const draft = {
    id: uid(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const allowed = new Set(SCHEMAS[t.store].map(f => f.name));
  for (const [k, v] of Object.entries(t.seed || {})) {
    if (allowed.has(k)) draft[k] = v;
  }
  await dbPut(t.store, draft);
  await renderView();
  openModal(t.store, draft);
}

document.getElementById("fab").addEventListener("click", () => openQuickModal());
document.getElementById("quick-close").addEventListener("click", () => {
  document.getElementById("quick-modal").classList.add("hidden");
});

function openQuickModal() {
  const list = document.getElementById("quick-list");
  list.innerHTML = "";
  const items = [
    { label: "Quick Character", store: "characters" },
    { label: "Quick World Entry", store: "worlds" },
    { label: "Quick Event", store: "events" },
    { label: "Quick Arc", store: "arcs" },
    { label: "Quick Note", store: "notes" },
  ];
  for (const it of items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.style.justifyContent = "flex-start";
    btn.textContent = it.label;
    btn.addEventListener("click", async () => {
      document.getElementById("quick-modal").classList.add("hidden");
      const draft = { id: uid(), createdAt: Date.now(), updatedAt: Date.now() };
      await dbPut(it.store, draft);
      openModal(it.store, draft);
    });
    list.appendChild(btn);
  }
  document.getElementById("quick-modal").classList.remove("hidden");
}

document.getElementById("prompt-btn").addEventListener("click", () => openPromptModal());
document.getElementById("prompt-close").addEventListener("click", () => {
  document.getElementById("prompt-modal").classList.add("hidden");
});

async function openPromptModal() {
  const [chars, worlds, events] = await Promise.all([
    dbGetAll("characters"), dbGetAll("worlds"), dbGetAll("events")
  ]);
  const pick = arr => arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;
  const char = pick(chars);
  const world = pick(worlds);
  const event = pick(events);

  const prompts = [];
  if (char) prompts.push(`What secret is ${char.name || "your character"} hiding from the people closest to them?`);
  if (char) prompts.push(`Describe ${char.name || "your character"} at their lowest point — and what they do next.`);
  if (world) prompts.push(`What does the air smell like in ${world.name || "that place"} at dawn? Who is awake?`);
  if (world) prompts.push(`Name three unspoken rules everyone in ${world.name || "that place"} obeys.`);
  if (event) prompts.push(`What happened the night before "${event.title || "that event"}"?`);
  if (char && world) prompts.push(`Why does ${char.name || "your character"} refuse to return to ${world.name || "that place"}?`);
  prompts.push("What does your protagonist want that they would never admit out loud?");
  prompts.push("What would break the story if it disappeared tomorrow?");
  prompts.push("Write the last line of the chapter before you write the first.");

  const chosen = prompts[Math.floor(Math.random() * prompts.length)];

  const body = document.getElementById("prompt-body");
  body.innerHTML = `<p style="margin:0 0 1rem">${escapeHtml(chosen)}</p>`;
  const another = document.createElement("button");
  another.className = "btn";
  another.textContent = "Another one";
  another.addEventListener("click", () => openPromptModal());
  body.appendChild(another);

  document.getElementById("prompt-modal").classList.remove("hidden");
}

// ---------- Export / Import ----------
document.getElementById("export-btn").addEventListener("click", async () => {
  const [worlds, characters, events, arcs, notes, manuscript] = await Promise.all([
    dbGetAll("worlds"), dbGetAll("characters"), dbGetAll("events"),
    dbGetAll("arcs"), dbGetAll("notes"), dbGetAll("manuscript")
  ]);
  const blob = new Blob(
    [JSON.stringify({
      app: "Quill & Compass",
      version: DB_VERSION,
      exportedAt: new Date().toISOString(),
      worlds, characters, events, arcs, notes, manuscript,
    }, null, 2)],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `quill-compass-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast("Exported");
});

document.getElementById("import-btn").addEventListener("click", () => {
  document.getElementById("import-file").click();
});

document.getElementById("import-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data || (!data.worlds && !data.characters && !data.events && !data.arcs && !data.notes && !data.manuscript)) {
      toast("Invalid backup file");
      return;
    }
    if (!confirm("Importing will replace your current data. Continue?")) return;

    for (const store of ["worlds", "characters", "events", "arcs", "notes", "manuscript"]) {
      await dbClear(store);
      for (const it of data[store] || []) await dbPut(store, it);
    }
    renderView();
    toast("Imported");
  } catch (err) {
    toast("Could not read file");
  } finally {
    e.target.value = "";
  }
});

// ---------- Service worker ----------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js");
}

// ---------- Boot ----------
renderView();
const DB_NAME = "quill_compass_v2";
const DB_VERSION = 2;

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist();
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      ["worlds", "characters", "events", "arcs", "notes", "manuscript"].forEach((name) => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: "id" });
        }
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAll(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function dbPut(store, item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(item);
    tx.oncomplete = () => resolve(item);
    tx.onerror = () => reject(tx.error);
  });
}
async function dbDelete(store, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function dbClear(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ---------- Schemas ----------
const SCHEMAS = {
  worlds: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "category", label: "Category", type: "select",
      options: ["Region", "City", "Culture", "Magic System", "History", "Faction", "Other"] },
    { name: "tags", label: "Tags (comma separated)", type: "text", placeholder: "e.g. desert, ancient, magic" },
    { name: "summary", label: "Summary", type: "textarea" },
    { name: "details", label: "Details", type: "textarea" },
    { name: "image", label: "Image", type: "image" },
  ],
  characters: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Role", type: "text", placeholder: "Protagonist, Antagonist, Ally…" },
    { name: "age", label: "Age (or birth year if you prefer)", type: "text" },
    { name: "tags", label: "Tags (comma separated)", type: "text", placeholder: "e.g. brave, secretive" },
    { name: "worldId", label: "Home World Entry", type: "world-select" },
    { name: "motivation", label: "Motivation", type: "textarea" },
    { name: "backstory", label: "Backstory", type: "textarea" },
    { name: "relationships", label: "Relationships", type: "relationships" },
    { name: "image", label: "Portrait", type: "image" },
  ],
  events: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "date", label: "Date (free text)", type: "text", placeholder: "e.g. Year 412 of the Third Age" },
    { name: "sortKey", label: "Sort key (number, optional)", type: "text", placeholder: "e.g. 412 or -50" },
    { name: "worldId", label: "World Entry", type: "world-select" },
    { name: "characterIds", label: "Linked Characters", type: "character-multi" },
    { name: "tags", label: "Tags (comma separated)", type: "text", placeholder: "e.g. battle, founding, prophecy" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Image", type: "image" },
  ],
  arcs: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "status", label: "Status", type: "select", options: ["planned", "drafting", "done"] },
    { name: "characterIds", label: "Characters", type: "character-multi" },
    { name: "worldIds", label: "World Entries", type: "world-multi" },
    { name: "eventIds", label: "Events", type: "event-multi" },
    { name: "tags", label: "Tags", type: "text", placeholder: "e.g. main plot, redemption" },
    { name: "summary", label: "Summary", type: "textarea" },
  ],
  notes: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "tags", label: "Tags (comma separated)", type: "text" },
    { name: "body", label: "Body", type: "textarea" },
  ],
};

// ---------- Templates ----------
const TEMPLATES = [
  {
    label: "Protagonist",
    store: "characters",
    seed: {
      role: "Protagonist",
      tags: "hero, pov",
      motivation: "**What do they want?**\n\n- Surface goal:\n- Deep need:\n- What they fear:",
      backstory: "## Before the story\n\n- Home:\n- Defining wound:\n- Turning point:",
    },
  },
  {
    label: "Antagonist",
    store: "characters",
    seed: {
      role: "Antagonist",
      tags: "villain",
      motivation: "**What do they want?**\n\n- Goal:\n- Why they think they're right:\n- What they'd never do:",
      backstory: "## Rise to power\n\n- Origin:\n- Grievance:\n- Method:",
    },
  },
  {
    label: "Ally / Supporting",
    store: "characters",
    seed: { role: "Ally", tags: "support" },
  },
  {
    label: "City",
    store: "worlds",
    seed: {
      category: "City",
      summary: "**Population:**\n**Ruler:**\n**Known for:**",
      details: "## Sights\n\n-\n\n## Districts\n\n-\n\n## Rumours\n\n-",
    },
  },
  {
    label: "Region",
    store: "worlds",
    seed: {
      category: "Region",
      summary: "**Terrain:**\n**Climate:**\n**Peoples:**",
      details: "## Landmarks\n\n-\n\n## History\n\n-",
    },
  },
  {
    label: "Faction",
    store: "worlds",
    seed: {
      category: "Faction",
      summary: "**Leader:**\n**Creed:**\n**Seat of power:**",
      details: "## Goals\n\n-\n\n## Allies & enemies\n\n-\n\n## Secrets\n\n-",
    },
  },
  {
    label: "Battle / Event",
    store: "events",
    seed: {
      tags: "battle",
      description: "## Prelude\n\n-\n\n## The battle\n\n-\n\n## Aftermath\n\n-",
    },
  },
  {
    label: "Prophecy",
    store: "events",
    seed: { tags: "prophecy", description: "> " },
  },
  {
    label: "Blank note",
    store: "notes",
    seed: {},
  },
];

// ---------- State ----------
const state = {
  view: "worlds",
  search: "",
  searchFilter: "all",     // all | worlds | characters | events | arcs | notes | favourites | images
  timelineWorld: "",
  collapsedGroups: new Set(),
  expandedCards: new Set(),
};

let editingId = null;
let currentStore = null;

// ---------- Utilities ----------
function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : "id-" + Math.random().toString(36).slice(2);
}
function parseTags(str) {
  if (Array.isArray(str)) return str;
  return (str || "").split(",").map(t => t.trim()).filter(Boolean);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderMarkdown(text) {
  if (!text) return "";
  const raw = window.marked ? window.marked.parse(text, { breaks: true, gfm: true }) : text;
  return window.DOMPurify ? window.DOMPurify.sanitize(raw) : raw;
}
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 2200);
}
function wordCount(str) {
  if (!str) return 0;
  return str.trim().split(/\s+/).filter(Boolean).length;
}
function stripMarkdown(s) {
  return (s || "").replace(/[#>*_`~\-]+/g, " ").replace(/\s+/g, " ").trim();
}
function inverseRelation(type) {
  const map = {
    "mentor": "student",
    "student": "mentor",
    "ally": "ally",
    "rival": "rival",
    "family": "family",
    "love interest": "love interest",
    "enemy": "enemy",
    "friend": "friend",
  };
  return map[type] || type || "other";
}

// ---------- Theme ----------
(function initTheme() {
  const saved = localStorage.getItem("qc-theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
})();
document.getElementById("theme-toggle").addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  const next = cur === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("qc-theme", next);
});

// ---------- Navigation ----------
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.view = btn.dataset.view;
    state.search = "";
    document.getElementById("search-input").value = "";
    renderView();
  });
});

// ---------- Search ----------
document.getElementById("search-input").addEventListener("input", (e) => {
  state.search = e.target.value.toLowerCase().trim();
  renderView();
});

// ---------- Filter chips ----------
const FILTERS = [
  { id: "all", label: "All" },
  { id: "favourites", label: "★ Favourites" },
  { id: "images", label: "Has image" },
  { id: "worlds", label: "Worlds" },
  { id: "characters", label: "Characters" },
  { id: "events", label: "Events" },
  { id: "arcs", label: "Arcs" },
  { id: "notes", label: "Notes" },
];

function renderFilterBar() {
  const bar = document.getElementById("filter-bar");
  bar.innerHTML = "";
  if (!state.search) return;
  for (const f of FILTERS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter-chip" + (state.searchFilter === f.id ? " active" : "");
    b.textContent = f.label;
    b.addEventListener("click", () => {
      state.searchFilter = f.id;
      renderView();
    });
    bar.appendChild(b);
  }
}

// ---------- View dispatch ----------
async function renderView() {
  const area = document.getElementById("content-area");
  const titleEl = document.getElementById("page-title");
  const subEl = document.getElementById("page-subtitle");
  const addBtn = document.getElementById("add-btn");
  const addLabel = document.getElementById("add-btn-label");
  const templateBtn = document.getElementById("template-btn");
  const hero = document.getElementById("hero");

  area.innerHTML = "";
  hero.style.display = "";
  addBtn.style.display = "";
  templateBtn.style.display = "";
  addLabel.textContent = "New Entry";

  renderFilterBar();

  if (state.search && state.view !== "home") {
    titleEl.textContent = "Search";
    subEl.textContent = `Results for "${state.search}"`;
    addBtn.style.display = "none";
    templateBtn.style.display = "none";
    hero.style.display = "none";
    await renderGlobalSearch(area);
    return;
  }

  switch (state.view) {
    case "home":
      titleEl.textContent = "Home";
      subEl.textContent = "A quick look at your world.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      await renderHome(area);
      return;
    case "worlds":
      titleEl.textContent = "World-Building";
      subEl.textContent = "Forge your realm, one entry at a time.";
      addLabel.textContent = "New World Entry";
      await renderGrid("worlds", area);
      return;
    case "characters":
      titleEl.textContent = "Characters";
      subEl.textContent = "Give your cast a voice, a motive, and a past.";
      addLabel.textContent = "New Character";
      await renderGrid("characters", area);
      return;
    case "relationships":
      titleEl.textContent = "Relationships";
      subEl.textContent = "Who stands with whom, and against whom.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      await renderRelationshipsGraph(area);
      return;
    case "events":
      titleEl.textContent = "Timeline";
      subEl.textContent = "Chronology of the tale, from first spark to final echo.";
      addLabel.textContent = "New Event";
      await renderTimeline(area);
      return;
    case "arcs":
      titleEl.textContent = "Story Arcs";
      subEl.textContent = "Threads that weave the tale together.";
      addLabel.textContent = "New Arc";
      await renderGrid("arcs", area);
      return;
    case "notes":
      titleEl.textContent = "Notes";
      subEl.textContent = "Scratchpad, fragments, and ideas.";
      addLabel.textContent = "New Note";
      await renderGrid("notes", area);
      return;
    case "manuscript":
      titleEl.textContent = "Manuscript";
      subEl.textContent = "Draft your novel — Parts, Chapters, and the characters in them.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      hero.style.display = "none";
      await renderManuscript(area);
      return;
    case "favourites":
      titleEl.textContent = "Favourites";
      subEl.textContent = "Your pinned entries, across all categories.";
      addBtn.style.display = "none";
      templateBtn.style.display = "none";
      hero.style.display = "none";
      await renderFavourites(area);
      return;
  }
}

// ---------- Home ----------
async function renderHome(container) {
  const [worlds, chars, events, arcs, notes, ms] = await Promise.all([
    dbGetAll("worlds"), dbGetAll("characters"), dbGetAll("events"),
    dbGetAll("arcs"), dbGetAll("notes"), dbGetAll("manuscript")
  ]);

  const msWords = ms.reduce((s, ch) => s + wordCount(ch.body || ""), 0);

  const allEntries = [
    ...worlds.map(x => ({ ...x, _type: "world", _text: [x.summary, x.details].filter(Boolean).join(" ") })),
    ...chars.map(x => ({ ...x, _type: "character", _text: [x.motivation, x.backstory].filter(Boolean).join(" ") })),
    ...events.map(x => ({ ...x, _type: "event", _text: x.description || "" })),
    ...arcs.map(x => ({ ...x, _type: "arc", _text: x.summary || "" })),
    ...notes.map(x => ({ ...x, _type: "note", _text: x.body || "" })),
  ];

  const totalWords = allEntries.reduce((sum, e) => sum + wordCount(e._text), 0);
  const perSectionWords = {
    "Worlds": worlds.reduce((s, w) => s + wordCount((w.summary || "") + " " + (w.details || "")), 0),
    "Characters": chars.reduce((s, c) => s + wordCount((c.motivation || "") + " " + (c.backstory || "")), 0),
    "Events": events.reduce((s, e) => s + wordCount(e.description || ""), 0),
    "Story Arcs": arcs.reduce((s, a) => s + wordCount(a.summary || ""), 0),
    "Notes": notes.reduce((s, n) => s + wordCount(n.body || ""), 0),
    "Manuscript": msWords,
  };

  const stats = document.createElement("div");
  stats.className = "stats-grid";
  const statCards = [
    { label: "Worlds", value: worlds.length },
    { label: "Characters", value: chars.length },
    { label: "Events", value: events.length },
    { label: "Story Arcs", value: arcs.length },
    { label: "Notes", value: notes.length },
    { label: "Chapters", value: ms.length },
    { label: "Total words", value: totalWords.toLocaleString() },
  ];
  for (const s of statCards) {
    const c = document.createElement("div");
    c.className = "stat-card";
    c.innerHTML = `<div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div>`;
    stats.appendChild(c);
  }
  container.appendChild(stats);

  // Words by section
  const sectionHeader = document.createElement("h2");
  sectionHeader.textContent = "Words by section";
  sectionHeader.style.marginTop = "0.5rem";
  container.appendChild(sectionHeader);

  const sectionStats = document.createElement("div");
  sectionStats.className = "stats-grid";
  for (const [label, count] of Object.entries(perSectionWords)) {
    const c = document.createElement("div");
    c.className = "stat-card";
    c.innerHTML = `<div class="stat-label">${label}</div><div class="stat-value">${count.toLocaleString()}</div>`;
    sectionStats.appendChild(c);
  }
  container.appendChild(sectionStats);

  const recents = allEntries
    .filter(e => e.updatedAt || e.createdAt)
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
    .slice(0, 12);

  const h = document.createElement("h2");
  h.textContent = "Recently edited";
  h.style.marginTop = "1.25rem";
  container.appendChild(h);

  if (recents.length === 0) {
    const p = document.createElement("p");
    p.textContent = "Nothing edited yet — create your first entry.";
    p.style.color = "var(--ink-soft)";
    container.appendChild(p);
    return;
  }

  const list = document.createElement("div");
  list.className = "recent-list";
  for (const r of recents) {
    const row = document.createElement("div");
    row.className = "recent-item";
    const when = new Date(r.updatedAt || r.createdAt).toLocaleString();
    row.innerHTML = `
      <span><span class="recent-type">${r._type}</span> &nbsp; ${escapeHtml(r.name || r.title || "(Untitled)")}</span>
      <span style="color:var(--ink-soft);font-size:0.78rem">${escapeHtml(when)}</span>`;
    row.style.cursor = "pointer";
    row.addEventListener("click", () => {
      const storeMap = { world: "worlds", character: "characters", event: "events", arc: "arcs", note: "notes" };
      openModal(storeMap[r._type], r);
    });
    list.appendChild(row);
  }
  container.appendChild(list);
}

// ---------- Global search ----------
async function renderGlobalSearch(container) {
  const q = state.search;
  if (!q) return;

  const [worlds, chars, events, arcs, notes] = await Promise.all([
    dbGetAll("worlds"), dbGetAll("characters"), dbGetAll("events"),
    dbGetAll("arcs"), dbGetAll("notes")
  ]);

  function match(item, fields) {
    const hay = fields
      .map(f => Array.isArray(item[f]) ? item[f].join(" ") : (item[f] || ""))
      .join(" ").toLowerCase();
    return hay.includes(q);
  }

  let groups = [
    { id: "worlds", label: "Worlds", store: "worlds", items: worlds.filter(w => match(w, ["name", "category", "summary", "details", "tags"])) },
    { id: "characters", label: "Characters", store: "characters", items: chars.filter(c => match(c, ["name", "role", "motivation", "backstory", "tags"])) },
    { id: "events", label: "Events", store: "events", items: events.filter(e => match(e, ["title", "date", "description", "tags"])) },
    { id: "arcs", label: "Arcs", store: "arcs", items: arcs.filter(a => match(a, ["title", "summary", "tags"])) },
    { id: "notes", label: "Notes", store: "notes", items: notes.filter(n => match(n, ["title", "body", "tags"])) },
  ];

  // Apply filter
  if (state.searchFilter === "favourites") {
    groups = groups.map(g => ({ ...g, items: g.items.filter(i => i.favourite) }));
  } else if (state.searchFilter === "images") {
    groups = groups.map(g => ({ ...g, items: g.items.filter(i => i.image) }));
  } else if (state.searchFilter !== "all") {
    groups = groups.map(g => g.id === state.searchFilter ? g : { ...g, items: [] });
  }

  const total = groups.reduce((s, g) => s + g.items.length, 0);
  if (total === 0) {
    const p = document.createElement("p");
    p.textContent = "No results.";
    p.style.color = "var(--ink-soft)";
    container.appendChild(p);
    return;
  }

  for (const g of groups) {
    if (!g.items.length) continue;
    const wrap = document.createElement("div");
    wrap.className = "search-results-group";
    const h = document.createElement("h2");
    h.textContent = `${g.label} (${g.items.length})`;
    wrap.appendChild(h);

    for (const it of g.items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result";
      const title = it.name || it.title || "(Untitled)";
      const bodyStr = it.summary || it.motivation || it.backstory || it.description || it.body || "";
      const snippet = stripMarkdown(bodyStr).slice(0, 140);
      const hi = (str, term) => {
        const idx = str.toLowerCase().indexOf(term);
        if (idx < 0) return escapeHtml(str);
        return escapeHtml(str.slice(0, idx)) +
          "<mark>" + escapeHtml(str.slice(idx, idx + term.length)) + "</mark>" +
          escapeHtml(str.slice(idx + term.length));
      };
      btn.innerHTML = `<div class="sr-title">${hi(title, q)}</div>
        ${snippet ? `<div class="sr-snippet">${hi(snippet, q)}</div>` : ""}`;
      btn.addEventListener("click", () => openModal(g.store, it));
      wrap.appendChild(btn);
    }
    container.appendChild(wrap);
  }
}

// ---------- Grid ----------
function passesSearch(item) {
  if (!state.search) return true;
  const tagStr = parseTags(item.tags).join(" ");
  const hay = [
    item.name, item.title, item.category, item.role,
    item.summary, item.details, item.motivation, item.backstory,
    item.description, item.date, item.body, tagStr
  ].filter(Boolean).join(" ").toLowerCase();
  return hay.includes(state.search);
}

async function renderGrid(store, container) {
  const items = (await dbGetAll(store)).filter(passesSearch);
  const grid = document.createElement("div");
  grid.className = "card-grid";
  container.appendChild(grid);

  if (items.length === 0) {
    grid.appendChild(renderEmpty(store));
    return;
  }

  items.sort((a, b) => {
    if (!!b.favourite !== !!a.favourite) return b.favourite ? 1 : -1;
    const oa = typeof a.order === "number" ? a.order : Number.MAX_SAFE_INTEGER;
    const ob = typeof b.order === "number" ? b.order : Number.MAX_SAFE_INTEGER;
    if (oa !== ob) return oa - ob;
    return (a.name || a.title || "").localeCompare(b.name || b.title || "");
  });

  const canReorder = !state.search;
  items.forEach((item, idx) => {
    grid.appendChild(renderCard(store, item, items, idx, canReorder));
  });
}

function renderEmpty(store) {
  const el = document.createElement("div");
  el.className = "empty";
  const label =
    store === "favourites" ? "No favourites yet"
    : store === "events" ? "No events yet"
    : store === "worlds" ? "No world entries yet"
    : store === "arcs" ? "No story arcs yet"
    : store === "notes" ? "No notes yet"
    : store === "manuscript" ? "No chapters yet"
    : "No characters yet";
  const hint =
    store === "favourites" ? "Star an entry to pin it here."
    : store === "events" ? "Add your first event to start the chronology."
    : "Click the button above to create your first one.";

  el.innerHTML = `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M32 14 L35 28 L32 32 L29 28 Z" fill="currentColor"/>
      <path d="M32 50 L29 36 L32 32 L35 36 Z" fill="currentColor" opacity="0.5"/>
      <path d="M14 32 L28 29 L32 32 L28 35 Z" fill="currentColor" opacity="0.5"/>
      <path d="M50 32 L36 35 L32 32 L36 29 Z" fill="currentColor"/>
    </svg>
    <h3>${label}</h3>
    <p>${hint}</p>
  `;
  return el;
}

// ---------- Card ----------
function renderCard(store, item, siblings, idx, canReorder) {
  const card = document.createElement("div");
  card.className = "card";

  const head = document.createElement("div");
  head.className = "card-head";

  const title = document.createElement("h3");
  title.textContent = item.name || item.title || "(Untitled)";
  head.appendChild(title);

  const star = document.createElement("button");
  star.className = "star-btn" + (item.favourite ? " active" : "");
  star.title = item.favourite ? "Unpin" : "Pin to Favourites";
  star.innerHTML = `<svg viewBox="0 0 24 24" class="icon"><path d="M12 3 L14.9 9.3 L21.8 10.2 L16.7 15 L18 21.8 L12 18.5 L6 21.8 L7.3 15 L2.2 10.2 L9.1 9.3 Z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`;
  star.addEventListener("click", async (e) => {
    e.stopPropagation();
    item.favourite = !item.favourite;
    await dbPut(store, item);
    renderView();
    toast(item.favourite ? "Pinned" : "Unpinned");
  });
  head.appendChild(star);
  card.appendChild(head);

  if (item.image) {
    const img = document.createElement("div");
    img.className = "card-image";
    img.style.backgroundImage = `url("${item.image}")`;
    card.appendChild(img);
  }

  if (store === "worlds" && item.category) card.appendChild(chipRow([item.category], "cat"));
  if (store === "characters" && item.role) card.appendChild(chipRow([item.role], "cat"));
  if (store === "arcs") {
    const row = document.createElement("div");
    row.className = "tag-row";
    const s = document.createElement("span");
    s.className = `arc-status ${item.status || "planned"}`;
    s.textContent = item.status || "planned";
    row.appendChild(s);
    card.appendChild(row);
  }

  const tagList = parseTags(item.tags);
  if (tagList.length) card.appendChild(chipRow(tagList));

  if (store === "characters") {
    const rels = Array.isArray(item.relationships) ? item.relationships : [];
    if (rels.length) {
      const p = document.createElement("p");
      p.innerHTML = `<em>${rels.length} relationship${rels.length === 1 ? "" : "s"}</em>`;
      card.appendChild(p);
    }
  }

  const preview =
    item.summary || item.motivation || item.backstory ||
    item.description || item.body || "";
  if (preview) {
    const p = document.createElement("div");
    p.className = "md-body";
    const isExpanded = state.expandedCards.has(item.id);
    const limit = 160;
    const needsToggle = preview.length > limit;
    const shown = isExpanded || !needsToggle ? preview : preview.slice(0, limit) + "…";
    p.innerHTML = renderMarkdown(shown);
    card.appendChild(p);

    if (needsToggle) {
      const toggle = document.createElement("button");
      toggle.className = "card-toggle";
      toggle.textContent = isExpanded ? "Show less" : "Read more";
      toggle.addEventListener("click", () => {
        if (state.expandedCards.has(item.id)) state.expandedCards.delete(item.id);
        else state.expandedCards.add(item.id);
        renderView();
      });
      card.appendChild(toggle);
    }
  }

  const actions = document.createElement("div");
  actions.className = "card-actions";

  if (canReorder && siblings.length > 1) {
    const up = document.createElement("button");
    up.className = "btn reorder";
    up.textContent = "↑";
    up.disabled = idx === 0;
    up.addEventListener("click", () => reorder(store, siblings, idx, -1));

    const down = document.createElement("button");
    down.className = "btn reorder";
    down.textContent = "↓";
    down.disabled = idx === siblings.length - 1;
    down.addEventListener("click", () => reorder(store, siblings, idx, 1));

    actions.appendChild(up);
    actions.appendChild(down);
  }

  const editBtn = document.createElement("button");
  editBtn.className = "btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openModal(store, item));

  const delBtn = document.createElement("button");
  delBtn.className = "btn danger";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", async () => {
    if (confirm(`Delete "${item.name || item.title || "this entry"}"?`)) {
      await dbDelete(store, item.id);
      renderView();
      toast("Deleted");
    }
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);
  card.appendChild(actions);

  return card;
}

function chipRow(list, extraClass = "") {
  const row = document.createElement("div");
  row.className = "tag-row";
  for (const t of list) {
    const s = document.createElement("span");
    s.className = "tag" + (extraClass ? " " + extraClass : "");
    s.textContent = t;
    row.appendChild(s);
  }
  return row;
}

async function reorder(store, siblings, idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= siblings.length) return;

  siblings.forEach((s, i) => {
    if (typeof s.order !== "number") s.order = i;
  });

  const tmp = siblings[idx].order;
  siblings[idx].order = siblings[target].order;
  siblings[target].order = tmp;

  await dbPut(store, siblings[idx]);
  await dbPut(store, siblings[target]);
  renderView();
}

// ---------- Timeline ----------
async function renderTimeline(container) {
  const [events, worlds, chars] = await Promise.all([
    dbGetAll("events"), dbGetAll("worlds"), dbGetAll("characters")
  ]);

  const filterBar = document.createElement("div");
  filterBar.className = "timeline-filter";
  filterBar.innerHTML = `<span>World:</span>`;
  const sel = document.createElement("select");
  const allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.textContent = "All worlds";
  sel.appendChild(allOpt);
  worlds.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  for (const w of worlds) {
    const o = document.createElement("option");
    o.value = w.id;
    o.textContent = w.name || "(Untitled)";
    sel.appendChild(o);
  }
  sel.value = state.timelineWorld;
  sel.addEventListener("change", () => {
    state.timelineWorld = sel.value;
    renderView();
  });
  filterBar.appendChild(sel);
  container.appendChild(filterBar);

  let list = events.filter(passesSearch);
  if (state.timelineWorld) list = list.filter(ev => ev.worldId === state.timelineWorld);

  if (list.length === 0) {
    container.appendChild(renderEmpty("events"));
    return;
  }

  list.sort((a, b) => {
    const ka = parseFloat(a.sortKey);
    const kb = parseFloat(b.sortKey);
    const aHas = !isNaN(ka), bHas = !isNaN(kb);
    if (aHas && bHas) return ka - kb;
    if (aHas) return -1;
    if (bHas) return 1;
    return (a.date || "").localeCompare(b.date || "") ||
           (a.title || "").localeCompare(b.title || "");
  });

  const groups = new Map();
  for (const ev of list) {
    const w = worlds.find(x => x.id === ev.worldId);
    const label = w ? w.name : "Unassigned";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(ev);
  }

  const tl = document.createElement("div");
  tl.className = "timeline";
  container.appendChild(tl);

  for (const label of groups.keys()) {
    const collapsed = state.collapsedGroups.has(label);

    const groupLabel = document.createElement("div");
    groupLabel.className = "tl-group-label" + (collapsed ? " collapsed" : "");
    groupLabel.textContent = label;
    groupLabel.addEventListener("click", () => {
      if (state.collapsedGroups.has(label)) state.collapsedGroups.delete(label);
      else state.collapsedGroups.add(label);
      renderView();
    });
    tl.appendChild(groupLabel);

    const body = document.createElement("div");
    body.className = "tl-group-body" + (collapsed ? " hidden" : "");
    tl.appendChild(body);

    for (const ev of groups.get(label)) {
      body.appendChild(await renderTimelineItem(ev, chars));
    }
  }
}

async function renderTimelineItem(ev, chars) {
  const item = document.createElement("div");
  item.className = "tl-item";

  const head = document.createElement("div");
  head.className = "tl-item-head";

  const title = document.createElement("h4");
  title.textContent = ev.title || "(Untitled event)";
  head.appendChild(title);

  const right = document.createElement("div");
  right.style.display = "flex";
  right.style.alignItems = "center";
  right.style.gap = "0.4rem";

  if (ev.date) {
    const date = document.createElement("span");
    date.className = "tl-date";
    date.textContent = ev.date;
    right.appendChild(date);
  }

  const star = document.createElement("button");
  star.className = "star-btn" + (ev.favourite ? " active" : "");
  star.innerHTML = `<svg viewBox="0 0 24 24" class="icon"><path d="M12 3 L14.9 9.3 L21.8 10.2 L16.7 15 L18 21.8 L12 18.5 L6 21.8 L7.3 15 L2.2 10.2 L9.1 9.3 Z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`;
  star.addEventListener("click", async (e) => {
    e.stopPropagation();
    ev.favourite = !ev.favourite;
    await dbPut("events", ev);
    renderView();
    toast(ev.favourite ? "Pinned" : "Unpinned");
  });
  right.appendChild(star);

  head.appendChild(right);
  item.appendChild(head);

  // Linked characters + ages
  if (!chars) chars = await dbGetAll("characters");
  const eventKey = parseFloat(ev.sortKey);
  const charChips = [];
  if (Array.isArray(ev.characterIds) && ev.characterIds.length) {
    for (const id of ev.characterIds) {
      const c = chars.find(x => x.id === id);
      if (!c) continue;
      let label = c.name || "(Untitled)";
      // Age at event if both numbers available
      const ageVal = parseFloat(c.age);
      if (!isNaN(ageVal) && !isNaN(eventKey)) {
        // If "age" looks like a birth year (negative or huge), calculate; otherwise treat age as age at "now" unknown.
        // We'll compute if age is small (<200) treat as "current age" but only show if sortKey looks like a year.
        if (ageVal > 0 && ageVal < 200 && Math.abs(eventKey) > 200) {
          // Assume "age" is current age relative to "today" year 1000 — skip; too ambiguous
        } else if (ageVal < 0 || ageVal > 200) {
          // Treat as birth year
          const atEvent = Math.round(eventKey - ageVal);
          if (atEvent >= 0 && atEvent < 200) label += ` (age ${atEvent})`;
        }
      }
      charChips.push(label);
    }
  }

  const meta = document.createElement("div");
  meta.className = "tl-meta";
  for (const cn of charChips) {
    const tag = document.createElement("span");
    tag.className = "tag cat";
    tag.textContent = cn;
    meta.appendChild(tag);
  }
  for (const t of parseTags(ev.tags)) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = t;
    meta.appendChild(tag);
  }
  if (meta.children.length) item.appendChild(meta);

  if (ev.description) {
    const body = document.createElement("div");
    body.className = "md-body";
    body.innerHTML = renderMarkdown(ev.description);
    item.appendChild(body);
  }

  const actions = document.createElement("div");
  actions.className = "tl-item-actions";
  const editBtn = document.createElement("button");
  editBtn.className = "btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openModal("events", ev));
  const delBtn = document.createElement("button");
  delBtn.className = "btn danger";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", async () => {
    if (confirm(`Delete "${ev.title || "this event"}"?`)) {
      await dbDelete("events", ev.id);
      renderView();
      toast("Deleted");
    }
  });
  actions.appendChild(editBtn);
  actions.appendChild(delBtn);
  item.appendChild(actions);

  return item;
}

// ---------- Relationships graph (with two-way inversion) ----------
async function renderRelationshipsGraph(container) {
  const chars = await dbGetAll("characters");
  if (chars.length === 0) {
    container.appendChild(renderEmpty("characters"));
    return;
  }

  const byId = new Map(chars.map(c => [c.id, c]));
  const edges = [];
  const seen = new Set();

  for (const c of chars) {
    const rels = Array.isArray(c.relationships) ? c.relationships : [];
    for (const r of rels) {
      if (!r || !r.targetId || !byId.has(r.targetId)) continue;
      // Draw once per undirected pair, preferring the labelled direction
      const key = [c.id, r.targetId].sort().join("|") + "|" + (r.type || "");
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: c.id, to: r.targetId, type: r.type || "link" });
    }
  }

  const wrap = document.createElement("div");
  wrap.className = "graph-wrap";
  container.appendChild(wrap);

  if (edges.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No relationships yet. Edit a character and add one.";
    p.style.color = "var(--ink-soft)";
    wrap.appendChild(p);
    return;
  }

  const size = Math.max(360, chars.length * 70);
  const cx = size / 2, cy = size / 2, r = size * 0.38;
  const positions = new Map();
  chars.forEach((c, i) => {
    const ang = (i / chars.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(c.id, { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) });
  });

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);

  for (const e of edges) {
    const a = positions.get(e.from);
    const b = positions.get(e.to);
    if (!a || !b) continue;
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
    line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
    line.setAttribute("stroke", "var(--brass)");
    line.setAttribute("stroke-width", "1.6");
    line.setAttribute("stroke-opacity", "0.65");
    svg.appendChild(line);

    const label = document.createElementNS(svgNS, "text");
    label.setAttribute("x", (a.x + b.x) / 2);
    label.setAttribute("y", (a.y + b.y) / 2 - 4);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("font-size", "10");
    label.setAttribute("fill", "var(--ink-soft)");
    label.textContent = e.type;
    svg.appendChild(label);
  }

  for (const c of chars) {
    const p = positions.get(c.id);
    const g = document.createElementNS(svgNS, "g");

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", p.x); circle.setAttribute("cy", p.y);
    circle.setAttribute("r", 18);
    circle.setAttribute("fill", "var(--paper-2)");
    circle.setAttribute("stroke", "var(--brass)");
    circle.setAttribute("stroke-width", "2");
    circle.style.cursor = "pointer";
    circle.addEventListener("click", () => openModal("characters", c));
    g.appendChild(circle);

    const text = document.createElementNS(svgNS, "text");
    text.setAttribute("x", p.x);
    text.setAttribute("y", p.y + 30);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "11");
    text.setAttribute("fill", "var(--ink)");
    text.textContent = (c.name || "(?)").slice(0, 14);
    g.appendChild(text);

    svg.appendChild(g);
  }

  wrap.appendChild(svg);

  // Human-readable list (with reverse relations shown)
  const listWrap = document.createElement("div");
  listWrap.style.marginTop = "1rem";
  const h = document.createElement("h2");
  h.textContent = "All connections";
  h.style.fontSize = "1rem";
  h.style.marginBottom = "0.5rem";
  listWrap.appendChild(h);

  const ul = document.createElement("div");
  ul.className = "recent-list";
  for (const c of chars) {
    const rels = Array.isArray(c.relationships) ? c.relationships : [];
    for (const r of rels) {
      const target = byId.get(r.targetId);
      if (!target) continue;
      const row = document.createElement("div");
      row.className = "recent-item";
      row.innerHTML = `<span>${escapeHtml(c.name || "(?)")} <em>${escapeHtml(r.type || "link")}</em> ${escapeHtml(target.name || "(?)")}</span>
        <span style="color:var(--ink-soft);font-size:0.8rem">${escapeHtml(inverseRelation(r.type))}</span>`;
      ul.appendChild(row);
    }
  }
  listWrap.appendChild(ul);
  wrap.appendChild(listWrap);
}

// ---------- Manuscript ----------
async function renderManuscript(container) {
  const chapters = await dbGetAll("manuscript");

  const wrapper = document.createElement("div");
  wrapper.className = "ms-wrapper";
  container.appendChild(wrapper);

  const toolbar = document.createElement("div");
  toolbar.style.display = "flex";
  toolbar.style.gap = "0.5rem";
  toolbar.style.flexWrap = "wrap";
  toolbar.innerHTML = "";
  const addPartBtn = document.createElement("button");
  addPartBtn.className = "btn primary";
  addPartBtn.textContent = "+ New Part / Act";
  addPartBtn.addEventListener("click", () => {
    const name = prompt("Part / Act title:", "Part One");
    if (!name) return;
    const newChapter = {
      id: uid(),
      partTitle: name.trim(),
      chapterTitle: "Chapter 1",
      body: "",
      characterIds: [],
      order: chapters.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isChapter: true,
    };
    dbPut("manuscript", newChapter).then(() => renderView());
  });
  toolbar.appendChild(addPartBtn);
  wrapper.appendChild(toolbar);

  if (chapters.length === 0) {
    wrapper.appendChild(renderEmpty("manuscript"));
    return;
  }

  // Group into parts by partTitle (keep order of first appearance)
  const partsMap = new Map();
  const sorted = [...chapters].sort((a, b) => (a.order || 0) - (b.order || 0));
  for (const ch of sorted) {
    const key = ch.partTitle || "Untitled Part";
    if (!partsMap.has(key)) partsMap.set(key, []);
    partsMap.get(key).push(ch);
  }

  for (const [partTitle, chs] of partsMap.entries()) {
    const partDiv = document.createElement("div");
    partDiv.className = "ms-part";

    const head = document.createElement("div");
    head.className = "ms-part-head";
    const titleEl = document.createElement("h3");
    titleEl.className = "ms-part-title";
    titleEl.textContent = partTitle;
    head.appendChild(titleEl);

    const actions = document.createElement("div");
    actions.className = "ms-part-actions";
    const addChBtn = document.createElement("button");
    addChBtn.className = "btn";
    addChBtn.textContent = "+ Chapter";
    addChBtn.addEventListener("click", () => {
      const nextNum = chs.length + 1;
      const newChapter = {
        id: uid(),
        partTitle,
        chapterTitle: `Chapter ${nextNum}`,
        body: "",
        characterIds: [],
        order: (Math.max(...chapters.map(c => c.order || 0)) || 0) + 1,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isChapter: true,
      };
      dbPut("manuscript", newChapter).then(() => renderView());
    });
    actions.appendChild(addChBtn);

    const delPartBtn = document.createElement("button");
    delPartBtn.className = "btn danger";
    delPartBtn.textContent = "Delete part";
    delPartBtn.addEventListener("click", async () => {
      if (!confirm(`Delete the entire "${partTitle}" part and all its chapters?`)) return;
      for (const ch of chs) await dbDelete("manuscript", ch.id);
      renderView();
    });
    actions.appendChild(delPartBtn);

    head.appendChild(actions);
    partDiv.appendChild(head);

    const list = document.createElement("div");
    list.className = "ms-chapter-list";
    for (const ch of chs) {
      const row = document.createElement("div");
      row.className = "ms-chapter";

      const left = document.createElement("div");
      left.style.flex = "1";
      left.style.minWidth = "0";
      const titleLine = document.createElement("div");
      titleLine.className = "ms-chapter-title";
      titleLine.textContent = ch.chapterTitle || "(Untitled chapter)";
      left.appendChild(titleLine);

      const meta = document.createElement("div");
      meta.className = "ms-chapter-meta";
      const wc = wordCount(ch.body || "");
      const charCount = (ch.characterIds || []).length;
      meta.textContent = `${wc.toLocaleString()} words${charCount ? " · " + charCount + " character" + (charCount === 1 ? "" : "s") : ""}`;
      left.appendChild(meta);

      row.appendChild(left);

      const right = document.createElement("div");
      right.className = "ms-chapter-actions";

      const openBtn = document.createElement("button");
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openManuscriptEditor(ch);
      });
      right.appendChild(openBtn);

      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!confirm(`Delete "${ch.chapterTitle}"?`)) return;
        await dbDelete("manuscript", ch.id);
        renderView();
      });
      right.appendChild(delBtn);

      row.appendChild(right);
      row.addEventListener("click", () => openManuscriptEditor(ch));
      list.appendChild(row);
    }
    partDiv.appendChild(list);
    wrapper.appendChild(partDiv);
  }
}

let activeMsEditor = null;

async function openManuscriptEditor(chapter) {
  activeMsEditor = chapter;
  const chars = await dbGetAll("characters");

  const overlay = document.createElement("div");
  overlay.className = "ms-editor";
  overlay.id = "ms-editor-overlay";

  // Head
  const head = document.createElement("div");
  head.className = "ms-editor-head";

  const titleInput = document.createElement("input");
  titleInput.className = "ms-editor-title";
  titleInput.value = chapter.chapterTitle || "Chapter";
  titleInput.placeholder = "Chapter title";

  const tools = document.createElement("div");
  tools.className = "ms-editor-tools";

  const insertCharBtn = document.createElement("button");
  insertCharBtn.className = "btn";
  insertCharBtn.textContent = "@ Character";
  insertCharBtn.addEventListener("click", () => {
    const picker = document.getElementById("ms-char-picker");
    if (!picker) return;
    picker.classList.toggle("hidden");
  });

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn primary";
  saveBtn.textContent = "Save";
  saveBtn.addEventListener("click", () => saveManuscript(chapter, titleInput.value, textarea.value));

  const closeBtn = document.createElement("button");
  closeBtn.className = "btn";
  closeBtn.textContent = "Close";
  closeBtn.addEventListener("click", () => {
    saveManuscript(chapter, titleInput.value, textarea.value).then(() => {
      overlay.remove();
      activeMsEditor = null;
      renderView();
    });
  });

  tools.appendChild(insertCharBtn);
  tools.appendChild(saveBtn);
  tools.appendChild(closeBtn);

  head.appendChild(titleInput);
  head.appendChild(tools);
  overlay.appendChild(head);

  // Body
  const body = document.createElement("div");
  body.className = "ms-editor-body";
  const textarea = document.createElement("textarea");
  textarea.value = chapter.body || "";
  textarea.placeholder = "Begin your chapter…";
  body.appendChild(textarea);
  overlay.appendChild(body);

  // Character picker dropdown
  const picker = document.createElement("div");
  picker.className = "ms-char-picker hidden";
  picker.id = "ms-char-picker";

  if (chars.length === 0) {
    const note = document.createElement("div");
    note.style.padding = "0.7rem";
    note.style.fontSize = "0.85rem";
    note.style.color = "var(--ink-soft)";
    note.textContent = "No characters yet. Create one first.";
    picker.appendChild(note);
  } else {
    for (const c of chars) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c.name || "(Untitled)";
      b.addEventListener("click", () => {
        const insert = `@${c.name || "Character"} `;
        const start = textarea.selectionStart || textarea.value.length;
        const end = textarea.selectionEnd || textarea.value.length;
        textarea.value = textarea.value.slice(0, start) + insert + textarea.value.slice(end);
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + insert.length;

        // Track characterIds on the chapter
        const ids = new Set(chapter.characterIds || []);
        ids.add(c.id);
        chapter.characterIds = [...ids];

        picker.classList.add("hidden");
      });
      picker.appendChild(b);
    }
  }
  overlay.appendChild(picker);

  // Status bar
  const status = document.createElement("div");
  status.className = "ms-editor-status";
  const wcEl = document.createElement("span");
  const draftEl = document.createElement("span");
  draftEl.className = "ms-draft-badge";
  status.appendChild(wcEl);
  status.appendChild(draftEl);
  overlay.appendChild(status);

  const updateStatus = () => {
    wcEl.textContent = `${wordCount(textarea.value).toLocaleString()} words · ${textarea.value.length.toLocaleString()} characters`;
    draftEl.textContent = "Auto-saving…";
  };
  textarea.addEventListener("input", updateStatus);
  updateStatus();

  // Auto-save every 4 seconds after edits
  let saveTimer = null;
  const scheduleAutosave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      await saveManuscript(chapter, titleInput.value, textarea.value);
      draftEl.textContent = "Saved";
    }, 4000);
  };
  textarea.addEventListener("input", scheduleAutosave);
  titleInput.addEventListener("input", scheduleAutosave);

  document.body.appendChild(overlay);
}

async function saveManuscript(chapter, title, body) {
  const updated = {
    ...chapter,
    chapterTitle: title || "Untitled chapter",
    body: body || "",
    updatedAt: Date.now(),
  };
  await dbPut("manuscript", updated);
  // Keep the reference in sync if someone keeps typing
  if (activeMsEditor && activeMsEditor.id === updated.id) {
    activeMsEditor = updated;
  }
}

// ---------- Favourites ----------
async function renderFavourites(container) {
  const worlds = (await dbGetAll("worlds")).filter(w => w.favourite);
  const chars = (await dbGetAll("characters")).filter(c => c.favourite);
  const events = (await dbGetAll("events")).filter(ev => ev.favourite);
  const arcs = (await dbGetAll("arcs")).filter(a => a.favourite);
  const notes = (await dbGetAll("notes")).filter(n => n.favourite);

  if (!worlds.length && !chars.length && !events.length && !arcs.length && !notes.length) {
    container.appendChild(renderEmpty("favourites"));
    return;
  }

  const sections = [
    { label: "Worlds", store: "worlds", items: worlds, kind: "grid" },
    { label: "Characters", store: "characters", items: chars, kind: "grid" },
    { label: "Story Arcs", store: "arcs", items: arcs, kind: "grid" },
    { label: "Notes", store: "notes", items: notes, kind: "grid" },
    { label: "Events", store: "events", items: events, kind: "timeline" },
  ];

  for (const s of sections) {
    if (!s.items.length) continue;
    const h = document.createElement("h2");
    h.textContent = s.label;
    h.style.marginTop = "1.25rem";
    container.appendChild(h);

    if (s.kind === "grid") {
      const grid = document.createElement("div");
      grid.className = "card-grid";
      container.appendChild(grid);
      s.items.forEach((it, i) => grid.appendChild(renderCard(s.store, it, s.items, i, false)));
    } else {
      const tl = document.createElement("div");
      tl.className = "timeline";
      container.appendChild(tl);
      for (const ev of s.items) tl.appendChild(await renderTimelineItem(ev));
    }
  }
}

// ---------- Modal form building ----------
async function buildFormFields(store) {
  const fieldsEl = document.getElementById("form-fields");
  fieldsEl.innerHTML = "";
  for (const field of SCHEMAS[store]) {
    if (field.type === "world-select") {
      const wrapper = document.createElement("div");
      wrapper.className = "field";
      const label = document.createElement("label");
      label.textContent = field.label;
      wrapper.appendChild(label);
      const select = document.createElement("select");
      select.id = `field-${field.name}`;
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "— none —";
      select.appendChild(blank);
      const worlds = await dbGetAll("worlds");
      worlds.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      for (const w of worlds) {
        const o = document.createElement("option");
        o.value = w.id;
        o.textContent = w.name || "(Untitled)";
        select.appendChild(o);
      }
      wrapper.appendChild(select);
      fieldsEl.appendChild(wrapper);
      continue;
    }

    if (field.type === "character-multi") {
      fieldsEl.appendChild(await buildChipMulti(field, "characters", "name"));
      continue;
    }
    if (field.type === "world-multi") {
      fieldsEl.appendChild(await buildChipMulti(field, "worlds", "name"));
      continue;
    }
    if (field.type === "event-multi") {
      fieldsEl.appendChild(await buildChipMulti(field, "events", "title"));
      continue;
    }
    if (field.type === "relationships") {
      fieldsEl.appendChild(await buildRelationshipsEditor(field));
      continue;
    }
    if (field.type === "image") {
      fieldsEl.appendChild(buildImagePicker(field));
      continue;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "field";
    const label = document.createElement("label");
    label.textContent = field.type === "textarea"
      ? field.label + "  (Markdown supported)"
      : field.label;
    label.setAttribute("for", `field-${field.name}`);
    wrapper.appendChild(label);

    let input;
    if (field.type === "textarea") {
      input = document.createElement("textarea");
    } else if (field.type === "select") {
      input = document.createElement("select");
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "—";
      input.appendChild(blank);
      for (const opt of field.options) {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        input.appendChild(o);
      }
    } else {
      input = document.createElement("input");
      input.type = "text";
      if (field.placeholder) input.placeholder = field.placeholder;
    }
    input.id = `field-${field.name}`;
    input.name = field.name;
    if (field.required) input.required = true;

    if (field.type === "textarea") {
      const split = document.createElement("div");
      split.className = "editor-split";

      const previewWrap = document.createElement("div");
      const previewLabel = document.createElement("div");
      previewLabel.className = "editor-preview-label";
      previewLabel.textContent = "Preview";
      const preview = document.createElement("div");
      preview.className = "editor-preview md-body";
      previewWrap.appendChild(previewLabel);
      previewWrap.appendChild(preview);

      const update = () => {
        preview.innerHTML = renderMarkdown(input.value) ||
          '<span style="color:var(--ink-soft);font-style:italic">Nothing to preview yet…</span>';
      };
      input.addEventListener("input", update);
      split.appendChild(input);
      split.appendChild(previewWrap);
      wrapper.appendChild(split);
      input._updatePreview = update;
    } else {
      wrapper.appendChild(input);
    }
    fieldsEl.appendChild(wrapper);
  }
}

async function buildChipMulti(field, store, labelField) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = field.label;
  wrapper.appendChild(label);

  const chipBox = document.createElement("div");
  chipBox.className = "chip-select";
  chipBox.dataset.multiField = field.name;
  chipBox.dataset.multiStore = store;

  const items = await dbGetAll(store);
  items.sort((a, b) => (a[labelField] || "").localeCompare(b[labelField] || ""));

  if (items.length === 0) {
    const empty = document.createElement("span");
    empty.className = "chip-empty";
    empty.textContent = "None available yet.";
    chipBox.appendChild(empty);
  } else {
    for (const it of items) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = it[labelField] || "(Untitled)";
      chip.dataset.refId = it.id;
      chip.addEventListener("click", () => chip.classList.toggle("selected"));
      chipBox.appendChild(chip);
    }
  }
  wrapper.appendChild(chipBox);
  return wrapper;
}

async function buildRelationshipsEditor(field) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = field.label;
  wrapper.appendChild(label);

  const list = document.createElement("div");
  list.className = "rel-list";
  list.dataset.relField = field.name;

  const chars = await dbGetAll("characters");
  const currentId = editingId;
  const others = chars.filter(c => c.id !== currentId);
  others.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  const addRow = (targetId = "", type = "", note = "") => {
    const row = document.createElement("div");
    row.className = "rel-row";

    const sel = document.createElement("select");
    const blank = document.createElement("option");
    blank.value = ""; blank.textContent = "— character —";
    sel.appendChild(blank);
    for (const c of others) {
      const o = document.createElement("option");
      o.value = c.id;
      o.textContent = c.name || "(Untitled)";
      if (c.id === targetId) o.selected = true;
      sel.appendChild(o);
    }

    const typeSel = document.createElement("select");
    for (const t of ["ally", "rival", "mentor", "student", "family", "love interest", "enemy", "friend", "other"]) {
      const o = document.createElement("option");
      o.value = t; o.textContent = t;
      if (t === type) o.selected = true;
      typeSel.appendChild(o);
    }

    const noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.placeholder = "note (optional)";
    noteInput.value = note;

    const rm = document.createElement("button");
    rm.type = "button";
    rm.textContent = "✕";
    rm.addEventListener("click", () => row.remove());

    row.appendChild(sel);
    row.appendChild(typeSel);
    row.appendChild(noteInput);
    row.appendChild(rm);
    list.appendChild(row);
  };

  wrapper.appendChild(list);

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn rel-add-btn";
  addBtn.textContent = "+ Add relationship";
  addBtn.addEventListener("click", () => addRow());
  wrapper.appendChild(addBtn);

  wrapper._populateRelationships = (rels = []) => {
    list.innerHTML = "";
    for (const r of rels) addRow(r.targetId, r.type, r.note || "");
  };

  return wrapper;
}

function buildImagePicker(field) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = field.label;
  wrapper.appendChild(label);

  const picker = document.createElement("div");
  picker.className = "image-picker";
  picker.dataset.imageField = field.name;

  const preview = document.createElement("div");
  preview.className = "image-picker-preview";
  picker.appendChild(preview);

  const actions = document.createElement("div");
  actions.className = "image-picker-actions";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;

  const chooseBtn = document.createElement("button");
  chooseBtn.type = "button";
  chooseBtn.className = "btn";
  chooseBtn.textContent = "Choose image…";
  chooseBtn.addEventListener("click", () => fileInput.click());

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "btn";
  clearBtn.textContent = "Remove";
  clearBtn.addEventListener("click", () => {
    preview.style.backgroundImage = "";
    picker.dataset.imageValue = "";
  });

  actions.appendChild(chooseBtn);
  actions.appendChild(clearBtn);
  actions.appendChild(fileInput);
  picker.appendChild(actions);
  wrapper.appendChild(picker);

  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      preview.style.backgroundImage = `url("${dataUrl}")`;
      picker.dataset.imageValue = dataUrl;
    };
    reader.readAsDataURL(f);
  });

  wrapper._setImageValue = (dataUrl) => {
    picker.dataset.imageValue = dataUrl || "";
    preview.style.backgroundImage = dataUrl ? `url("${dataUrl}")` : "";
  };

  return wrapper;
}

async function openModal(store, item = null) {
  currentStore = store;
  editingId = item ? item.id : null;

  const titleEl = document.getElementById("modal-title");
  const noun =
    store === "worlds" ? "World Entry"
    : store === "characters" ? "Character"
    : store === "arcs" ? "Story Arc"
    : store === "notes" ? "Note"
    : "Event";
  titleEl.textContent = (item ? "Edit " : "New ") + noun;

  await buildFormFields(store);

  if (item) {
    for (const field of SCHEMAS[store]) {
      if (["world-select", "character-multi", "world-multi", "event-multi", "relationships", "image"].includes(field.type)) continue;
      const el = document.getElementById(`field-${field.name}`);
      if (!el) continue;
      el.value = field.name === "tags" ? parseTags(item.tags).join(", ") : (item[field.name] || "");
    }
  }

  for (const field of SCHEMAS[store]) {
    if (field.type === "world-select") {
      const el = document.getElementById(`field-${field.name}`);
      if (el && item) el.value = item[field.name] || "";
    }
    if (["character-multi", "world-multi", "event-multi"].includes(field.type) && item) {
      const box = document.querySelector(`[data-multi-field="${field.name}"]`);
      if (!box) continue;
      const selected = new Set(item[field.name] || []);
      box.querySelectorAll(".chip").forEach(chip => {
        if (selected.has(chip.dataset.refId)) chip.classList.add("selected");
      });
    }
    if (field.type === "relationships" && item) {
      const allFields = document.querySelectorAll("#form-fields > .field");
      for (const f of allFields) {
        if (f._populateRelationships) {
          f._populateRelationships(item[field.name] || []);
          break;
        }
      }
    }
    if (field.type === "image") {
      const picker = document.querySelector(`[data-image-field="${field.name}"]`);
      const wrapper = picker?.closest(".field");
      if (wrapper && wrapper._setImageValue && item) {
        wrapper._setImageValue(item[field.name] || "");
      }
    }
    if (field.type === "textarea") {
      const el = document.getElementById(`field-${field.name}`);
      if (el && el._updatePreview) el._updatePreview();
    }
  }

  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
  editingId = null;
}

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("cancel-btn").addEventListener("click", closeModal);

// ---------- Auto-save drafts for standard modals ----------
let draftTimer = null;
function scheduleDraftSave() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(async () => {
    if (!currentStore || !editingId) return;
    const existing = (await dbGetAll(currentStore)).find(i => i.id === editingId);
    if (!existing) return;
    const data = { ...existing, updatedAt: Date.now() };
    for (const field of SCHEMAS[currentStore]) {
      if (["world-select", "character-multi", "world-multi", "event-multi", "relationships", "image"].includes(field.type)) continue;
      const el = document.getElementById(`field-${field.name}`);
      if (!el) continue;
      const val = el.value.trim();
      data[field.name] = field.name === "tags" ? parseTags(val) : val;
    }
    await dbPut(currentStore, data);
  }, 3000);
}
document.getElementById("modal-form").addEventListener("input", scheduleDraftSave);

// ---------- Form submit ----------
document.getElementById("modal-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const existing = editingId
    ? (await dbGetAll(currentStore)).find(i => i.id === editingId)
    : null;

  const data = {
    id: editingId || uid(),
    favourite: existing?.favourite || false,
    order: existing?.order,
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now(),
  };

  for (const field of SCHEMAS[currentStore]) {
    if (["world-select", "character-multi", "world-multi", "event-multi", "relationships", "image"].includes(field.type)) continue;
    const el = document.getElementById(`field-${field.name}`);
    if (!el) continue;
    const val = el.value.trim();
    data[field.name] = field.name === "tags" ? parseTags(val) : val;
  }

  for (const field of SCHEMAS[currentStore]) {
    if (field.type === "world-select") {
      const el = document.getElementById(`field-${field.name}`);
      if (el) data[field.name] = el.value;
    }
    if (["character-multi", "world-multi", "event-multi"].includes(field.type)) {
      const box = document.querySelector(`[data-multi-field="${field.name}"]`);
      data[field.name] = box
        ? [...box.querySelectorAll(".chip.selected")].map(c => c.dataset.refId)
        : [];
    }
    if (field.type === "relationships") {
      const allFields = document.querySelectorAll("#form-fields > .field");
      let found = null;
      for (const f of allFields) {
        if (f._populateRelationships) { found = f; break; }
      }
      const rels = [];
      if (found) {
        const rows = found.querySelectorAll(".rel-row");
        rows.forEach(row => {
          const selects = row.querySelectorAll("select");
          const sel = selects[0];
          const typeSel = selects[1];
          const noteInput = row.querySelector("input");
          if (!sel.value) return;
          rels.push({
            targetId: sel.value,
            type: typeSel ? typeSel.value : "other",
            note: noteInput ? noteInput.value.trim() : "",
          });
        });
      }
      data[field.name] = rels;
    }
    if (field.type === "image") {
      const picker = document.querySelector(`[data-image-field="${field.name}"]`);
      data[field.name] = picker?.dataset.imageValue || "";
    }
  }

  await dbPut(currentStore, data);

  // Two-way relationship: for each new relation, add the inverse on the target if not present
  if (currentStore === "characters" && Array.isArray(data.relationships)) {
    const chars = await dbGetAll("characters");
    for (const rel of data.relationships) {
      const target = chars.find(c => c.id === rel.targetId);
      if (!target) continue;
      const targetRels = Array.isArray(target.relationships) ? [...target.relationships] : [];
      const hasBack = targetRels.some(r => r.targetId === data.id);
      if (!hasBack) {
        targetRels.push({
          targetId: data.id,
          type: inverseRelation(rel.type),
          note: "",
        });
        await dbPut("characters", { ...target, relationships: targetRels, updatedAt: Date.now() });
      }
    }
  }

  closeModal();
  renderView();
  toast("Saved");
});

// ---------- Add / Templates / Quick capture / Prompt ----------
document.getElementById("add-btn").addEventListener("click", () => {
  const map = {
    worlds: "worlds", characters: "characters", events: "events",
    arcs: "arcs", notes: "notes"
  };
  const store = map[state.view];
  if (store) openModal(store);
});

document.getElementById("template-btn").addEventListener("click", () => openTemplateModal());
document.getElementById("template-close").addEventListener("click", () => {
  document.getElementById("template-modal").classList.add("hidden");
});

function openTemplateModal() {
  const list = document.getElementById("template-list");
  list.innerHTML = "";
  for (const t of TEMPLATES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.style.justifyContent = "flex-start";
    btn.innerHTML = `<strong>${escapeHtml(t.label)}</strong>&nbsp;<span style="color:var(--ink-soft);font-size:0.82rem">→ ${t.store}</span>`;
    btn.addEventListener("click", async () => {
      document.getElementById("template-modal").classList.add("hidden");
      await createFromTemplate(t);
    });
    list.appendChild(btn);
  }
  document.getElementById("template-modal").classList.remove("hidden");
}

async function createFromTemplate(t) {
  const draft = {
    id: uid(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const allowed = new Set(SCHEMAS[t.store].map(f => f.name));
  for (const [k, v] of Object.entries(t.seed || {})) {
    if (allowed.has(k)) draft[k] = v;
  }
  await dbPut(t.store, draft);
  await renderView();
  openModal(t.store, draft);
}

// Quick capture
document.getElementById("fab").addEventListener("click", () => openQuickModal());
document.getElementById("quick-close").addEventListener("click", () => {
  document.getElementById("quick-modal").classList.add("hidden");
});

function openQuickModal() {
  const list = document.getElementById("quick-list");
  list.innerHTML = "";
  const items = [
    { label: "Quick Character", store: "characters" },
    { label: "Quick World Entry", store: "worlds" },
    { label: "Quick Event", store: "events" },
    { label: "Quick Arc", store: "arcs" },
    { label: "Quick Note", store: "notes" },
  ];
  for (const it of items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.style.justifyContent = "flex-start";
    btn.textContent = it.label;
    btn.addEventListener("click", async () => {
      document.getElementById("quick-modal").classList.add("hidden");
      const draft = { id: uid(), createdAt: Date.now(), updatedAt: Date.now() };
      await dbPut(it.store, draft);
      openModal(it.store, draft);
    });
    list.appendChild(btn);
  }
  document.getElementById("quick-modal").classList.remove("hidden");
}

// Prompt
document.getElementById("prompt-btn").addEventListener("click", () => openPromptModal());
document.getElementById("prompt-close").addEventListener("click", () => {
  document.getElementById("prompt-modal").classList.add("hidden");
});

async function openPromptModal() {
  const [chars, worlds, events] = await Promise.all([
    dbGetAll("characters"), dbGetAll("worlds"), dbGetAll("events")
  ]);
  const pick = arr => arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;
  const char = pick(chars);
  const world = pick(worlds);
  const event = pick(events);

  const prompts = [];
  if (char) prompts.push(`What secret is ${char.name || "your character"} hiding from the people closest to them?`);
  if (char) prompts.push(`Describe ${char.name || "your character"} at their lowest point — and what they do next.`);
  if (world) prompts.push(`What does the air smell like in ${world.name || "that place"} at dawn? Who is awake?`);
  if (world) prompts.push(`Name three unspoken rules everyone in ${world.name || "that place"} obeys.`);
  if (event) prompts.push(`What happened the night before "${event.title || "that event"}"?`);
  if (char && world) prompts.push(`Why does ${char.name || "your character"} refuse to return to ${world.name || "that place"}?`);
  prompts.push("What does your protagonist want that they would never admit out loud?");
  prompts.push("What would break the story if it disappeared tomorrow?");
  prompts.push("Write the last line of the chapter before you write the first.");

  const chosen = prompts[Math.floor(Math.random() * prompts.length)];

  const body = document.getElementById("prompt-body");
  body.innerHTML = `<p style="margin:0 0 1rem">${escapeHtml(chosen)}</p>`;
  const another = document.createElement("button");
  another.className = "btn";
  another.textContent = "Another one";
  another.addEventListener("click", () => openPromptModal());
  body.appendChild(another);

  document.getElementById("prompt-modal").classList.remove("hidden");
}

// ---------- Export / Import ----------
document.getElementById("export-btn").addEventListener("click", async () => {
  const [worlds, characters, events, arcs, notes, manuscript] = await Promise.all([
    dbGetAll("worlds"), dbGetAll("characters"), dbGetAll("events"),
    dbGetAll("arcs"), dbGetAll("notes"), dbGetAll("manuscript")
  ]);
  const blob = new Blob(
    [JSON.stringify({
      app: "Quill & Compass",
      version: DB_VERSION,
      exportedAt: new Date().toISOString(),
      worlds, characters, events, arcs, notes, manuscript,
    }, null, 2)],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `quill-compass-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast("Exported");
});

document.getElementById("import-btn").addEventListener("click", () => {
  document.getElementById("import-file").click();
});

document.getElementById("import-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data || (!data.worlds && !data.characters && !data.events && !data.arcs && !data.notes && !data.manuscript)) {
      toast("Invalid backup file");
      return;
    }
    if (!confirm("Importing will replace your current data. Continue?")) return;

    for (const store of ["worlds", "characters", "events", "arcs", "notes", "manuscript"]) {
      await dbClear(store);
      for (const it of data[store] || []) await dbPut(store, it);
    }
    renderView();
    toast("Imported");
  } catch (err) {
    toast("Could not read file");
  } finally {
    e.target.value = "";
  }
});

// ---------- Service worker ----------
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js");
}

// ---------- Boot ----------
renderView();
