import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRoster, resolveMember } from "./members.ts";
import { validateStatements } from "./validate.ts";

test("builds roster with committee and subcommittee seats", () => {
  const roster = buildRoster(
    [
      { id: { bioguide: "X1" }, name: { first: "Ann", last: "Test" }, terms: [{ type: "rep", state: "ZZ", district: 0, party: "Democrat", end: "2027-01-03" }] },
      { id: { bioguide: "X2", lis: "S1" }, name: { first: "Bo", last: "Case", official_full: "Bo Case" }, terms: [{ type: "sen", state: "ZZ", party: "Republican", end: "2029-01-03" }] },
    ],
    [{ thomas_id: "HSIF", name: "Committee on Energy and Commerce", type: "house", subcommittees: [{ thomas_id: "16", name: "Commerce" }] }],
    { HSIF: [{ bioguide: "X1", party: "minority", rank: 3 }], HSIF16: [{ bioguide: "X1", title: "Ranking Member" }] },
  );
  assert.equal(roster[0].district, 0);
  assert.equal(roster[0].committees.length, 2);
  assert.equal(roster[1].chamber, "senate");
  assert.equal(roster[1].lis, "S1");
  assert.equal(resolveMember({ name: "Ann Test", chamber: "house", state: "ZZ", district: 0 }, roster)?.bioguide, "X1");
  assert.equal(resolveMember({ name: "Bo Case", chamber: "senate", state: "ZZ" }, roster)?.bioguide, "X2");
});

test("statements need an https source, and inferred ones need reasoning", () => {
  const problems = validateStatements([
    { id: "a", member: { name: "A", chamber: "house", state: "ZZ" }, date: "2026-01-01", type: "statement", scope: "bill",
      stance: "support", basis: "inferred", summary: "x", url: "http://no", sourceName: "s", checkedOn: null },
  ]);
  assert.ok(problems.some((p) => p.includes("https")));
  assert.ok(problems.some((p) => p.includes("reasoning")));
});
