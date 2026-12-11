import assert from "node:assert/strict";
import { test } from "node:test";
import { aiEvidenceFor, camps, peopleRecords, sideOfRow } from "./ai-record.ts";
import type { AiBill, AiBillMember, AiBillsFile } from "./types.ts";

const row = (name: string, state: string, role: AiBillMember["role"], party?: "D" | "R"): AiBillMember => ({
  member: { name, chamber: "house", state, district: 1, party }, role, basis: "stated", date: "2025-01-01",
  quote: null, summary: "s", url: `https://example.org/${name}`, sourceName: "Example", reasoning: null,
});
const bill = (id: string, alignment: AiBill["alignment"], members: AiBillMember[]): AiBill => ({
  id, congress: 119, type: "hr", number: id, title: `Bill ${id}`, introducedDate: null, summary: "", status: "",
  alignment, alignmentReason: "reason", sources: [], members,
});
const file = (bills: AiBill[]): AiBillsFile => ({ compiledOn: "2026-12-11", note: "", bills, statements: [], notFound: [] });

test("alignment and role decide the side; party does not", () => {
  const b = bill("1", "same", []);
  assert.equal(sideOfRow(b, row("A Smith", "TX", "sponsor", "D")), "restrict");
  assert.equal(sideOfRow(b, row("A Smith", "TX", "sponsor", "R")), "restrict");
  assert.equal(sideOfRow(b, row("A Smith", "TX", "voted-nay")), "open");
  assert.equal(sideOfRow(bill("2", "opposite", []), row("A Smith", "TX", "cosponsor")), "open");
  assert.equal(sideOfRow(bill("3", "unclear", []), row("A Smith", "TX", "cosponsor")), null);
});

test("camps put someone with records on both sides in 'both', once", () => {
  const f = file([
    bill("1", "same", [row("Ann Lee", "CA", "sponsor"), row("Bo Ray", "OH", "voted-nay")]),
    bill("2", "same", [row("Ann Lee", "CA", "voted-nay"), row("Cy Doe", "NY", "cosponsor")]),
    bill("3", "unclear", [row("Di Fox", "WA", "sponsor")]),
  ]);
  const c = camps(peopleRecords(f));
  assert.deepEqual(c.both.map((p) => p.name), ["Ann Lee"]);
  assert.deepEqual(c.restrict.map((p) => p.name), ["Cy Doe"]);
  assert.deepEqual(c.open.map((p) => p.name), ["Bo Ray"]);
  assert.deepEqual(c.neither.map((p) => p.name), ["Di Fox"]);
});

test("AI evidence is inferred, subject-scope, and skips bills handled elsewhere", () => {
  const f = file([bill("119-hr-1", "same", [row("Ann Lee", "CA", "sponsor")]), bill("119-hr-2", "same", [row("Ann Lee", "CA", "cosponsor")])]);
  const ev = aiEvidenceFor({ name: "Ann Lee", state: "CA" }, f, new Set(["119-hr-2"]), new Set());
  assert.equal(ev.length, 1);
  assert.equal(ev[0].basis, "inferred");
  assert.equal(ev[0].scope, "subject");
  assert.equal(ev[0].tier, 3);
  assert.equal(ev[0].signal, "support");
});
