/* The guest side of a client review: read ten short pages, comment on a page, or highlight a passage and suggest
   better wording. No account. Everything sent goes to the published revision it was written against.
   Layout follows the reference cards: a navigation tree on the left, one white card, a full-height visual or a
   reading column, round back/next controls. */
import { UI, snapshotCards, snapshotIn, snapshotLangs, LIMITS, avatarFor, matchPerson } from "/reviews.js";

const root = document.getElementById("rv");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
const params = new URLSearchParams(location.search);
const token = (location.pathname.match(/^\/r\/([A-Za-z0-9_-]{20,})$/) || [])[1] || "";
const preview = params.get("preview") || "";
const rnd = () => "s_" + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("");
const ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" opacity=".35"/><path d="M14 8l-4 4 4 4"/></svg>';
const ARROW_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function fmtDate(d) { try { return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d + "T12:00:00")); } catch (e) { return d || ""; } }
const visualSrc = n => "/visuals/v" + (/^[1-6]$/.test(String(n)) ? n : "1") + ".svg";

let snap = null, cur = null, lang = "en", revId = "", T = UI.en, cards = [], idx = 0, name = "", queue = [], mine = {}, seen = {}, done = false, panel = null, toastTimer = 0;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
const K = k => "alie.rv." + revId + "." + k;
const CODE_KEY = "alie.rv.code." + token;
let accessCode = (() => { try { return sessionStorage.getItem(CODE_KEY) || ""; } catch (e) { return ""; } })();
const withCode = h => accessCode ? Object.assign({}, h || {}, { "X-Review-Code": accessCode }) : (h || {});
/* author view: what readers wrote, shown in place. Only the signed-in preview receives it. */
let authorFb = null, authorRevs = [], authorPeople = [], showFb = true, fbPanel = false;
const hooks = { afterRender: null }; /* the signed-in preview attaches its editing layer here */

async function boot() {
  let r, j;
  try {
    r = preview ? await fetch("/api/reviews/preview?pilot=" + encodeURIComponent(preview.split("/")[0]) + "&review=" + encodeURIComponent(preview.split("/")[1] || "")) : await fetch("/api/public/review/" + encodeURIComponent(token), { headers: withCode() });
    j = await r.json();
  } catch (e) { return closed(true); }
  if (!preview && j && j.needsCode) return askCode(j);
  if (!r.ok || !j.snapshot) return closed(false, j && j.error);
  snap = j.snapshot; revId = preview ? "preview:" + preview : j.revisionId;
  const langs = snapshotLangs(snap);
  const browser = ((navigator.languages || [navigator.language || ""]).map(l => String(l).slice(0, 2).toLowerCase()).find(l => langs.indexOf(l) !== -1)) || "";
  const wanted = store.get("alie.rv.lang", "") || (params.get("lang") || "") || browser;
  setLang(langs.indexOf(wanted) !== -1 ? wanted : snap.lang);
  if (preview) { authorFb = j.feedback || []; authorRevs = j.revisions || []; authorPeople = j.people || []; showFb = store.get("alie.rv.showfb", true) !== false; }
  name = store.get("alie.rv.name", ""); queue = store.get(K("q"), []); mine = store.get(K("mine"), {}); seen = store.get(K("seen"), {}); done = !!store.get(K("done"), false);
  idx = Math.min(cards.length, Math.max(0, Number(store.get(K("pos"), 0)) || 0));
  render();
  retryQueue();
  window.addEventListener("online", retryQueue);
  if (preview) import("/review-edit.js").then(m => m.attach({ root, params, preview, esc, hooks, render, go, get lang() { return lang; }, get idx() { return idx; }, get cards() { return cards; }, switchLang(l) { setLang(l); render(); }, setSnap(s) { snap = s; setLang(snapshotLangs(snap).indexOf(lang) !== -1 ? lang : snap.lang); if (idx > cards.length) idx = cards.length; } })).catch(() => {});
}
/* the whole experience follows the language: labels, pages, and the language a comment is filed under */
function setLang(l) {
  lang = l; cur = snapshotIn(snap, lang); T = UI[lang] || UI.en; cards = snapshotCards(snap, lang);
  document.documentElement.lang = lang; document.title = (cur.title || "ALIE") + " · " + T.cover;
  store.set("alie.rv.lang", lang);
}
/* a protected link: ask for the code before anything else is shown; the title stays hidden until it is right */
function askCode(j) {
  const L = (navigator.language || "fr").toLowerCase().startsWith("en") ? UI.en : UI.fr;
  const O = L === UI.en ? UI.fr : UI.en;
  root.innerHTML = '<form class="rv-code" id="rvcode"><div class="wm">ALIE</div><h1>' + esc(L.codeTitle) + '</h1><p>' + esc(L.codeHint) + '<br><span class="alt">' + esc(O.codeHint) + '</span></p>' +
    '<label for="rvc">' + esc(L.codeLabel) + ' · ' + esc(O.codeLabel) + '</label><input id="rvc" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="24" required>' +
    '<button type="submit">' + esc(L.codeOpen) + '</button><div class="err" role="alert">' + (j.wrong ? esc(L.codeWrong) : j.error ? esc(j.error) : "") + "</div></form>";
  const f = document.getElementById("rvcode"), inp = document.getElementById("rvc");
  inp.focus();
  f.addEventListener("submit", e => {
    e.preventDefault();
    accessCode = inp.value.trim();
    try { sessionStorage.setItem(CODE_KEY, accessCode); } catch (err) { /* private mode */ }
    boot();
  });
}
function closed(network, why) {
  root.innerHTML = '<div class="rv-closed"><h1>' + esc(network ? "Cannot reach the server" : T.closed) + "</h1><p>" + esc(network ? "Check your connection and reload." : (why || T.closedHint)) + "</p></div>";
}

