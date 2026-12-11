import assert from "node:assert/strict";
import { test } from "node:test";
import { processSteps, SOURCES, whereNow, ALSO_KNOW } from "./process.ts";

const ctx = { referredTo: ["Committee X"], statusLoaded: false, asOf: "Dec 11, 2026", congress: 119, congressEnds: "Jan 3, 2027" };

test("a newly introduced House bill is in committee", () => {
  const steps = processSteps("house");
  assert.deepEqual(steps.map((s) => s.id), ["introduction", "committee", "house-floor", "senate-floor", "differences", "president"]);
  const now = whereNow(steps, { introduced: { done: true } }, ctx);
  assert.equal(now.currentStepId, "committee");
  assert.deepEqual(now.doneStepIds, ["introduction"]);
  assert.match(now.detail, /Committee X/);
  assert.match(now.detail, /Jan 3, 2027/);
});

test("a Senate-origin bill goes Senate first; a passed House bill is at the Senate", () => {
  assert.equal(processSteps("senate")[2].id, "senate-floor");
  const now = whereNow(processSteps("house"), { introduced: { done: true }, committee: { done: true }, origin: { done: true } }, ctx);
  assert.equal(now.currentStepId, "senate-floor");
});

test("every cited source exists", () => {
  for (const s of [...processSteps("house"), ...ALSO_KNOW]) for (const id of s.sources) assert.ok(SOURCES[id], id);
});
