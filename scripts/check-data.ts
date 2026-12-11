// Validates the hand-edited data files. Run before committing: npm run check:data

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveMember, withProvisionalSponsors } from "../lib/members.ts";
import { validateStatements } from "../lib/validate.ts";
import type { AiBillsFile, BillBreakdown, MoneyFile, RosterFile, StatementsFile } from "../lib/types.ts";

const DATA = join(import.meta.dirname, "..", "data");
const read = async <T,>(f: string): Promise<T> => JSON.parse(await readFile(join(DATA, f), "utf8"));

const bill = await read<BillBreakdown>("bill.json");
const roster = await read<RosterFile>("members.json");
const { statements } = await read<StatementsFile>("statements.json");

const problems = validateStatements(statements);

// Every AI-bill row, AI statement and money figure needs an https source; inferred rows need a reason.
const https = (u: unknown) => typeof u === "string" && u.startsWith("https://");
const ai = await read<AiBillsFile>("ai-bills.json");
for (const b of ai.bills) {
  b.members.forEach((r, i) => {
    if (!https(r.url)) problems.push(`ai-bills ${b.id} row ${i} (${r.member.name}): url must be https`);
    if (r.basis === "inferred" && !r.reasoning) problems.push(`ai-bills ${b.id} row ${i} (${r.member.name}): inferred rows need reasoning`);
  });
}
for (const s of ai.statements) {
  if (!https(s.url)) problems.push(`ai-bills statement ${s.id}: url must be https`);
  if (s.basis === "inferred" && !s.reasoning) problems.push(`ai-bills statement ${s.id}: inferred statements need reasoning`);
}
const money = await read<MoneyFile>("money.json");
const figs = [
  ...money.groups.flatMap((g) => [...g.totals, ...g.funders, ...g.recipients].map((r) => ({ where: g.name, r }))),
  ...money.members.flatMap((m) => [...m.totals, ...m.aiMoney, ...m.outside, ...m.topContributors, ...m.topPacs, ...m.topIndustries].map((r) => ({ where: m.member.name, r }))),
];
for (const { where, r } of figs) if (!https(r.url)) problems.push(`money ${where}: a figure has no https source`);
const members = withProvisionalSponsors(roster.members, bill);
const warnings: string[] = [];
for (const s of statements) {
  if (!resolveMember(s.member, members)) warnings.push(`${s.id}: no member matches ${s.member.name} (${s.member.state}); it will not show until the roster is ingested or the ref is fixed`);
}
if (!roster.retrievedAt) warnings.push("members.json has never been ingested; run npm run ingest:members");

for (const w of warnings) console.warn(`warning: ${w}`);
for (const p of problems) console.error(`error: ${p}`);
console.log(`${statements.length} statements, ${ai.bills.length} AI bills, ${figs.length} money figures checked, ${problems.length} errors, ${warnings.length} warnings`);
process.exit(problems.length ? 1 : 0);