/* ---------- rendering ---------- */
function render() {
  const N = cards.length;
  const sections = cur.sections;
  const langs = snapshotLangs(snap);
  const other = langs.find(x => x !== lang);
  const langBtn = other ? '<div class="rv-langs" role="group" aria-label="Language / Langue">' + ["fr", "en"].filter(x => langs.includes(x)).map(x => x === lang ? '<button aria-pressed="true" lang="' + x + '">' + (x === "fr" ? "Français" : "English") + "</button>" : '<button aria-pressed="false" data-lang="' + x + '" lang="' + x + '" title="' + (x === "fr" ? "Lire en français" : "Read in English") + '">' + (x === "fr" ? "Français" : "English") + "</button>").join("") + "</div>" : "";
  const seenCount = Object.keys(seen).length;
  const DOC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/></svg>';
  let side = '<div class="rv-brandrow"><a class="rv-brand" href="#" data-go="0"><span class="wm">ALIE</span><span class="who">' + esc(cur.title) + "</span></a></div>";
  let n = 0;
  sections.forEach((s, si) => {
    side += '<button class="rv-sec"><span class="ic">' + (si + 1) + '</span><span class="t">' + esc(s.title) + '</span><span class="ch">⌃</span></button>';
    s.cards.forEach(c => { n++; const m = authorFb ? liveFb(c.id).length : (mine[c.id] || []).length; side += '<button class="rv-item" data-go="' + n + '" aria-current="' + (idx === n && !done) + '"><span class="box' + (seen[c.id] ? " on" : "") + '">' + DOC + '</span><span class="t">' + esc(c.title) + "</span>" + (m ? '<span class="dot">' + m + "</span>" : "") + "</button>"; });
  });
  side += '<div class="foot"><span class="clock"></span><span>' + seenCount + " " + esc(T.of) + " " + N + " " + esc(lang === "fr" ? "pages lues" : "pages read") + "</span></div>";

  let card;
  const menuBtn = '<button class="rv-menu" data-menu>☰ ' + esc(T.sections) + "</button>";
  if (done) {
    card = '<div class="rv-card article">' + menuBtn + '<div class="rv-scroll"><div class="rv-col"><h1>' + esc(T.finished.split(".")[0]) + '.</h1><div class="rule"></div><div class="rv-body"><p>' + esc(T.finished.split(".").slice(1).join(".").trim()) + "</p><p>" + esc(T.finishNote) + '</p></div></div></div>' +
      '<button class="rv-back" data-go="' + N + '" data-undone="1" aria-label="' + esc(T.back) + '">' + ARROW_L + "</button></div>";
  } else if (idx === 0) {
    card = '<div class="rv-card visual hero">' + menuBtn + '<img class="rv-visual" src="' + visualSrc(1) + '" alt=""><div class="rv-hero"><h1>' + esc(cur.title) + '</h1><div class="sub">' + esc(cur.subtitle) + '</div><div class="meta">' + esc(T.prepared) + " <b>" + esc(snap.author) + "</b> · " + esc(T.lastUpdated) + " " + esc(fmtDate(snap.date)) + " · " + esc(T.revision) + " " + esc(String(snap.revision)) + "</div>" + (cur.intro ? '<p class="msg">' + inline(cur.intro) + "</p>" : "") + "</div>" +
      controls(N) + "</div>";
  } else {
    const c = cards[idx - 1];
    const sec = sections.find(s => s.cards.some(x => x.id === c.id));
    const layout = c.layout || "article";
    const commentBtn = '<button class="rv-cbtn" data-page-comment title="' + esc(T.prompt) + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>' + esc(T.comment) + "</span></button>";
    if (layout === "visual" || layout === "visual-right") {
      card = '<div class="rv-card visual' + (layout === "visual-right" ? " right" : "") + '">' + menuBtn + commentBtn + '<img class="rv-visual" src="' + visualSrc(c.visual || (idx % 6) + 1) + '" alt=""><div class="rv-text"><h1>' + esc(c.title) + '</h1><div class="rv-body" data-card="' + esc(c.id) + '">' + c.blocks.map(b => renderBlock(b, true)).join("") + (idx === N && cur.closing ? '<p class="closing">' + inline(cur.closing) + "</p>" : "") + "</div>" + renderMine(c.id) + "</div>" + controls(N) + "</div>";
    } else {
      let blocks = c.blocks.map(b => renderBlock(b, false));
      if (c.figure && blocks.length) { const last = blocks.pop(); blocks.push('<div class="rv-fig">' + last + '<img src="' + visualSrc(c.figure) + '" alt=""></div>'); }
      card = '<div class="rv-card article">' + menuBtn + commentBtn + '<div class="rv-scroll"><div class="rv-col' + (c.blocks.some(b => b.kind === "table" || b.kind === "columns") ? " wide" : "") + '"><div class="eyebrow" style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a8a8a;margin-bottom:14px">' + esc(sec ? sec.title : "") + '</div><h1>' + esc(c.title) + '</h1><div class="rule"></div><div class="rv-body" data-card="' + esc(c.id) + '">' + blocks.join("") + (idx === N && cur.closing ? '<div class="rv-quote">' + inline(cur.closing) + "</div>" : "") + "</div>" + renderMine(c.id) + "</div></div>" + controls(N) + "</div>";
    }
  }
  root.setAttribute("data-panel", panel ? "open" : "closed");
  root.innerHTML = '<aside class="rv-side" id="side">' + side + "</aside>" + langBtn + (authorFb ? fbButton() : "") + (preview ? '<div class="rv-preview">Preview · comments are off</div>' : "") + card;
  const cardEl = root.querySelector(".rv-card");
  if (panel && cardEl) { const pn = document.createElement("aside"); pn.className = "rv-panel"; pn.id = "panel"; pn.innerHTML = renderPanel(); cardEl.appendChild(pn); }
  if (cardEl) { const bg = document.createElement("div"); bg.className = "rv-bar-bg"; cardEl.appendChild(bg); }
  if (authorFb) { if (showFb && !root.classList.contains("editing") && idx > 0 && !done) decorate(cards[idx - 1]); if (fbPanel) openFbPanel(); }
  wire();
  if (hooks.afterRender) hooks.afterRender();
}
function controls(N) {
  const back = '<button class="rv-back" data-go="' + (idx - 1) + '"' + (idx <= 0 ? " disabled" : "") + ' aria-label="' + esc(T.back) + '">' + ARROW_L + '<span class="lb">' + esc(T.back) + "</span></button>";
  const count = idx ? '<span class="rv-count">' + idx + " " + esc(T.of) + " " + N + "</span>" : "";
  let next;
  if (idx === 0) next = '<button class="rv-next pill hero" data-go="1">' + esc(T.start) + " " + ARROW_R + "</button>";
  else if (idx < N) next = '<button class="rv-next pill" data-go="' + (idx + 1) + '">' + esc(T.next) + " " + ARROW_R + "</button>";
  else next = preview ? "" : '<button class="rv-next pill dark" data-finish>' + esc(T.finish) + "</button>";
  return back + count + next;
}
/* ---------- author view ---------- */
const foldName = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function who(name) {
  const person = matchPerson(name, authorPeople);
  const me = /^uzziel\b/.test(foldName(name).trim());
  const display = me ? "Uzziel Tamon" : person ? person.name : (name || "?");
  return { display, av: avatarFor(display, { me }) };
}
function avHtml(name) { const w = who(name); return '<span class="fb-av" style="background:' + w.av.colour + '" title="' + esc(w.display) + '">' + esc(w.av.initials) + "</span>"; }
function liveFb(cardId) { return (authorFb || []).filter(f => f.kind !== "finish" && f.state !== "Closed" && (!cardId || f.card === cardId)); }
function fbDate(t) { try { return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", { day: "numeric", month: "short" }).format(new Date(t)); } catch (e) { return ""; } }
function fbHtml(f, withQuote) {
  const w = who(f.name);
  const meta = [fbDate(f.created), f.revision ? T.fbVersion + " " + f.revision : "", f.lang && f.lang !== lang ? T.fbOther : ""].filter(Boolean).join(" · ");
  return '<div class="fb-in">' + avHtml(f.name) + '<div class="fb-body"><div class="fb-who"><b>' + esc(w.display) + "</b><span>" + esc(meta) + "</span></div>" +
    (withQuote && f.quote ? "<q>" + esc(f.quote.slice(0, 180)) + (f.quote.length > 180 ? "…" : "") + "</q>" : "") +
    (f.suggestion ? '<p class="sug">→ ' + esc(f.suggestion) + "</p>" : "") + (f.text ? "<p>" + esc(f.text) + "</p>" : "") + "</div></div>";
}
/* where a comment belongs on the page now: the item it answers, the table row, the passage it was written on, or the page */
function locate(f, c) {
  if (f.item) { const lists = c.blocks.filter(b => b.kind === "steps"); const b = lists[f.item.list]; if (b && f.item.index < b.items.length) return { type: "item", block: b, index: f.item.index }; }
  if (!f.block) return { type: "page" };
  const direct = c.blocks.find(b => b.id === f.block);
  if (direct) return f.row >= 0 && direct.kind === "table" ? { type: "row", block: direct, row: f.row } : { type: "block", block: direct };
  const rv = authorRevs.find(r => r.n === f.revision);
  const old = rv ? snapshotCards(rv.snapshot, f.lang).find(x => x.id === c.id) : null;
  const ob = old ? old.blocks.find(b => b.id === f.block) : null;
  if (!ob) return { type: "page" };
  const same = old.blocks.filter(b => b.kind === ob.kind), k = same.indexOf(ob), now = c.blocks.filter(b => b.kind === ob.kind)[k];
  if (!now) return { type: "page" };
  return f.row >= 0 && now.kind === "table" ? { type: "row", block: now, row: f.row } : { type: "block", block: now };
}
function decorate(c) {
  const page = [];
  liveFb(c.id).sort((a, b) => a.created - b.created).forEach(f => {
    const at = locate(f, c);
    const wrap = at.block ? root.querySelector('.rv-block[data-block="' + at.block.id + '"]') : null;
    if (at.type === "item" && wrap) { const it = wrap.querySelectorAll(".rv-num")[at.index]; if (it) { it.insertAdjacentHTML("beforeend", fbHtml(f, false)); return; } }
    if (at.type === "row" && wrap) { const tr = wrap.querySelectorAll("tbody tr")[at.row]; const td = tr && tr.querySelector("td.ans"); if (td) { td.insertAdjacentHTML("beforeend", fbHtml(f, false)); return; } }
    if (at.type === "block" && wrap) { wrap.insertAdjacentHTML("afterend", '<div class="fb-anchor">' + fbHtml(f, true) + "</div>"); return; }
    page.push(f);
  });
  const body = root.querySelector(".rv-body[data-card]");
  if (page.length && body) body.insertAdjacentHTML("beforeend", '<div class="fb-page"><div class="lab">' + esc(T.fbOnPage) + " · " + page.length + "</div>" + page.map(f => fbHtml(f, true)).join("") + "</div>");
}
function fbButton() { const n = liveFb().length; return '<button class="rv-fbbtn" data-fb-open aria-expanded="' + fbPanel + '">' + avHtml("Uzziel") + "<span>" + esc(T.fbTitle) + "</span><em>" + n + "</em></button>"; }
function openFbPanel() {
  const all = liveFb(), closedN = (authorFb || []).filter(f => f.state === "Closed" && f.kind !== "finish").length;
  const fin = (authorFb || []).filter(f => f.kind === "finish");
  let h = '<button class="x" data-fb-close aria-label="' + esc(T.cancel) + '">×</button><h2>' + esc(T.fbTitle) + "</h2>";
  h += '<label class="fb-toggle"><input type="checkbox" data-fb-toggle' + (showFb ? " checked" : "") + "> " + esc(T.fbShow) + "</label>";
  fin.forEach(f => { h += '<div class="fb-fin">' + avHtml(f.name) + "<span><b>" + esc(who(f.name).display) + "</b> " + esc(T.fbFinished) + " " + f.revision + " · " + esc(fbDate(f.created)) + "</span></div>"; });
  if (!all.length) h += '<p class="fb-none">' + esc(T.fbNone) + "</p>";
  cards.forEach((c, i) => {
    const list = all.filter(f => f.card === c.id).sort((a, b) => a.created - b.created);
    if (!list.length) return;
    h += '<button class="fb-pagehead" data-go="' + (i + 1) + '"><span>' + (i + 1) + ". " + esc(c.title) + "</span><em>" + list.length + "</em></button>";
    list.forEach(f => {
      const lists = c.blocks.filter(b => b.kind === "steps");
      const item = f.item && lists[f.item.list] ? lists[f.item.list].items[f.item.index] : "";
      h += (item ? '<div class="fb-ans">' + esc(T.fbAnswers) + " " + (f.item.index + 1) + ". " + esc(String(item).replace(/\*\*/g, "").slice(0, 90)) + "</div>" : "") + fbHtml(f, !item);
    });
  });
  if (closedN) h += '<p class="fb-none">' + closedN + " " + esc(T.fbClosed) + "</p>";
  let pn = document.getElementById("fbpanel");
  if (!pn) { pn = document.createElement("aside"); pn.id = "fbpanel"; pn.className = "rv-fbpanel"; root.appendChild(pn); }
  pn.innerHTML = h;
  pn.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => { go(Number(b.dataset.go)); }));
  pn.querySelector("[data-fb-close]").addEventListener("click", () => { fbPanel = false; render(); });
  pn.querySelector("[data-fb-toggle]").addEventListener("change", e => { showFb = e.target.checked; store.set("alie.rv.showfb", showFb); render(); });
}

