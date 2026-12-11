import assert from "node:assert/strict";
import { test } from "node:test";
import { FEC_SOURCE, mergeRows, outsideSpending, pickCandidate, topEmployers, topPacs } from "./fec.ts";

test("picks the one candidate in the same office, state and last name", () => {
  const ref = { name: "John Moolenaar", chamber: "house" as const, state: "MI", district: 2 };
  const c = pickCandidate(ref, [
    { candidate_id: "H1", name: "MOOLENAAR, JOHN", state: "MI", office: "H" },
    { candidate_id: "S1", name: "MOOLENAAR, JOHN", state: "MI", office: "S" },
    { candidate_id: "H2", name: "SMITH, ANN", state: "MI", office: "H" },
  ]);
  assert.equal(c?.candidate_id, "H1");
  assert.equal(pickCandidate(ref, []), null);
});

test("top employers drop retired and similar entries and are labelled employee money", () => {
  const rows = topEmployers([{ employer: "RETIRED", total: 9e5 }, { employer: "DOW INC", total: 10750 }, { employer: null, total: 5 }], "2026", "https://x.test");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].type, "employee-aggregate");
  assert.equal(rows[0].source, FEC_SOURCE);
});

test("PAC receipts are summed by contributor", () => {
  const rows = topPacs([
    { contributor_name: "DTE ENERGY PAC", contributor_committee_id: "C1", contribution_receipt_amount: 5000 },
    { contributor_name: "DTE ENERGY PAC", contributor_committee_id: "C1", contribution_receipt_amount: 5000 },
    { contributor_name: "JANE DOE", contribution_receipt_amount: 3300, entity_type: "IND" },
  ], "2026", "https://x.test");
  assert.deepEqual(rows.map((r) => [r.name, r.amount]), [["Dte Energy PAC", 10000]]);
});

test("outside spending keeps for and against apart", () => {
  const rows = outsideSpending([
    { committee_id: "C1", committee_name: "THINK BIG", support_oppose_indicator: "S", total: 100 },
    { committee_id: "C2", committee_name: "OTHER PAC", support_oppose_indicator: "O", total: 50 },
  ], "2026", "https://x.test");
  assert.deepEqual(rows.map((r) => r.type), ["outside-for", "outside-against"]);
});

test("a rerun replaces FEC rows and keeps hand-entered rows", () => {
  const hand = { name: "AIPAC PAC", amount: 10000, type: "direct-pac" as const, url: "https://a.test", source: "Dossier" };
  const old = { ...hand, name: "Old", source: FEC_SOURCE };
  const fresh = { ...hand, name: "New", source: FEC_SOURCE };
  assert.deepEqual(mergeRows([hand, old], [fresh]).map((r) => r.name), ["AIPAC PAC", "New"]);
});
