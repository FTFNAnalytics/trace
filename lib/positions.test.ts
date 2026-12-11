import assert from "node:assert/strict";
import { test } from "node:test";
import { computePositions, decide } from "./positions.ts";
import type { BillBreakdown, Evidence, Member, Statement, StatusFile } from "./types.ts";

// Synthetic members and records only; none of this is real data.
const mem = (bioguide: string, state: string, district: number | null, chamber: "house" | "senate" = "house"): Member => ({
  bioguide, name: `Test ${bioguide}`, firstName: "Test", lastName: bioguide, party: "I", partyName: "Independent",
  chamber, state, district, committees: [{ code: "HSIF", name: "Committee on Energy and Commerce" }],
});
const roster = [mem("A1", "ZZ", 1), mem("B2", "ZZ", 2), mem("C3", "ZZ", 3), mem("D4", "ZZ", 4), mem("E5", "ZZ", null, "senate")];

const bill: BillBreakdown = {
  congress: 119, type: "hr", number: "1", title: "Test Act", shortTitle: "Test Act", introducedDate: "2026-01-01",
  originChamber: "house", summary: "", referredTo: [], provisions: [], statusNotes: [], topics: [], alsoTrack: [],
  introducedBy: [{ role: "sponsor", bioguide: "A1", name: "Test A1", chamber: "house", state: "ZZ", district: 1 }],
  relevantCommittees: [{ chamber: "house", nameIncludes: "energy and commerce", reason: "referred" }],
  relatedBills: [{ congress: 119, type: "hr", number: "2", title: "Related Act", relationship: "same idea", alignment: "same" }],
  unnumberedRelatedBills: [], sources: [{ label: "release", url: "https://example.test/release" }],
  breakdownSource: { repo: "x/y", path: "z.md", commit: "0" },
};

const emptyStatus: StatusFile = { retrievedAt: null, source: null, bills: {}, votes: [] };
const stmt = (over: Partial<Statement>): Statement => ({
  id: "s", member: { name: "Test B2", chamber: "house", state: "ZZ", district: 2 }, date: "2026-02-01", type: "statement",
  scope: "bill", stance: "oppose", basis: "stated", summary: "x", url: "https://example.test/s", sourceName: "test", checkedOn: null, ...over,
});

test("sponsor from the breakdown counts as stated support until Congress.gov data exists", () => {
  const pos = computePositions({ bill, roster, status: emptyStatus, statements: [] });
  assert.equal(pos.get("A1")!.label, "supports");
  assert.equal(pos.get("A1")!.basis, "stated");
  assert.equal(pos.get("A1")!.evidence[0].url, "https://example.test/release");
  assert.equal(pos.get("C3")!.label, "no-position");
  assert.equal(pos.get("C3")!.relevantCommittees.length, 1);
});

test("a statement about the bill is stated; about the subject it is inferred", () => {
  const pos = computePositions({
    bill, roster, status: emptyStatus,
    statements: [stmt({}), stmt({ id: "t", member: { name: "Test C3", chamber: "house", state: "ZZ", district: 3 }, scope: "subject", stance: "support" })],
  });
  assert.equal(pos.get("B2")!.label, "opposes");
  assert.equal(pos.get("C3")!.label, "leans-support");
  assert.equal(pos.get("C3")!.basis, "inferred");
});

test("passage vote outranks a later statement; conflict is flagged", () => {
  const status: StatusFile = {
    ...emptyStatus,
    votes: [{ id: "v", billKey: "119-hr-1", chamber: "house", congress: 119, session: 2, rollNumber: 9, date: "2026-01-15",
      question: "On Passage", description: "", result: "Passed", url: "https://example.test/v", classification: "passage",
      positions: { B2: "Yea", D4: "Not Voting" } }],
  };
  const pos = computePositions({ bill, roster, status, statements: [stmt({ date: "2026-03-01" })] });
  assert.equal(pos.get("B2")!.label, "supports");
  assert.equal(pos.get("B2")!.conflicting, true);
  assert.equal(pos.get("D4")!.label, "no-position");
  assert.equal(pos.get("D4")!.evidence.length, 1);
});

test("related-bill cosponsorship gives an inferred lean; withdrawn cosponsors carry no signal", () => {
  const status: StatusFile = {
    ...emptyStatus,
    bills: {
      "119-hr-2": { congress: 119, type: "hr", number: "2", title: "Related", introducedDate: "2025-06-01", latestAction: null,
        actions: [], committees: [], url: "", sponsors: [], cosponsors: [{ bioguide: "D4", fullName: "D4", date: "2025-06-02" }] },
      "119-hr-1": { congress: 119, type: "hr", number: "1", title: "Test", introducedDate: "2026-01-01", latestAction: null,
        actions: [], committees: [], url: "", sponsors: [{ bioguide: "A1", fullName: "A1", date: "2026-01-01" }],
        cosponsors: [{ bioguide: "E5", fullName: "E5", date: "2026-01-02", withdrawnDate: "2026-01-20" }] },
    },
  };
  const pos = computePositions({ bill, roster, status, statements: [] });
  assert.equal(pos.get("D4")!.label, "leans-support");
  assert.equal(pos.get("E5")!.label, "no-position");
  // Official record replaces the breakdown-derived sponsor entry.
  assert.equal(pos.get("A1")!.evidence.filter((e) => e.kind === "sponsor").length, 1);
  assert.equal(pos.get("A1")!.evidence[0].sourceName, "Congress.gov");
});

test("inferred evidence pointing both ways is mixed signals", () => {
  const e = (signal: "support" | "oppose", date: string): Evidence => ({ kind: "related-bill", scope: "subject", signal, basis: "inferred", tier: 3, date, label: "", url: "", sourceName: "" });
  assert.equal(decide([e("support", "2026-01-01"), e("oppose", "2026-02-01")]).label, "mixed-signals");
});
