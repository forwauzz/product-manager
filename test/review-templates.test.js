import { test } from "node:test";
import assert from "node:assert/strict";
import { REVIEW_TEMPLATES, reviewFromTemplate, placeholdersLeft, parseBlocks, splitForTranslation, joinTranslation, tableSrc, listSrc, flowSrc, normalizeReview } from "../public/reviews.js";

test("every template builds a review whose pages parse the same way in French and English", () => {
  for (const t of REVIEW_TEMPLATES) {
    const r = normalizeReview(reviewFromTemplate(t.key, { title: "Firm", reader: "Amélie" }));
    assert.ok(r.cards.length >= 3, t.key);
    assert.equal(r.reader, "Amélie");
    for (const c of r.cards) {
      assert.deepEqual(parseBlocks(c.body).map(b => b.kind), parseBlocks(c.bodyFr).map(b => b.kind), t.key + " " + c.title);
      assert.ok(c.title && c.titleFr);
    }
    assert.ok(placeholdersLeft(r) > 0, "a fresh template still has parts to fill");
  }
  assert.equal(new Set(reviewFromTemplate("task").cards.map(c => c.id)).size, 9);
});

test("translation pieces put every page back exactly, and only words are sent", () => {
  for (const t of REVIEW_TEMPLATES) for (const c of t.cards()) for (const src of [c.body, c.bodyFr]) {
    assert.equal(joinTranslation(splitForTranslation(src), new Map()), src);
  }
  const src = "?| Étape | Ce que vous faites |\n?| 1. Tri | Des piles |\n\n~ [Technicienne] Pré-classement :: les piles\n~? Utile ? :: oui → gardé / non → mis de côté\n\n1. **Question ?** Détail.";
  const sent = splitForTranslation(src).filter(p => p.tr).map(p => p.t);
  assert.ok(!sent.some(t => /\||::|→|\*\*|~|\[/.test(t)), "no markup is sent for translation");
  const back = joinTranslation(splitForTranslation(src), x => x.toUpperCase(), "en");
  assert.deepEqual(parseBlocks(back).map(b => b.kind), parseBlocks(src).map(b => b.kind));
  assert.match(back, /~\? UTILE \? :: OUI → GARDÉ \/ NON → MIS DE CÔTÉ/);
});

test("fill-in markers keep their marker and switch to the target language", () => {
  const out = joinTranslation(splitForTranslation("~ [À compléter : qui] Étape :: [À compléter : détail]\n[À compléter : prénom], merci."), x => "<" + x + ">", "en");
  assert.match(out, /\[To fill: <qui>\]/);
  assert.match(out, /\[To fill: <prénom>\]/);
});

test("forms write markup the page reads back the same", () => {
  const t = parseBlocks(tableSrc(["Q", "What | I assumed"], [["one", ""], ["", ""], ["two", "b"]], true))[0];
  assert.equal(t.kind, "table"); assert.deepEqual(t.head, ["Q", "What / I assumed"]); assert.equal(t.rows.length, 2); assert.equal(t.rows[0][1], "—");
  const s = parseBlocks(listSrc(["**Why?** because", "", "plain"], true))[0];
  assert.equal(s.kind, "steps"); assert.deepEqual(s.items, ["**Why?** because", "plain"]);
  const f = parseBlocks(flowSrc([
    { kind: "stage", actor: "Tech [lead]", label: "Sort :: piles", note: "" },
    { kind: "decision", label: "Useful?", options: [{ answer: "yes", to: "keep / file" }, { answer: "no", to: "shred" }] },
    { kind: "parallel", items: [{ actor: "A", label: "Scan", note: "" }, { actor: "", label: "", note: "" }, { actor: "B", label: "Chrono", note: "x" }] },
    { kind: "band", label: "Throughout: lawyer" },
    { kind: "stage", label: "" }
  ]))[0];
  assert.equal(f.kind, "flow"); assert.equal(f.nodes.length, 4);
  assert.equal(f.nodes[0].actor, "Tech (lead)"); assert.equal(f.nodes[0].label, "Sort: piles");
  assert.equal(f.nodes[1].options.length, 2); assert.equal(f.nodes[1].options[0].to, "keep ⁄ file");
  assert.equal(f.nodes[2].items.length, 2);
});