function flowItem(i, cls) { return '<div class="fl-node' + (cls ? " " + cls : "") + '">' + (i.actor ? '<span class="fl-actor">' + inline(i.actor) + "</span>" : "") + '<span class="fl-label">' + inline(i.label) + "</span>" + (i.note ? '<span class="fl-note">' + inline(i.note) + "</span>" : "") + "</div>"; }
function renderFlow(b) {
  const arrow = '<div class="fl-arrow" aria-hidden="true"></div>';
  return '<div class="rv-flow" role="img" aria-label="' + esc(T.flowAria) + '">' + b.nodes.map((n, i) => {
    let h;
    if (n.kind === "parallel") h = '<div class="fl-par">' + n.items.map(it => flowItem(it)).join('<div class="fl-plus">+</div>') + "</div>";
    else if (n.kind === "fanout") h = '<div class="fl-fan">' + n.items.map(it => flowItem(it, "fan")).join("") + "</div>";
    else if (n.kind === "band") h = '<div class="fl-band">' + (n.actor ? '<span class="fl-actor">' + inline(n.actor) + "</span>" : "") + inline(n.label) + (n.note ? ' <span class="fl-note">' + inline(n.note) + "</span>" : "") + "</div>";
    else if (n.kind === "decision") h = '<div class="fl-dec"><span class="fl-q">?</span><span class="fl-label">' + inline(n.label) + "</span>" + (n.options.length ? '<div class="fl-opts">' + n.options.map(o => '<span class="fl-opt"><b>' + inline(o.answer) + "</b> → " + inline(o.to) + "</span>").join("") + "</div>" : "") + "</div>";
    else h = flowItem(n);
    const last = i === b.nodes.length - 1 || n.kind === "band" || (b.nodes[i + 1] && b.nodes[i + 1].kind === "band");
    return h + (last ? "" : arrow);
  }).join("") + "</div>";
}
function renderTeam(b) {
  return '<div class="rv-team">' + b.people.map(p => { const ini = p.name.split(/[\s-]+/).filter(Boolean).slice(0, 2).map(x => x[0]).join("").toUpperCase(); return '<div class="tm"><span class="tm-ini" aria-hidden="true">' + esc(ini) + '</span><div><b>' + inline(p.name) + "</b>" + (p.title ? '<span class="tm-title">' + inline(p.title) + "</span>" : "") + (p.role ? "<p>" + inline(p.role) + "</p>" : "") + "</div></div>"; }).join("") + "</div>";
}
function renderBlock(b, compact) {
  let inner;
  if (b.kind === "flow") inner = renderFlow(b);
  else if (b.kind === "team") inner = renderTeam(b);
  else if (b.kind === "h") inner = "<h2>" + inline(b.text) + "</h2>" + (b.rest ? "<p>" + inline(b.rest) + "</p>" : "");
  else if (b.kind === "callout") inner = '<div class="rv-quote' + (/^(to confirm|à confirmer)/i.test(b.text) ? " pink" : "") + '">' + inline(b.text) + "</div>";
  else if (b.kind === "steps") inner = b.items.map((it, i) => { const m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(it); return '<div class="rv-num"><span class="n">' + (i + 1) + "</span>" + (m ? "<b>" + inline(m[1]) + "</b>" + inline(m[2]) : inline(it)) + "</div>"; }).join("");
  else if (b.kind === "list") inner = "<ul>" + b.items.map(i => "<li>" + inline(i) + "</li>").join("") + "</ul>";
  else if (b.kind === "table") inner = renderTable(b);
  else if (b.kind === "columns") inner = '<div class="rv-grid">' + b.head.map((h, i) => '<div><img class="ico" src="' + visualSrc(2 + i) + '" alt=""><b>' + inline(h) + "</b>" + b.rows.map(r => "<p>" + inline(r[i] || "") + "</p>").join("") + "</div>").join("") + "</div>";
  else inner = '<p class="' + (b.text.length <= 70 && /:$/.test(b.text) ? "lead" : "") + '">' + inline(b.text) + "</p>";
  return '<div class="rv-block" data-block="' + esc(b.id) + '">' + inner + "</div>";
}
function answerFor(cardId, blockId, row) {
  const pend = queue.filter(q => q.payload.card === cardId && q.payload.block === blockId && q.payload.row === row).pop();
  if (pend) return { text: pend.payload.text, pending: pend.status };
  const saved = (mine[cardId] || []).filter(m => m.block === blockId && m.row === row).pop();
  return saved ? { text: saved.text } : null;
}
function renderTable(b) {
  const cardId = cards[idx - 1] ? cards[idx - 1].id : "";
  let h = (!name && !preview ? '<div class="rv-namebar"><label>' + esc(T.name) + '</label><input data-rv-name maxlength="' + LIMITS.name + '" autocomplete="name"><span>' + esc(T.nameHint) + "</span></div>" : "") + '<div class="rv-tablewrap"><table class="rv-table"><thead><tr>' + b.head.map(c => "<th>" + inline(c) + "</th>").join("") + '<th class="ans">' + esc(T.answerCol) + "</th></tr></thead><tbody>";
  b.rows.forEach((r, i) => {
    const a = answerFor(cardId, b.id, i);
    const cells = b.head.map((_, j) => '<td data-label="' + esc(b.head[j] || "") + '">' + inline(r[j] || "") + "</td>").join("");
    let ans;
    if (a && !(openRows[b.id + ":" + i])) ans = '<div class="given"><p>' + esc(a.text) + "</p>" + (a.pending ? '<span class="st">' + esc(a.pending === "failed" ? T.failed : T.pending) + "</span>" : '<span class="ok">✓ ' + esc(T.answerSaved) + "</span>") + '<button type="button" class="lnk" data-row-edit="' + esc(b.id) + ":" + i + '">' + esc(T.answerEdit) + "</button></div>";
    else ans = '<textarea rows="2" maxlength="' + LIMITS.text + '" placeholder="' + esc(T.answerPh) + '" data-row-text="' + esc(b.id) + ":" + i + '"' + (preview ? " disabled" : "") + ">" + esc(drafts[b.id + ":" + i] || (a ? a.text : "")) + '</textarea><button type="button" class="rv-rowsave" data-row-save="' + esc(b.id) + ":" + i + '"' + (preview ? " disabled" : "") + ">" + esc(T.answerSave) + "</button>";
    h += "<tr>" + cells + '<td class="ans" data-label="' + esc(T.answerCol) + '">' + ans + "</td></tr>";
  });
  return h + "</tbody></table></div>";
}
function renderMine(cardId) {
  const list = (mine[cardId] || []).filter(m => !(m.row >= 0)).concat(queue.filter(q => q.payload.card === cardId && !(q.payload.row >= 0)).map(q => ({ id: q.id, kind: q.payload.kind, quote: q.payload.quote, text: q.payload.text || q.payload.suggestion, pending: q.status })));
  if (!list.length) return "";
  return '<div class="rv-mine"><div class="lab">' + esc(T.yours) + "</div>" + list.map(it => '<div class="it"><b>' + esc(it.kind === "suggestion" ? T.suggest : T.commentSel) + "</b>" + (it.quote ? " · <q>" + esc(it.quote.slice(0, 90)) + (it.quote.length > 90 ? "…" : "") + "</q>" : "") + " — " + esc((it.text || "").slice(0, 140)) + (it.pending ? '<span class="st">' + esc(it.pending === "failed" ? T.failed : T.pending) + "</span>" : "") + "</div>").join("") + "</div>";
}
function renderPanel() {
  const p = panel;
  const c = cards.find(x => x.id === p.card);
  const failed = queue.filter(q => q.status === "failed").length;
  let h = '<button class="x" data-panel-close aria-label="' + esc(T.cancel) + '">×</button><h2>' + esc(p.mode === "suggest" ? T.suggest : p.mode === "comment" ? T.commentSel : T.pageComment) + '</h2><div class="where">' + esc(T.onPage) + " " + esc(c ? c.title : "") + "</div>";
  if (failed) h += '<div class="unsent">' + esc(T.failed) + ' <button class="btn" data-retry style="height:32px;padding:0 10px;margin-left:6px">' + esc(T.retry) + "</button></div>";
  if (p.quote) h += "<label>" + esc(T.original) + "</label><blockquote>" + esc(p.quote) + "</blockquote>";
  if (p.mode === "suggest") h += '<label for="pf-sug">' + esc(T.replacement) + '</label><textarea id="pf-sug" maxlength="' + LIMITS.suggestion + '">' + esc(p.suggestion) + '</textarea><label for="pf-txt">' + esc(T.why) + '</label><textarea id="pf-txt" style="min-height:70px" maxlength="' + LIMITS.text + '">' + esc(p.text) + "</textarea>";
  else h += '<label for="pf-txt">' + esc(T.prompt) + '</label><textarea id="pf-txt" maxlength="' + LIMITS.text + '">' + esc(p.text) + "</textarea>";
  if (!name) h += '<label for="pf-name">' + esc(T.name) + '</label><input id="pf-name" maxlength="' + LIMITS.name + '" autocomplete="name" value="' + esc(p.name || "") + '"><div class="hint">' + esc(T.nameHint) + "</div>";
  h += '<div class="acts"><button class="btn primary" data-send' + (preview ? " disabled" : "") + ">" + esc(T.send) + '</button><button class="btn" data-panel-close>' + esc(T.cancel) + "</button></div>";
  h += '<div class="status' + (p.status === "ok" ? " ok" : p.status === "bad" ? " bad" : "") + '">' + esc(p.statusText || "") + "</div>";
  return h;
}

