// Refreshes data/members.json and data/bill-status.json from public sources.
//
//   npm run ingest                 everything
//   npm run ingest:members         roster and committee seats only (no key needed)
//   npm run ingest:bill            bill status, cosponsors and roll calls (needs CONGRESS_API_KEY)
//   npm run ingest:safe            like ingest, but keeps the existing files if a source fails (used for deploy builds)
//
// Sources:
//   Members and committees: github.com/unitedstates/congress-legislators (public domain)
//   Bill, actions, cosponsors, committees: api.congress.gov (free key from api.data.gov)
//   Roll calls: clerk.house.gov and senate.gov XML, linked from the bill's actions

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { billKey } from "../lib/bills.ts";
import { fetchBillStatus, recordedVotesOf } from "../lib/congress-api.ts";
import { buildRoster, type CommitteeDef, type CommitteeMember, type Legislator } from "../lib/members.ts";
import { parseHouseVoteXml, parseSenateVoteXml, toRollCall } from "../lib/votes.ts";
import type { BillBreakdown, BillRef, RosterFile, StatusFile } from "../lib/types.ts";

const DATA = join(import.meta.dirname, "..", "data");
const LEGISLATORS = "https://unitedstates.github.io/congress-legislators";
const UA = { "User-Agent": "trace-bill-tracker (+https://github.com/FTFNAnalytics/trace)" };

const args = new Set(process.argv.slice(2));
const only = [...args].find((a) => a.startsWith("--only="))?.slice(7);
const keepOnError = args.has("--keep-on-error");

async function getJson(url: string): Promise<any> {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url.replace(/api_key=[^&]+/, "api_key=***")}`);
  return res.json();
}
async function getText(url: string): Promise<string> {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.text();
}
const readJson = async <T,>(file: string): Promise<T> => JSON.parse(await readFile(join(DATA, file), "utf8"));
const writeJson = (file: string, data: unknown) => writeFile(join(DATA, file), JSON.stringify(data, null, 2) + "\n");

async function ingestMembers(): Promise<void> {
  const [legislators, committees, membership] = await Promise.all([
    getJson(`${LEGISLATORS}/legislators-current.json`) as Promise<Legislator[]>,
    getJson(`${LEGISLATORS}/committees-current.json`) as Promise<CommitteeDef[]>,
    getJson(`${LEGISLATORS}/committee-membership-current.json`) as Promise<Record<string, CommitteeMember[]>>,
  ]);
  const members = buildRoster(legislators, committees, membership);
  const file: RosterFile = {
    retrievedAt: new Date().toISOString(),
    source: { label: "congress-legislators (public domain)", url: "https://github.com/unitedstates/congress-legislators" },
    members,
  };
  await writeJson("members.json", file);
  const house = members.filter((m) => m.chamber === "house").length;
  console.log(`members: ${house} House, ${members.length - house} Senate`);
}

async function ingestBills(): Promise<void> {
  const key = process.env.CONGRESS_API_KEY;
  if (!key) throw new Error("CONGRESS_API_KEY is not set. Get a free key at https://api.congress.gov/sign-up/");
  const bill = await readJson<BillBreakdown>("bill.json");
  const roster = await readJson<RosterFile>("members.json");
  const lis = new Map(roster.members.filter((m) => m.lis).map((m) => [m.lis!, m.bioguide]));

  const refs: BillRef[] = [bill, ...bill.alsoTrack, ...bill.relatedBills];
  const out: StatusFile = {
    retrievedAt: new Date().toISOString(),
    source: { label: "Congress.gov API, House Clerk and Senate roll-call records", url: "https://api.congress.gov" },
    bills: {},
    votes: [],
  };
  for (const ref of refs) {
    const st = await fetchBillStatus(ref, key, getJson);
    if (!st) {
      console.warn(`bill ${billKey(ref)}: not found on Congress.gov (yet)`);
      continue;
    }
    out.bills[billKey(ref)] = st;
    console.log(`bill ${billKey(ref)}: ${st.cosponsors.length} cosponsors, ${st.actions.length} actions`);
    for (const v of recordedVotesOf(st)) {
      const xml = await getText(v.url);
      const parsed = v.chamber === "senate" ? parseSenateVoteXml(xml) : parseHouseVoteXml(xml);
      out.votes.push(toRollCall(parsed, v.billKey, v.url, lis));
    }
  }
  if (lis.size === 0 && out.votes.some((v) => v.chamber === "senate")) {
    console.warn("Senate votes found but the roster has no LIS ids; run ingest:members first.");
  }
  await writeJson("bill-status.json", out);
  console.log(`votes: ${out.votes.length}`);
}

async function step(name: string, fn: () => Promise<void>): Promise<boolean> {
  try {
    await fn();
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (keepOnError) {
      console.warn(`${name}: kept existing data (${msg})`);
      return true;
    }
    console.error(`${name}: ${msg}`);
    return false;
  }
}

let ok = true;
if (!only || only === "members") ok = (await step("members", ingestMembers)) && ok;
if (!only || only === "bill") ok = (await step("bill", ingestBills)) && ok;
process.exit(ok ? 0 : 1);
