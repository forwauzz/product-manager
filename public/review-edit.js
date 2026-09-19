/* Author editing on the review page itself. Loaded only in the signed-in preview. Everything on the page can be
   changed in place: cover, page titles, sections, every block (through its own source text), page order, composition
   and visuals, in whichever language is showing. Edits go to the DRAFT; published revisions never change. */
import { parseBlocks, snapshotOf, LAYOUTS, splitForTranslation, joinTranslation, tableSrc, listSrc, flowSrc } from "/reviews.js";

export async function attach(api) {
  const [pilotId, reviewId] = api.preview.split("/");
  let draft = null, pilot = null, revisionCount = 0;
  let editing = api.params.get("edit") === "1" || sessionStorage.getItem("alie.rv.editing") === "1";
  let saveTimer = 0, saveState = "", openBlock = null;
  const esc = api.esc;
  const today = () => new Date().toISOString().slice(0, 10);
  const F = k => (api.lang === "fr" ? k + "Fr" : k);

  try {
    const r = await fetch("/api/reviews/draft?pilot=" + encodeURIComponent(pilotId) + "&review=" + encodeURIComponent(reviewId));
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "draft");
    draft = j.review; pilot = j.pilot; revisionCount = j.revisionCount || 0;
  } catch (e) { return; }

  function rebuild() { api.setSnap(snapshotOf(Object.assign({}, draft, { date: today() }), { name: pilot.name }, revisionCount + 1)); }
  function card() { const c = api.cards[api.idx - 1]; return c ? draft.cards.find(x => x.id === c.id) : null; }
  function commit() { save(); rebuild(); api.render(); }
  function save() {
    saveState = "saving"; paintState(); clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        const r = await fetch("/api/reviews/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pilot: pilotId, review: reviewId, draft, who: "Uzziel (edited on the page)" }) });
        saveState = r.ok ? "saved" : "failed";
      } catch (e) { saveState = "failed"; }
      paintState();
    }, 450);
  }
  function paintState() { const s = document.getElementById("rv-savestate"); if (!s) return; s.textContent = saveState === "saving" ? "Saving…" : saveState === "failed" ? "Not saved. Click to retry" : saveState === "saved" ? "Saved to the draft" : ""; s.className = "st " + saveState; }
  window.addEventListener("beforeunload", e => { if (saveState === "saving") { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- the bar ---------- */
  function bar() {
    document.querySelectorAll(".rv-preview, .rv-editbar").forEach(x => x.remove());
    const b = document.createElement("div"); b.className = "rv-editbar";
    const c = card();
    const langName = api.lang === "fr" ? "French" : "English";
    let h = '<div class="seg"><button data-mode="preview" aria-pressed="' + !editing + '">Preview</button><button data-mode="edit" aria-pressed="' + editing + '">Edit</button></div>';
    if (editing) {
      h += '<span class="which">Editing the ' + langName + " text</span>";
      if (c) {
        h += '<label>Section <input id="ed-section" value="' + esc(c[F("section")] || c.section || "") + '"></label>';
        h += '<label>Composition <select id="ed-layout">' + [["article", "Reading column"], ["visual", "Image left"], ["visual-right", "Image right"]].map(o => '<option value="' + o[0] + '"' + ((c.layout || "article") === o[0] ? " selected" : "") + ">" + o[1] + "</option>").join("") + "</select></label>";
        const isArticle = (c.layout || "article") === "article";
        h += "<label>" + (isArticle ? "Figure" : "Image") + ' <select id="ed-visual"><option value="">' + (isArticle ? "None" : "Auto") + "</option>" + [1, 2, 3, 4, 5, 6].map(n => '<option value="' + n + '"' + (String(isArticle ? c.figure : c.visual) === String(n) ? " selected" : "") + ">Visual " + n + "</option>").join("") + "</select></label>";
        h += '<span class="grp"><button data-page="up" title="Move this page earlier">↑</button><button data-page="down" title="Move this page later">↓</button><button data-page="add" title="Add a page after this one">+ Page</button><button data-page="del" class="danger" title="Delete this page">Delete</button></span>';
      }
      const toCode = api.lang === "fr" ? "EN" : "FR";
      h += '<span class="grp"><button data-tr="page" title="Fill the other language of ' + (c ? "this page" : "the cover") + ' by machine translation">Translate ' + (c ? "page" : "cover") + " → " + toCode + '</button><button data-tr="all" title="Fill the other language of every page and the cover">All → ' + toCode + "</button></span>";
      h += '<button id="rv-savestate" class="st"></button>';
    } else h += '<span class="which">This is exactly what the reader sees. Comments are off in preview.</span>';
    b.innerHTML = h;
    document.body.appendChild(b);
    api.root.classList.add("has-editbar");
    api.root.classList.toggle("editing", editing);
    paintState();
    b.querySelectorAll("[data-mode]").forEach(x => x.addEventListener("click", () => { editing = x.dataset.mode === "edit"; sessionStorage.setItem("alie.rv.editing", editing ? "1" : "0"); openBlock = null; api.render(); }));
    const st = document.getElementById("rv-savestate"); if (st) st.addEventListener("click", () => { if (saveState === "failed") save(); });
    const sec = document.getElementById("ed-section"); if (sec) sec.addEventListener("change", () => { c[F("section")] = sec.value.trim(); commit(); });
    const lay = document.getElementById("ed-layout"); if (lay) lay.addEventListener("change", () => { c.layout = LAYOUTS.indexOf(lay.value) !== -1 ? lay.value : "article"; if (c.layout === "article") { c.visual = ""; } else { c.figure = ""; if (!c.visual) c.visual = String(((api.idx - 1) % 6) + 1); } commit(); });
    const vis = document.getElementById("ed-visual"); if (vis) vis.addEventListener("change", () => { if ((c.layout || "article") === "article") c.figure = vis.value; else c.visual = vis.value; commit(); });
    b.querySelectorAll("[data-page]").forEach(x => x.addEventListener("click", () => pageOp(x.dataset.page)));
    b.querySelectorAll("[data-tr]").forEach(x => x.addEventListener("click", () => translate(x.dataset.tr)));
  }
  function pageOp(op) {
    const c = card(); if (!c) return;
    const i = draft.cards.indexOf(c);
    if (op === "up" && i > 0) { draft.cards.splice(i - 1, 0, draft.cards.splice(i, 1)[0]); save(); rebuild(); api.go(api.idx - 1); }
    else if (op === "down" && i < draft.cards.length - 1) { draft.cards.splice(i + 1, 0, draft.cards.splice(i, 1)[0]); save(); rebuild(); api.go(api.idx + 1); }
    else if (op === "add") {
      const n = { id: "c" + Date.now().toString(36), section: c.section, sectionFr: c.sectionFr || "", title: "New page", titleFr: "Nouvelle page", body: "Write here.", bodyFr: "Écrire ici.", layout: "article", visual: "", figure: "", notes: "" };
      draft.cards.splice(i + 1, 0, n); save(); rebuild(); api.go(api.idx + 1);
    }
    else if (op === "del") {
      if (!window.confirm("Delete the page “" + (c[F("title")] || c.title) + "” from the draft? Published revisions keep it.")) return;
      draft.cards.splice(i, 1); save(); rebuild(); api.go(Math.max(1, Math.min(api.idx, draft.cards.length)));
    }
  }

  /* ---------- in-place editing ---------- */
  function editable(el, get, set, multiline) {
    if (!el) return;
    el.contentEditable = "true"; el.classList.add("rv-ed"); el.spellcheck = true;
    el.addEventListener("keydown", e => { if (e.key === "Enter" && !multiline) { e.preventDefault(); el.blur(); } if (e.key === "Escape") { el.innerText = get(); el.blur(); } e.stopPropagation(); });
    el.addEventListener("blur", () => { const v = el.innerText.replace(/\s+\n/g, "\n").trim(); if (v !== (get() || "")) { set(v); commit(); } });
  }
  function bodyKey(c) { return F("body"); }
  function blocksOf(c) { const key = bodyKey(c); const src = (c[key] || "").trim() ? c[key] : c.body; return parseBlocks(src); }
  function writeBlocks(c, blocks) { c[bodyKey(c)] = blocks.map(b => b.src).join("\n\n"); }

  function after() {
    bar();
    if (!editing) return;
    const N = api.cards.length;
    if (api.idx === 0) {
      editable(api.root.querySelector(".rv-hero h1"), () => draft[F("title")] || draft.title, v => { draft[F("title")] = v; });
      editable(api.root.querySelector(".rv-hero .sub"), () => draft[F("subtitle")] || draft.subtitle, v => { draft[F("subtitle")] = v; });
      let msg = api.root.querySelector(".rv-hero .msg");
      if (!msg) { msg = document.createElement("p"); msg.className = "msg"; api.root.querySelector(".rv-hero").appendChild(msg); }
      editable(msg, () => draft[F("intro")] || draft.intro, v => { draft[F("intro")] = v; }, true);
      return;
    }
    const c = card(); if (!c) return;
    editable(api.root.querySelector(".rv-col h1, .rv-text h1"), () => c[F("title")] || c.title, v => { c[F("title")] = v; });
    if (api.idx === N) editable(api.root.querySelector(".rv-body > .rv-quote, .rv-body > .closing"), () => draft[F("closing")] || draft.closing, v => { draft[F("closing")] = v; }, true);
    const blocks = blocksOf(c);
    const body = api.root.querySelector(".rv-body[data-card]");
    api.root.querySelectorAll(".rv-block[data-block]").forEach(el => {
      const i = blocks.findIndex(b => b.id === el.dataset.block);
      if (i === -1) return;
      el.classList.add("rv-edblock");
      const tools = document.createElement("div"); tools.className = "rv-edtools";
      tools.innerHTML = '<button data-t="edit" title="Edit this block">✎ Edit</button><button data-t="up" title="Move up">↑</button><button data-t="down" title="Move down">↓</button><button data-t="add" title="Add a block below">+ Block</button><button data-t="del" class="danger" title="Delete this block">✕</button>';
      el.appendChild(tools);
      tools.addEventListener("click", e => {
        e.stopPropagation(); const t = e.target.dataset.t; if (!t) return;
        if (t === "edit") return openEditor(el, c, blocks, i);
        if (t === "up" && i > 0) blocks.splice(i - 1, 0, blocks.splice(i, 1)[0]);
        else if (t === "down" && i < blocks.length - 1) blocks.splice(i + 1, 0, blocks.splice(i, 1)[0]);
        else if (t === "add") { addMenu(el, src => { blocks.splice(i + 1, 0, { src }); writeBlocks(c, blocks); save(); rebuild(); api.render(); const nb = blocksOf(c)[i + 1]; const ne = nb && api.root.querySelector('[data-block="' + nb.id + '"]'); if (ne) openEditor(ne, c, blocksOf(c), i + 1); }); return; }
        else if (t === "del") { if (!window.confirm("Delete this block?")) return; blocks.splice(i, 1); }
        else return;
        writeBlocks(c, blocks); commit();
      });
      el.addEventListener("click", e => { if (e.target.closest(".rv-edtools, .rv-srcbox")) return; openEditor(el, c, blocks, i); });
    });
    if (body && !blocks.length) { const wrap = document.createElement("div"); wrap.className = "rv-addwrap"; const add = document.createElement("button"); add.className = "rv-addfirst"; add.textContent = "+ Add the first block"; add.addEventListener("click", e => { e.stopPropagation(); addMenu(wrap, src => { c[bodyKey(c)] = src; commit(); }); }); wrap.appendChild(add); body.appendChild(wrap); }
  }
  function openEditor(el, c, blocks, i, asText) {
    if (el.querySelector(".rv-srcbox")) return;
    const b = blocks[i];
    if (!asText && FORM_KINDS.indexOf(b.kind) !== -1) return openForm(el, c, blocks, i, b);
    const box = document.createElement("div"); box.className = "rv-srcbox";
    const ta = document.createElement("textarea"); ta.value = b.src; ta.rows = Math.min(24, Math.max(3, b.src.split("\n").length + 1));
    const hint = document.createElement("div"); hint.className = "hint";
    hint.textContent = "Tables, lists and diagrams open as simple forms; this text view is for the rest. Plain text is a paragraph. “## ” heading · “> ” callout (“> To confirm…” turns pink) · “1. ” numbered steps · “- ” bullets · “| left | right |” columns · “?| Head | Head |” then “?| cell | cell |” a table the reader answers row by row · “@ Name | Title | Role” team · “~ [Who] Stage :: note”, “~? Question :: yes → A / no → B”, “~| A || B” side by side, “~> A || B” paths, “~= …” band · **bold**, *italic*. Ctrl+Enter saves.";
    const acts = document.createElement("div"); acts.className = "acts";
    const ok = document.createElement("button"); ok.className = "primary"; ok.textContent = "Save";
    const no = document.createElement("button"); no.textContent = "Cancel";
    acts.append(ok, no); box.append(ta, acts, hint);
    Array.from(el.children).forEach(ch => { if (!ch.classList.contains("rv-edtools")) ch.style.display = "none"; });
    el.appendChild(box); ta.focus();
    const done = () => { const v = ta.value.replace(/\r\n?/g, "\n").trim(); if (!v) blocks.splice(i, 1); else blocks[i] = { src: v }; writeBlocks(c, blocks); commit(); };
    ok.addEventListener("click", e => { e.stopPropagation(); done(); });
    no.addEventListener("click", e => { e.stopPropagation(); api.render(); });
    ta.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); done(); } if (e.key === "Escape") api.render(); });
  }


  /* ---------- translation: one click fills the other language, the structure is kept ---------- */
  const K = (k, l) => (l === "fr" ? k + "Fr" : k);
  let trBusy = false;
  async function translateTexts(list, from, to, onStep) {
    const uniq = Array.from(new Set(list)), map = new Map();
    let failed = 0;
    for (let i = 0; i < uniq.length; i += 30) {
      const chunk = uniq.slice(i, i + 30);
      const r = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: chunk, from, to }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Translation failed.");
      chunk.forEach((t, k) => map.set(t, (j.texts && j.texts[k]) || t));
      failed += j.failed || 0;
      if (onStep) onStep(Math.min(uniq.length, i + chunk.length), uniq.length);
    }
    return { map, failed };
  }
  async function translate(scope) {
    if (trBusy) return;
    const from = api.lang, to = from === "fr" ? "en" : "fr", toName = to === "fr" ? "French" : "English";
    const c = card();
    const jobs = [];
    const add = (obj, k) => { const src = obj[K(k, from)]; if (String(src || "").trim()) jobs.push({ obj, k, src: String(src) }); };
    /* the cover title is the firm's name: copied, never translated */
    if (scope === "all" || !c) { if (!String(draft[K("title", to)] || "").trim()) draft[K("title", to)] = draft[K("title", from)] || draft.title || ""; ["subtitle", "intro", "closing"].forEach(k => add(draft, k)); }
    (scope === "all" ? draft.cards : c ? [c] : []).forEach(x => ["title", "section", "body"].forEach(k => add(x, k)));
    if (!jobs.length) { window.alert("There is no " + (from === "fr" ? "French" : "English") + " text here to translate yet."); return; }
    const overwrite = jobs.filter(j => String(j.obj[K(j.k, to)] || "").trim() && j.obj[K(j.k, to)] !== j.src).length;
    const what = scope === "all" ? "the whole review" : c ? "this page" : "the cover";
    if (overwrite && !window.confirm("Replace the " + toName + " text of " + what + " with a new translation? The " + (from === "fr" ? "French" : "English") + " text stays as it is.")) return;
    trBusy = true;
    const plans = jobs.map(j => ({ j, pieces: splitForTranslation(j.src) }));
    const texts = []; plans.forEach(p => p.pieces.forEach(x => { if (x.tr) texts.push(x.t); }));
    const st = document.getElementById("rv-savestate");
    try {
      const { map, failed } = await translateTexts(texts, from, to, (n, of) => { if (st) { st.textContent = "Translating " + n + " of " + of + "…"; st.className = "st saving"; } });
      plans.forEach(p => { p.j.obj[K(p.j.k, to)] = joinTranslation(p.pieces, map, to); });
      trBusy = false;
      save(); rebuild();
      if (api.switchLang) api.switchLang(to); else api.render();
      window.alert("Translated into " + toName + " by machine" + (failed ? ". " + failed + " piece" + (failed === 1 ? " was" : "s were") + " left as they were" : "") + ". Read it once before publishing: names, dates and legal terms are worth a look.");
    } catch (e) {
      trBusy = false; paintState();
      window.alert(/live app only/i.test(e.message) ? "Translation works on the live app, not on this local copy." : "Could not translate: " + e.message);
    }
  }

  /* ---------- forms for tables, lists and diagrams: no symbols to type ---------- */
  const FORM_KINDS = ["table", "columns", "steps", "list", "flow"];
  function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function inp(value, ph, on, wide) { const i = document.createElement(wide ? "textarea" : "input"); if (wide) i.rows = 2; i.value = value || ""; i.placeholder = ph || ""; i.addEventListener("input", () => on(i.value)); i.addEventListener("keydown", e => e.stopPropagation()); return i; }
  function small(label, fn, cls) { const b = h("button", "mini" + (cls ? " " + cls : ""), label); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); fn(); }); return b; }
  function openForm(el, c, blocks, i, b) {
    const fr = api.lang === "fr";
    const box = h("div", "rv-srcbox rv-formbox");
    const area = h("div", "rv-formarea");
    let toSrc;
    if (b.kind === "table" || b.kind === "columns") {
      const st = { head: b.head.slice(), rows: b.rows.map(r => b.head.map((_, k) => r[k] || "")) };
      const paint = () => {
        area.innerHTML = "";
        const t = h("table", "rv-ftable");
        const hr = h("tr");
        st.head.forEach((x, k) => { const th = h("th"); th.appendChild(inp(x, fr ? "Titre de colonne" : "Column title", v => { st.head[k] = v; })); hr.appendChild(th); });
        hr.appendChild(h("th", "act")); t.appendChild(hr);
        st.rows.forEach((r, ri) => {
          const tr = h("tr");
          r.forEach((x, k) => { const td = h("td"); td.appendChild(inp(x, "", v => { st.rows[ri][k] = v; }, true)); tr.appendChild(td); });
          const td = h("td", "act");
          td.appendChild(small("↑", () => { if (ri > 0) { st.rows.splice(ri - 1, 0, st.rows.splice(ri, 1)[0]); paint(); } }));
          td.appendChild(small("✕", () => { st.rows.splice(ri, 1); paint(); }, "danger"));
          tr.appendChild(td); t.appendChild(tr);
        });
        area.appendChild(t);
        const row = h("div", "rv-formrow");
        row.appendChild(small(fr ? "+ Ligne" : "+ Row", () => { st.rows.push(st.head.map(() => "")); paint(); }));
        row.appendChild(small(fr ? "+ Colonne" : "+ Column", () => { st.head.push(""); st.rows.forEach(r => r.push("")); paint(); }));
        if (st.head.length > 1) row.appendChild(small(fr ? "− Dernière colonne" : "− Last column", () => { st.head.pop(); st.rows.forEach(r => r.pop()); paint(); }));
        area.appendChild(row);
        if (b.kind === "table") area.appendChild(h("p", "rv-formnote", fr ? "La personne répond à chaque ligne dans une colonne « Votre réponse » ajoutée automatiquement." : "The reader answers each row in a “Your answer” column that is added automatically."));
      };
      paint();
      toSrc = () => tableSrc(st.head, st.rows, b.kind === "table");
    } else if (b.kind === "steps" || b.kind === "list") {
      const st = b.items.map(it => { const m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(it); return m ? { q: m[1], d: m[2] } : { q: "", d: it }; });
      const numbered = b.kind === "steps";
      const paint = () => {
        area.innerHTML = "";
        st.forEach((it, k) => {
          const r = h("div", "rv-fitem");
          r.appendChild(h("span", "n", numbered ? String(k + 1) : "•"));
          const f = h("div", "f");
          if (numbered) f.appendChild(inp(it.q, fr ? "Question ou point clé (en gras)" : "Question or key point (bold)", v => { it.q = v; }));
          f.appendChild(inp(it.d, numbered ? (fr ? "Précision (facultatif)" : "Detail (optional)") : (fr ? "Élément" : "Item"), v => { it.d = v; }, true));
          r.appendChild(f);
          const a = h("div", "act");
          a.appendChild(small("↑", () => { if (k > 0) { st.splice(k - 1, 0, st.splice(k, 1)[0]); paint(); } }));
          a.appendChild(small("✕", () => { st.splice(k, 1); paint(); }, "danger"));
          r.appendChild(a); area.appendChild(r);
        });
        const row = h("div", "rv-formrow");
        row.appendChild(small(numbered ? (fr ? "+ Question" : "+ Question") : (fr ? "+ Élément" : "+ Item"), () => { st.push({ q: "", d: "" }); paint(); }));
        area.appendChild(row);
      };
      paint();
      toSrc = () => listSrc(st.map(it => it.q.trim() ? "**" + it.q.trim().replace(/\*\*/g, "") + "**" + (it.d.trim() ? " " + it.d.trim() : "") : it.d), numbered);
    } else {
      const st = b.nodes.map(n => JSON.parse(JSON.stringify(n)));
      const TYPES = [["stage", fr ? "Étape" : "Step"], ["decision", fr ? "Question (le parcours se sépare)" : "Question (the path splits)"], ["parallel", fr ? "En même temps" : "At the same time"], ["fanout", fr ? "Chemins possibles" : "Possible paths"], ["band", fr ? "Tout au long" : "Throughout"]];
      const boxFields = (it, wrap) => {
        wrap.appendChild(inp(it.actor, fr ? "Qui" : "Who", v => { it.actor = v; }));
        wrap.appendChild(inp(it.label, fr ? "Ce qui se fait" : "What happens", v => { it.label = v; }));
        wrap.appendChild(inp(it.note, fr ? "Précision (facultatif)" : "Detail (optional)", v => { it.note = v; }, true));
      };
      const paint = () => {
        area.innerHTML = "";
        st.forEach((n, k) => {
          const r = h("div", "rv-fnode");
          const top = h("div", "top");
          const sel = document.createElement("select");
          TYPES.forEach(t => { const o = document.createElement("option"); o.value = t[0]; o.textContent = t[1]; if (t[0] === n.kind) o.selected = true; sel.appendChild(o); });
          sel.addEventListener("change", () => {
            const was = n; const kind = sel.value;
            const first = was.items ? was.items[0] || {} : was;
            const base = { actor: first.actor || "", label: first.label || was.label || "", note: first.note || "" };
            if (kind === "decision") st[k] = { kind, label: base.label, options: was.options || [{ answer: fr ? "oui" : "yes", to: "" }, { answer: fr ? "non" : "no", to: "" }] };
            else if (kind === "parallel" || kind === "fanout") st[k] = { kind, items: was.items || [base, { actor: "", label: "", note: "" }] };
            else st[k] = Object.assign({ kind }, base);
            paint();
          });
          top.appendChild(h("span", "n", String(k + 1))); top.appendChild(sel);
          const a = h("span", "act");
          a.appendChild(small("↑", () => { if (k > 0) { st.splice(k - 1, 0, st.splice(k, 1)[0]); paint(); } }));
          a.appendChild(small("✕", () => { st.splice(k, 1); paint(); }, "danger"));
          top.appendChild(a); r.appendChild(top);
          const body = h("div", "body");
          if (n.kind === "decision") {
            body.appendChild(inp(n.label, fr ? "La question" : "The question", v => { n.label = v; }));
            (n.options = n.options || []).forEach((o, oi) => {
              const orow = h("div", "opt");
              orow.appendChild(inp(o.answer, fr ? "Réponse" : "Answer", v => { o.answer = v; }));
              orow.appendChild(h("span", "arrow", "→"));
              orow.appendChild(inp(o.to, fr ? "Ce qui se passe" : "What happens", v => { o.to = v; }));
              orow.appendChild(small("✕", () => { n.options.splice(oi, 1); paint(); }, "danger"));
              body.appendChild(orow);
            });
            body.appendChild(small(fr ? "+ Réponse" : "+ Answer", () => { n.options.push({ answer: "", to: "" }); paint(); }));
          } else if (n.kind === "parallel" || n.kind === "fanout") {
            (n.items = n.items || []).forEach((it, ii) => { const w = h("div", "boxf"); boxFields(it, w); w.appendChild(small("✕", () => { n.items.splice(ii, 1); paint(); }, "danger")); body.appendChild(w); });
            body.appendChild(small(fr ? "+ Case" : "+ Box", () => { n.items.push({ actor: "", label: "", note: "" }); paint(); }));
          } else if (n.kind === "band") {
            body.appendChild(inp(n.label, fr ? "Ce qui se fait tout au long" : "What happens throughout", v => { n.label = v; }));
          } else { const w = h("div", "boxf"); boxFields(n, w); body.appendChild(w); }
          r.appendChild(body); area.appendChild(r);
        });
        const row = h("div", "rv-formrow");
        row.appendChild(small(fr ? "+ Étape" : "+ Step", () => { st.push({ kind: "stage", actor: "", label: "", note: "" }); paint(); }));
        row.appendChild(small(fr ? "+ Question" : "+ Question", () => { st.push({ kind: "decision", label: "", options: [{ answer: fr ? "oui" : "yes", to: "" }, { answer: fr ? "non" : "no", to: "" }] }); paint(); }));
        area.appendChild(row);
      };
      paint();
      toSrc = () => flowSrc(st);
    }
    const acts = h("div", "acts");
    const ok = h("button", "primary", fr ? "Enregistrer" : "Save"); const no = h("button", null, fr ? "Annuler" : "Cancel");
    const raw = h("button", "link", fr ? "Modifier en texte" : "Edit as text");
    acts.append(ok, no, raw);
    box.append(area, acts);
    Array.from(el.children).forEach(ch => { if (!ch.classList.contains("rv-edtools")) ch.style.display = "none"; });
    el.appendChild(box);
    box.addEventListener("click", e => e.stopPropagation());
    const first = box.querySelector("input, textarea"); if (first) first.focus();
    ok.addEventListener("click", () => { const v = toSrc().trim(); if (!v) blocks.splice(i, 1); else blocks[i] = { src: v }; writeBlocks(c, blocks); commit(); });
    no.addEventListener("click", () => api.render());
    raw.addEventListener("click", () => { box.remove(); openEditor(el, c, blocks, i, true); });
    box.addEventListener("keydown", e => { if (e.key === "Escape") api.render(); });
  }

  /* ---------- "+ Block": pick what to add ---------- */
  function starters() {
    const fr = api.lang === "fr";
    return [
      [fr ? "Paragraphe" : "Paragraph", fr ? "Nouveau paragraphe." : "New paragraph."],
      [fr ? "Titre" : "Heading", fr ? "## Nouveau titre" : "## New heading"],
      [fr ? "À confirmer (encadré rose)" : "To confirm (pink box)", fr ? "> À confirmer : " + "…" : "> To confirm: …"],
      [fr ? "Questions numérotées" : "Numbered questions", fr ? "1. **Question ?** Précision." : "1. **Question?** Detail."],
      [fr ? "Liste à puces" : "Bullet list", fr ? "- Élément" : "- Item"],
      [fr ? "Tableau à remplir par la personne" : "Table the reader answers", fr ? "?| Question | Ce que j’ai supposé |\n?| … | … |" : "?| Question | What I assumed |\n?| … | … |"],
      [fr ? "Schéma (parcours)" : "Diagram (path)", fr ? "~ [Qui] Première étape :: précision\n~ [Qui] Étape suivante :: précision" : "~ [Who] First step :: detail\n~ [Who] Next step :: detail"]
    ];
  }
  function addMenu(anchor, onPick) {
    document.querySelectorAll(".rv-addmenu").forEach(x => x.remove());
    const m = h("div", "rv-addmenu");
    m.addEventListener("click", e => e.stopPropagation());
    starters().forEach(s => { const b = h("button", null, s[0]); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); m.remove(); onPick(s[1]); }); m.appendChild(b); });
    anchor.appendChild(m);
    setTimeout(() => document.addEventListener("click", function close() { m.remove(); document.removeEventListener("click", close); }), 0);
  }

  api.hooks.afterRender = after;
  rebuild();
  api.render();
}