/* ---------- behaviour ---------- */
function wire() {
  root.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); if (b.dataset.undone) { done = false; store.set(K("done"), false); } go(Number(b.dataset.go)); }));
  root.querySelectorAll("[data-menu]").forEach(b => b.addEventListener("click", () => { root.setAttribute("data-menu", root.getAttribute("data-menu") === "open" ? "closed" : "open"); }));
  root.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => { if (panel && (panel.text || panel.suggestion)) { toast(T.unsent); return; } panel = null; removeSelbar(); setLang(b.dataset.lang); render(); }));
  root.querySelectorAll(".rv-sec").forEach(b => b.addEventListener("click", () => { const first = b.nextElementSibling; if (first && first.dataset.go) go(Number(first.dataset.go)); }));
  const side = document.getElementById("side");
  side.addEventListener("click", e => { if (e.target.closest("[data-go]")) root.setAttribute("data-menu", "closed"); });
  const cardEl = root.querySelector(".rv-card");
  if (cardEl) cardEl.addEventListener("click", e => { if (root.getAttribute("data-menu") === "open" && !e.target.closest("[data-menu]")) root.setAttribute("data-menu", "closed"); });
  const fbo = root.querySelector("[data-fb-open]"); if (fbo) fbo.addEventListener("click", () => { fbPanel = !fbPanel; render(); });
  const pc = root.querySelector("[data-page-comment]"); if (pc) pc.addEventListener("click", () => openPanel("page", cards[idx - 1].id));
  const fin = root.querySelector("[data-finish]"); if (fin) fin.addEventListener("click", finish);
  root.querySelectorAll("[data-panel-close]").forEach(b => b.addEventListener("click", closePanel));
  const send = root.querySelector("[data-send]"); if (send) send.addEventListener("click", submit);
  const rt = root.querySelector("[data-retry]"); if (rt) rt.addEventListener("click", retryQueue);
  const txt = document.getElementById("pf-txt"); if (txt) txt.addEventListener("input", () => { panel.text = txt.value; });
  const sug = document.getElementById("pf-sug"); if (sug) sug.addEventListener("input", () => { panel.suggestion = sug.value; });
  const nmi = document.getElementById("pf-name"); if (nmi) nmi.addEventListener("input", () => { panel.name = nmi.value; });
  if (panel && !panel.focused) { panel.focused = true; const f = document.getElementById(panel.mode === "suggest" ? "pf-sug" : "pf-txt"); if (f && window.innerWidth > 860) f.focus(); }
  root.querySelectorAll("[data-row-text]").forEach(t => t.addEventListener("input", () => { drafts[t.dataset.rowText] = t.value; }));
  root.querySelectorAll("[data-row-edit]").forEach(b => b.addEventListener("click", () => { openRows[b.dataset.rowEdit] = true; render(); const t = root.querySelector('[data-row-text="' + b.dataset.rowEdit + '"]'); if (t) t.focus(); }));
  root.querySelectorAll("[data-row-save]").forEach(b => b.addEventListener("click", () => saveRow(b.dataset.rowSave)));
  const body = root.querySelector(".rv-body[data-card]");
  if (body && !preview) { body.addEventListener("mouseup", onSelect); body.addEventListener("touchend", () => setTimeout(onSelect, 60)); body.addEventListener("keyup", e => { if (e.shiftKey) onSelect(); }); }
  const sc = root.querySelector(".rv-scroll, .rv-text"); if (sc) sc.scrollTop = 0;
  window.scrollTo({ top: 0 });
}
function go(i) {
  if (i < 0 || i > cards.length) return;
  idx = i; store.set(K("pos"), idx);
  if (idx > 0) { seen[cards[idx - 1].id] = 1; store.set(K("seen"), seen); }
  if (panel && !(panel.text || panel.suggestion || panel.name)) panel = null; /* an empty form closes; a started one (text or a typed name) stays on its page */
  removeSelbar(); render();
}
document.addEventListener("keydown", e => {
  if (e.target.closest("textarea, input")) return;
  if (e.key === "ArrowRight" && idx < cards.length && !done) go(idx + 1);
  if (e.key === "ArrowLeft" && idx > 0 && !done) go(idx - 1);
  if (e.key === "Escape") { removeSelbar(); if (panel && !(panel.text || panel.suggestion)) closePanel(); root.setAttribute("data-menu", "closed"); }
});
function openPanel(mode, cardId, sel) {
  const keepName = panel ? panel.name || "" : "";
  panel = Object.assign({ mode, card: cardId, block: "", quote: "", start: -1, end: -1, context: "", text: "", suggestion: "", name: keepName, lang, status: "", statusText: "", focused: false }, sel || {});
  if (mode === "suggest" && !panel.suggestion) panel.suggestion = panel.quote;
  removeSelbar(); render();
  if (window.innerWidth <= 860) { const pn = document.getElementById("panel"); if (pn) pn.scrollTop = 0; }
}
function closePanel() { panel = null; render(); }

