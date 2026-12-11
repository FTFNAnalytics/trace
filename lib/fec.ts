// Fills members' "who else funds them" from the FEC's own API (api.open.fec.gov).
// Pure transforms are exported for tests; fetching is done by scripts/ingest-money.ts.
import type { MemberMoney, MoneyRow } from "./types.ts";

export const FEC_API = "https://api.open.fec.gov/v1";
export const FEC_SOURCE = "FEC (OpenFEC API)";

export interface FecCandidate { candidate_id: string; name: string; state: string; office: string; district?: string; principal_committees?: Array<{ committee_id: string; name: string }> }
export interface FecEmployerRow { employer: string | null; total: number; count?: number }
export interface FecReceipt { contributor_name: string; contributor_committee_id?: string | null; contribution_receipt_amount: number; entity_type?: string }
export interface FecOutsideRow { committee_id: string; committee_name: string; support_oppose_indicator: "S" | "O"; total: number }

const IGNORE_EMPLOYERS = /^(n\/?a|none|not employed|self[- ]?employed|retired|information requested( per best efforts)?|homemaker|unemployed|null)$/i;

/** Picks the FEC candidate record for a member: same office, state and last name. Returns null when it isn't exactly one. */
export function pickCandidate(m: MemberMoney["member"], found: FecCandidate[]): FecCandidate | null {
  const office = m.chamber === "senate" ? "S" : "H";
  const last = m.name.normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).pop()!.toUpperCase();
  const hits = found.filter((c) => c.office === office && c.state === m.state && c.name.toUpperCase().startsWith(last));
  return hits.length === 1 ? hits[0] : null;
}

export function topEmployers(rows: FecEmployerRow[], cycle: string, url: string, n = 10): MoneyRow[] {
  return rows
    .filter((r) => r.employer && !IGNORE_EMPLOYERS.test(r.employer.trim()))
    .sort((a, b) => b.total - a.total)
    .slice(0, n)
    .map((r) => ({
      name: `${titleCase(r.employer!)} (employees)`, amount: Math.round(r.total), type: "employee-aggregate" as const, cycle,
      note: "Itemized gifts from individuals listing this employer. Not company money.", url, source: FEC_SOURCE,
    }));
}

/** Sums committee (PAC) receipts by contributor and returns the largest. */
export function topPacs(receipts: FecReceipt[], cycle: string, url: string, n = 10): MoneyRow[] {
  const sums = new Map<string, number>();
  for (const r of receipts) {
    if (!r.contributor_committee_id && r.entity_type !== "PAC" && r.entity_type !== "COM") continue;
    sums.set(r.contributor_name, (sums.get(r.contributor_name) ?? 0) + r.contribution_receipt_amount);
  }
  return [...sums.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, total]) => ({ name: titleCase(name), amount: Math.round(total), type: "direct-pac" as const, cycle, note: null, url, source: FEC_SOURCE }));
}

export function outsideSpending(rows: FecOutsideRow[], cycle: string, url: string): MoneyRow[] {
  return rows
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total)
    .map((r) => ({
      name: titleCase(r.committee_name), amount: Math.round(r.total),
      type: r.support_oppose_indicator === "S" ? ("outside-for" as const) : ("outside-against" as const),
      cycle, note: null, url, source: FEC_SOURCE,
    }));
}

/** Replaces rows that came from a previous FEC ingest and keeps every hand-entered row. */
export function mergeRows(existing: MoneyRow[], fresh: MoneyRow[]): MoneyRow[] {
  return [...existing.filter((r) => r.source !== FEC_SOURCE), ...fresh];
}

function titleCase(s: string): string {
  return s.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase()).replace(/\b(Pac|Llc|Inc|Usa|Us|Ai)\b/g, (w) => w.toUpperCase());
}
