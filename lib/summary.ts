import type { BillStatus, Chamber, Member, Position, PositionLabel } from "./types.ts";

export function emptyCounts(): Record<PositionLabel, number> {
  return { supports: 0, opposes: 0, undecided: 0, "leans-support": 0, "leans-oppose": 0, "mixed-signals": 0, "no-position": 0 };
}

export function tally(members: Member[], positions: Map<string, Position>, chamber: Chamber) {
  const counts = emptyCounts();
  const byParty: Record<string, Record<PositionLabel, number>> = {};
  let total = 0;
  for (const m of members) {
    if (m.chamber !== chamber) continue;
    const label = positions.get(m.bioguide)?.label ?? "no-position";
    counts[label]++;
    (byParty[m.party] ??= emptyCounts())[label]++;
    total++;
  }
  return { counts, byParty, total };
}

export type Stage = { key: string; label: string; done: boolean; date?: string };

/** A rough progress line read from the bill's actions. Congress.gov's own text is shown alongside it. */
export function stages(introducedDate: string, origin: Chamber, status: BillStatus | undefined): Stage[] {
  const acts = status?.actions ?? [];
  const find = (re: RegExp) => [...acts].reverse().find((a) => re.test(a.text));
  const other: Chamber = origin === "house" ? "senate" : "house";
  const name = (c: Chamber) => (c === "house" ? "House" : "Senate");
  const committee = find(/reported|ordered to be reported|markup/i);
  const passedOrigin = find(new RegExp(`passed ${name(origin)}|passed/agreed to in ${name(origin)}`, "i"));
  const passedOther = find(new RegExp(`passed ${name(other)}|passed/agreed to in ${name(other)}`, "i"));
  const president = find(/presented to president/i);
  const law = find(/became public law|signed by president/i);
  return [
    { key: "introduced", label: "Introduced", done: true, date: status?.introducedDate ?? introducedDate },
    { key: "committee", label: "Committee action", done: Boolean(committee), date: committee?.date },
    { key: "origin", label: `Passed ${name(origin)}`, done: Boolean(passedOrigin), date: passedOrigin?.date },
    { key: "other", label: `Passed ${name(other)}`, done: Boolean(passedOther), date: passedOther?.date },
    { key: "president", label: "To the President", done: Boolean(president), date: president?.date },
    { key: "law", label: "Law", done: Boolean(law), date: law?.date },
  ];
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}