/* text selection inside one block: offer Comment / Suggest a correction just above it */
function onSelect() {
  removeSelbar();
  const s = window.getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) return;
  const range = s.getRangeAt(0);
  const text = s.toString().replace(/\s+/g, " ").trim();
  if (text.length < 2 || text.length > LIMITS.quote) return;
  const startEl = nodeEl(range.startContainer).closest("[data-block]"), endEl = nodeEl(range.endContainer).closest("[data-block]");
  if (!startEl || startEl !== endEl) return;
  const blockEl = startEl, cardEl = blockEl.closest("[data-card]");
  const pre = range.cloneRange(); pre.selectNodeContents(blockEl); pre.setEnd(range.startContainer, range.startOffset);
  const before = pre.toString();
  const full = blockEl.textContent || "";
  const start = before.length, end = start + s.toString().length;
  const sel = { card: cardEl.dataset.card, block: blockEl.dataset.block, quote: text, start, end, context: (full.slice(Math.max(0, start - 40), start) + "‹›" + full.slice(end, end + 40)).replace(/\s+/g, " ") };
  const rect = range.getBoundingClientRect();
  const bar = document.createElement("div"); bar.className = "rv-selbar"; bar.id = "selbar";
  bar.innerHTML = '<button data-m="comment">💬 ' + esc(T.commentSel) + '</button><button data-m="suggest">✎ ' + esc(T.suggest) + "</button>";
  document.body.appendChild(bar);
  const w = bar.offsetWidth;
  bar.style.position = "fixed";
  bar.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, rect.left + rect.width / 2 - w / 2)) + "px";
  bar.style.top = Math.max(8, rect.top - bar.offsetHeight - 10) + "px";
  bar.querySelectorAll("button").forEach(b => b.addEventListener("mousedown", e => e.preventDefault()));
  bar.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { openPanel(b.dataset.m, sel.card, sel); if (s.removeAllRanges) s.removeAllRanges(); }));
  blockEl.classList.add("hl"); setTimeout(() => blockEl.classList.remove("hl"), 1500);
}
function nodeEl(n) { return n.nodeType === 1 ? n : n.parentElement; }
function removeSelbar() { const b = document.getElementById("selbar"); if (b) b.remove(); }
document.addEventListener("mousedown", e => { if (!e.target.closest("#selbar")) removeSelbar(); });

