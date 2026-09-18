import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize } from "../shared/core.js";

function pilotWith(pains) {
  return { pilots: [{ id: "p1", name: "Firm", people: [{ id: "u1", name: "Sarah-Jeanne", role: "Lawyer" }],
    problems: [{ id: "pr1", title: "Late payers" }], requests: [{ id: "rq1", title: "Reminders" }], pains }] };
}

test("pains keep their words, order, source and links to the pilot's work", () => {
  const s = normalize(pilotWith([{ id: "a", person: "u1", name: "Sarah-Jeanne", role: "Owner", text: "Payment follow-up", words: "Follow-up payement", source: "Review answer", order: 1,
    links: { problems: ["pr1", "gone"], requests: ["rq1"], features: ["f1"] } }]));
  const x = s.pilots[0].pains[0];
  assert.equal(x.text, "Payment follow-up");
  assert.equal(x.words, "Follow-up payement");
  assert.equal(x.order, 1);
  assert.deepEqual(x.links.problems, ["pr1"]);
  assert.deepEqual(x.links.requests, ["rq1"]);
  assert.deepEqual(x.links.features, ["f1"]);
  assert.equal(x.person, "u1");
});

test("a pain without text is dropped, and an unknown person is cleared, not invented", () => {
  const s = normalize(pilotWith([{ id: "b", text: "  " }, { id: "c", person: "nobody", name: "Caroline", text: "Scheduling" }]));
  assert.equal(s.pilots[0].pains.length, 1);
  assert.equal(s.pilots[0].pains[0].person, "");
  assert.equal(s.pilots[0].pains[0].name, "Caroline");
});

test("older data without pains still loads", () => {
  const s = normalize({ pilots: [{ id: "p1", name: "Firm" }] });
  assert.deepEqual(s.pilots[0].pains, []);
});
