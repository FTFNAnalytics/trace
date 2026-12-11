// Fills top employers, top PACs and outside spending for each member in data/money.json from the FEC's API.
//
//   FEC_API_KEY=... npm run ingest:money        (a free key from https://api.data.gov/signup/; DEMO_KEY works for a few members)
//
// Hand-entered rows are kept. Rows from an earlier run of this script are replaced.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { FEC_API, mergeRows, outsideSpending, pickCandidate, topEmployers, topPacs, type FecCandidate } from "../lib/fec.ts";
import type { MoneyFile } from "../lib/types.ts";

const DATA = join(import.meta.dirname, "..", "data");
const key = process.env.FEC_API_KEY;
if (!key) {
  console.error("Set FEC_API_KEY (free at https://api.data.gov/signup/).");
  process.exit(1);
}
const cycle = process.argv.find((a) => a.startsWith("--cycle="))?.slice(8) ?? "2026";

async function get(path: string, params: Record<string, string | number | boolean>): Promise<any> {
  const q = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), api_key: key! });
  const res = await fetch(`${FEC_API}${path}?${q}`);
  if (!res.ok) throw new Error(`${res.status} for ${path}`);
  return res.json();
}

const file: MoneyFile = JSON.parse(await readFile(join(DATA, "money.json"), "utf8"));
let filled = 0;
for (const m of file.members) {
  const who = m.member;
  try {
    const found = await get("/candidates/search/", {
      q: who.name.split(/\s+/).pop()!, state: who.state, office: who.chamber === "senate" ? "S" : "H", cycle, per_page: 20,
    });
    const cand: FecCandidate | null = pickCandidate(who, found.results ?? []);
    if (!cand) { console.warn(`skip ${who.name}: no single FEC candidate match`); continue; }
    const committee = cand.principal_committees?.[0];
    if (!committee) { console.warn(`skip ${who.name}: no principal committee`); continue; }
    const page = `https://www.fec.gov/data/committee/${committee.committee_id}/?cycle=${cycle}`;

    const employers = await get("/schedules/schedule_a/by_employer/", { committee_id: committee.committee_id, cycle, sort: "-total", per_page: 25 });
    const pacs = await get("/schedules/schedule_a/", {
      committee_id: committee.committee_id, two_year_transaction_period: cycle, is_individual: false,
      sort: "-contribution_receipt_amount", per_page: 100,
    });
    const outside = await get("/schedules/schedule_e/by_candidate/", { candidate_id: cand.candidate_id, cycle, per_page: 50 });

    m.topContributors = mergeRows(m.topContributors, topEmployers(employers.results ?? [], cycle, page));
    m.topPacs = mergeRows(m.topPacs, topPacs(pacs.results ?? [], cycle, page));
    m.outside = mergeRows(m.outside, outsideSpending(outside.results ?? [], cycle, `https://www.fec.gov/data/candidate/${cand.candidate_id}/?cycle=${cycle}`));
    filled++;
    console.log(`ok ${who.name} (${committee.name})`);
  } catch (e) {
    console.warn(`skip ${who.name}: ${(e as Error).message}`);
  }
}
(file as MoneyFile & { fecRetrievedAt?: string }).fecRetrievedAt = new Date().toISOString();
await writeFile(join(DATA, "money.json"), JSON.stringify(file, null, 2) + "\n");
console.log(`${filled} of ${file.members.length} members filled from the FEC`);
