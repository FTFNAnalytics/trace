import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyVote, parseHouseVoteXml, parseSenateVoteXml, toIsoDate, toRollCall } from "./votes.ts";

// Synthetic samples in the shape of the House Clerk and Senate LIS XML. Ids are made up.
const HOUSE = `<?xml version="1.0"?>
<rollcall-vote><vote-metadata>
  <congress>119</congress><session>2nd</session><rollcall-num>412</rollcall-num>
  <vote-question>On Motion to Suspend the Rules and Pass, as Amended</vote-question>
  <vote-result>Passed</vote-result><action-date>15-Dec-2026</action-date><vote-desc>Test bill</vote-desc>
</vote-metadata><vote-data>
  <recorded-vote><legislator name-id="X000001" party="D" state="NJ">Alpha</legislator><vote>Yea</vote></recorded-vote>
  <recorded-vote><legislator name-id="X000002" party="R" state="MI">Beta</legislator><vote>No</vote></recorded-vote>
  <recorded-vote><legislator name-id="X000003" party="R" state="TX">Gamma</legislator><vote>Not Voting</vote></recorded-vote>
</vote-data></rollcall-vote>`;

const SENATE = `<?xml version="1.0"?>
<roll_call_vote><congress>119</congress><session>2</session><vote_number>301</vote_number>
<vote_date>December 18, 2026, 05:30 PM</vote_date><vote_question_text>On Passage of the Bill</vote_question_text>
<vote_title>Test bill</vote_title><vote_result>Bill Passed</vote_result>
<members>
  <member><lis_member_id>S900</lis_member_id><vote_cast>Yea</vote_cast></member>
  <member><lis_member_id>S901</lis_member_id><vote_cast>Nay</vote_cast></member>
</members></roll_call_vote>`;

test("classifies vote questions", () => {
  assert.equal(classifyVote("On Passage"), "passage");
  assert.equal(classifyVote("On Motion to Suspend the Rules and Pass, as Amended"), "passage");
  assert.equal(classifyVote("On Agreeing to the Conference Report"), "passage");
  assert.equal(classifyVote("On Motion to Concur in the Senate Amendment"), "passage");
  assert.equal(classifyVote("On the Cloture Motion"), "procedural");
  assert.equal(classifyVote("On the Motion to Proceed"), "procedural");
  assert.equal(classifyVote("On Agreeing to the Amendment"), "amendment");
  assert.equal(classifyVote("On Motion to Recommit"), "other");
  assert.equal(classifyVote("On Motion to Table"), "other");
});

test("parses dates", () => {
  assert.equal(toIsoDate("15-Dec-2026"), "2026-12-15");
  assert.equal(toIsoDate("December 18, 2026, 05:30 PM"), "2026-12-18");
  assert.equal(toIsoDate("2026-12-09T00:00:00Z"), "2026-12-09");
});

test("parses House roll call and normalizes No to Nay", () => {
  const p = parseHouseVoteXml(HOUSE);
  assert.equal(p.rollNumber, 412);
  assert.equal(p.session, 2);
  assert.equal(p.date, "2026-12-15");
  const rc = toRollCall(p, "119-hr-1", "https://example.test/roll412.xml", new Map());
  assert.deepEqual(rc.positions, { X000001: "Yea", X000002: "Nay", X000003: "Not Voting" });
  assert.equal(rc.classification, "passage");
});

test("parses Senate roll call and maps LIS ids to bioguide", () => {
  const p = parseSenateVoteXml(SENATE);
  const rc = toRollCall(p, "119-hr-1", "https://example.test/vote.xml", new Map([["S900", "Y000900"]]));
  assert.deepEqual(rc.positions, { Y000900: "Yea" });
  assert.equal(rc.date, "2026-12-18");
  assert.equal(rc.classification, "passage");
});
