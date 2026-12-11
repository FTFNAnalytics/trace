// Writes docs/legislative-process.md from lib/process.ts and the current data, so the
// explainer can be read on GitHub without deploying the site. Run: npm run docs:process

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { billKey, billLabel, congressEndDate } from "../lib/bills.ts";
import { ALSO_KNOW, processSteps, SOURCES, type SourceId, whereNow } from "../lib/process.ts";
import { formatDate, stages } from "../lib/summary.ts";
import type { BillBreakdown, StatusFile } from "../lib/types.ts";

const root = join(import.meta.dirname, "..");
const read = async <T,>(f: string): Promise<T> => JSON.parse(await readFile(join(root, "data", f), "utf8"));
const bill = await read<BillBreakdown>("bill.json");
const status = await read<StatusFile>("bill-status.json");
const st = status.bills[billKey(bill)];
const steps = processSteps(bill.originChamber);
const stageMap = Object.fromEntries(stages(bill.introducedDate, bill.originChamber, st).map((s) => [s.key, s]));
const now = whereNow(steps, stageMap, {
  referredTo: bill.referredTo,
  statusLoaded: Boolean(st),
  asOf: formatDate(status.retrievedAt ?? "2026-12-11"),
  congress: bill.congress,
  congressEnds: formatDate(congressEndDate(bill.congress)),
});
const cite = (ids: readonly SourceId[]) => (ids.length ? `\n\n_Source: ${ids.map((id) => `[${SOURCES[id].label.split(",")[0]}](${SOURCES[id].url})`).join("; ")}_` : "");

const lines: string[] = [
  "# How a bill becomes law",
  "",
  `The path every bill takes through Congress, and where ${bill.shortTitle} (${billLabel(bill)}) is now. Generated from \`lib/process.ts\` by \`npm run docs:process\`; the site shows the same content at \`/process\`.`,
  "",
  `## Where ${billLabel(bill)} is now: ${now.headline}`,
  "",
  now.detail,
  "",
  "## The steps",
];
steps.forEach((s, i) => {
  const mark = now.doneStepIds.includes(s.id) ? " (done)" : s.id === now.currentStepId ? ` (${billLabel(bill)} is here)` : "";
  lines.push("", `### ${i + 1}. ${s.title}${mark}`, "", s.what, "", ...s.points.map((p) => `- ${p}`));
  const c = cite(s.sources);
  if (c) lines.push(c.trimStart());
});
lines.push("", "## Also worth knowing");
for (const a of ALSO_KNOW) {
  lines.push("", `### ${a.title}`, "", a.text);
  const c = cite(a.sources);
  if (c) lines.push(c.trimStart());
}
lines.push("", "## Sources", "", ...Object.values(SOURCES).map((s) => `- [${s.label}](${s.url})`), "");

await mkdir(join(root, "docs"), { recursive: true });
await writeFile(join(root, "docs", "legislative-process.md"), lines.join("\n").replace(/\n{3,}/g, "\n\n"));
console.log("wrote docs/legislative-process.md");