/* one answer per table row: sent like a comment anchored to that row; a changed answer is sent again and the latest one shows */
const drafts = {}, openRows = {};
async function saveRow(key) {
  if (preview) return;
  const [blockId, rowStr] = key.split(":"); const row = Number(rowStr);
  const t = root.querySelector('[data-row-text="' + key + '"]');
  const text = (t ? t.value : drafts[key] || "").trim();
  if (!text) { if (t) t.focus(); return; }
  if (!name) {
    const ni = root.querySelector("[data-rv-name]");
    const v = ni ? ni.value.trim() : "";
    if (!v) { drafts[key] = text; if (ni) { ni.focus(); ni.classList.add("need"); } return; }
    name = v; store.set("alie.rv.name", name);
  }
  const payload = { submission: rnd(), kind: "comment", card: cards[idx - 1].id, block: blockId, row, quote: "", start: -1, end: -1, context: "", text, suggestion: "", name, lang };
  const item = { id: payload.submission, payload, status: "sending", at: Date.now() };
  queue.push(item); store.set(K("q"), queue);
  delete drafts[key]; delete openRows[key];
  render();
  const ok = await send(item);
  if (ok) toast(T.answerSaved); else toast(T.failed);
  render();
}

/* ---------- sending: a queue in this browser, one id per submission so a retry never doubles a comment ---------- */
async function submit() {
  if (preview) return;
  const nm = document.getElementById("pf-name");
  if (nm) { name = nm.value.trim(); if (!name) { nm.focus(); setStatus("bad", T.name); return; } store.set("alie.rv.name", name); }
  const p = panel;
  const payload = { submission: rnd(), kind: p.mode === "suggest" ? "suggestion" : "comment", card: p.card, block: p.block, quote: p.quote, start: p.start, end: p.end, context: p.context, text: p.text.trim(), suggestion: p.mode === "suggest" ? p.suggestion.trim() : "", name, lang: p.lang || lang };
  if (payload.kind === "suggestion" && !payload.suggestion) { setStatus("bad", T.replacement); return; }
  if (payload.kind === "comment" && !payload.text) { setStatus("bad", T.prompt); return; }
  const item = { id: payload.submission, payload, status: "sending", at: Date.now() };
  queue.push(item); store.set(K("q"), queue);
  setStatus("", T.sending);
  const ok = await send(item);
  if (ok) { panel = null; toast(T.saved); render(); }
  else { setStatus("bad", T.failed); render(); }
}
async function send(item) {
  try {
    const r = await fetch("/api/public/review/" + encodeURIComponent(token) + (item.payload.kind === "finish" ? "/finish" : "/feedback"), { method: "POST", headers: withCode({ "Content-Type": "application/json" }), body: JSON.stringify(item.payload) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok) {
      queue = queue.filter(q => q.id !== item.id); store.set(K("q"), queue);
      if (item.payload.kind !== "finish") { const c = item.payload.card; mine[c] = (mine[c] || []).concat([{ id: j.id, kind: item.payload.kind, quote: item.payload.quote, text: item.payload.text || item.payload.suggestion, block: item.payload.block, row: item.payload.row >= 0 ? item.payload.row : -1 }]); store.set(K("mine"), mine); }
      return true;
    }
    if (r.status === 400 || r.status === 404) { queue = queue.filter(q => q.id !== item.id); store.set(K("q"), queue); toast(j.error || T.failed); return false; }
    item.status = "failed"; store.set(K("q"), queue); return false;
  } catch (e) { item.status = "failed"; store.set(K("q"), queue); return false; }
}
async function retryQueue() {
  const pending = queue.filter(q => q.status === "failed" || Date.now() - q.at > 20000);
  let any = false;
  for (const it of pending) { it.status = "sending"; if (await send(it)) any = true; }
  if (any) { toast(T.saved); }
  if (pending.length) render();
}
async function finish() {
  if (preview) return;
  if (!name) { openPanel("page", cards[cards.length - 1].id); setStatus("", T.name); return; }
  const item = { id: rnd(), payload: { submission: "", kind: "finish", name, lang }, status: "sending", at: Date.now() };
  item.payload.submission = item.id;
  queue.push(item); store.set(K("q"), queue);
  const ok = await send(item);
  if (ok) { done = true; store.set(K("done"), true); panel = null; render(); } else { toast(T.failed); render(); }
}
function setStatus(kind, text) { if (!panel) return; panel.status = kind; panel.statusText = text; const st = root.querySelector(".rv-panel .status"); if (st) { st.className = "status" + (kind === "ok" ? " ok" : kind === "bad" ? " bad" : ""); st.textContent = text; } }
function toast(msg) { let t = document.getElementById("rvtoast"); if (!t) { t = document.createElement("div"); t.id = "rvtoast"; t.className = "rv-toast"; document.body.appendChild(t); } t.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 3500); }
window.addEventListener("beforeunload", e => { if (panel && (panel.text || panel.suggestion)) { e.preventDefault(); e.returnValue = ""; } });

boot();
