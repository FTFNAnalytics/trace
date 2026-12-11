// Validates the hand-edited data files. Run before committing: npm run check:data

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveMember, withProvisionalSponsors } from "../lib/members.ts";
import { validateStatements } from "../lib/validate.ts";
import type { BillBreakdown, RosterFile, StatementsFile } from "../lib/types.ts";

const DATA = join(import.meta.dirname, "..", "data");
const read = async <T,>(f: string): Promise<T> => JSON.parse(await readFile(join(DATA, f), "utf8"));

const bill = await read<BillBreakdown>("bill.json");
const roster = await read<RosterFile>("members.json");
const { statements } = await read<StatementsFile>("statements.json");

const problems = validateStatements(statements);
const members = withProvisionalSponsors(roster.members, bill);
const warnings: string[] = [];
for (const s of statements) {
  if (!resolveMember(s.member, members)) warnings.push(`${s.id}: no member matches ${s.member.name} (${s.member.state}); it will not show until the roster is ingested or the ref is fixed`);
}
if (!roster.retrievedAt) warnings.push("members.json has never been ingested; run npm run ingest:members");

for (const w of warnings) console.warn(`warning: ${w}`);
for (const p of problems) console.error(`error: ${p}`);
console.log(`${statements.length} statements checked, ${problems.length} errors, ${warnings.length} warnings`);
process.exit(problems.length ? 1 : 0);
