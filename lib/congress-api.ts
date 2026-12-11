import { billKey, congressGovBillUrl } from "./bills.ts";
import type { BillAction, BillRef, BillStatus, Chamber, RecordedVoteRef, Sponsorship } from "./types.ts";

// Congress.gov API v3 (https://api.congress.gov). Needs a free key from api.data.gov.

const BASE = "https://api.congress.gov/v3";
type Json = Record<string, any>;

export type Fetcher = (url: string) => Promise<Json>;

async function paged(fetchJson: Fetcher, path: string, key: string, listField: string): Promise<Json[]> {
  const out: Json[] = [];
  let url: string | null = `${BASE}${path}?format=json&limit=250&api_key=${encodeURIComponent(key)}`;
  while (url) {
    const page: Json = await fetchJson(url);
    out.push(...((page[listField] as Json[]) ?? []));
    const next: string | undefined = page.pagination?.next;
    url = next ? `${next}${next.includes("api_key=") ? "" : `&api_key=${encodeURIComponent(key)}`}` : null;
  }
  return out;
}

const chamberOf = (s: unknown): Chamber | null => {
  const v = String(s ?? "").toLowerCase();
  return v.startsWith("house") ? "house" : v.startsWith("senate") ? "senate" : null;
};

export async function fetchBillStatus(ref: BillRef, key: string, fetchJson: Fetcher): Promise<BillStatus | null> {
  const path = `/bill/${ref.congress}/${ref.type}/${ref.number}`;
  let bill: Json;
  try {
    bill = (await fetchJson(`${BASE}${path}?format=json&api_key=${encodeURIComponent(key)}`)).bill;
  } catch (err) {
    if (String(err).includes("404")) return null;
    throw err;
  }
  if (!bill) return null;

  const [actions, cosponsors, committees] = await Promise.all([
    paged(fetchJson, `${path}/actions`, key, "actions"),
    paged(fetchJson, `${path}/cosponsors`, key, "cosponsors"),
    paged(fetchJson, `${path}/committees`, key, "committees"),
  ]);

  const toVoteRef = (v: Json): RecordedVoteRef => ({
    chamber: chamberOf(v.chamber) ?? "house",
    congress: Number(v.congress),
    session: Number(v.sessionNumber),
    rollNumber: Number(v.rollNumber),
    date: String(v.date ?? "").slice(0, 10),
    url: String(v.url),
  });

  const acts: BillAction[] = actions.map((a) => ({
    date: String(a.actionDate),
    text: String(a.text),
    chamber: chamberOf(a.sourceSystem?.name),
    recordedVotes: ((a.recordedVotes as Json[]) ?? []).map(toVoteRef),
  }));

  const sponsors: Sponsorship[] = ((bill.sponsors as Json[]) ?? []).map((s) => ({
    bioguide: String(s.bioguideId),
    fullName: String(s.fullName),
    date: bill.introducedDate ?? null,
  }));
  const cos: Sponsorship[] = cosponsors.map((c) => ({
    bioguide: String(c.bioguideId),
    fullName: String(c.fullName),
    date: c.sponsorshipDate ?? null,
    isOriginal: Boolean(c.isOriginalCosponsor),
    withdrawnDate: c.sponsorshipWithdrawnDate ?? null,
  }));

  return {
    congress: ref.congress,
    type: ref.type,
    number: ref.number,
    title: bill.title ?? null,
    introducedDate: bill.introducedDate ?? null,
    latestAction: bill.latestAction ? { date: bill.latestAction.actionDate, text: bill.latestAction.text } : null,
    actions: acts.sort((a, b) => b.date.localeCompare(a.date)),
    sponsors,
    cosponsors: cos,
    committees: committees.map((c) => ({ name: String(c.name), chamber: chamberOf(c.chamber) })),
    url: congressGovBillUrl(ref),
  };
}

/** Every distinct roll call attached to a bill's actions. */
export function recordedVotesOf(status: BillStatus): Array<RecordedVoteRef & { billKey: string }> {
  const seen = new Map<string, RecordedVoteRef & { billKey: string }>();
  for (const a of status.actions) {
    for (const v of a.recordedVotes) seen.set(v.url, { ...v, billKey: billKey(status) });
  }
  return [...seen.values()];
}
