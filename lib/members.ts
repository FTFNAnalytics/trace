import type { BillBreakdown, Chamber, CommitteeRole, Member, MemberRef } from "./types.ts";

// ---- Transform the public-domain congress-legislators dataset (github.com/unitedstates/congress-legislators) ----

interface LegislatorTerm {
  type: "rep" | "sen";
  state: string;
  district?: number;
  party: string;
  url?: string;
  end: string;
}
export interface Legislator {
  id: { bioguide: string; lis?: string };
  name: { first: string; last: string; official_full?: string; nickname?: string };
  terms: LegislatorTerm[];
}
export interface CommitteeDef {
  thomas_id: string;
  name: string;
  type: string;
  subcommittees?: Array<{ thomas_id: string; name: string }>;
}
export interface CommitteeMember {
  bioguide: string;
  name?: string;
  party?: "majority" | "minority";
  rank?: number;
  title?: string;
}

const PARTY: Record<string, "D" | "R" | "I"> = { Democrat: "D", Republican: "R", Independent: "I" };

export function buildRoster(
  legislators: Legislator[],
  committees: CommitteeDef[],
  membership: Record<string, CommitteeMember[]>,
): Member[] {
  const names = new Map<string, { name: string; parentCode?: string }>();
  for (const c of committees) {
    names.set(c.thomas_id, { name: c.name });
    for (const sc of c.subcommittees ?? []) {
      names.set(c.thomas_id + sc.thomas_id, { name: `${c.name}: ${sc.name}`, parentCode: c.thomas_id });
    }
  }
  const rolesByMember = new Map<string, CommitteeRole[]>();
  for (const [code, roster] of Object.entries(membership)) {
    const def = names.get(code);
    if (!def) continue;
    for (const m of roster) {
      const role: CommitteeRole = { code, name: def.name, parentCode: def.parentCode, title: m.title, rank: m.rank, side: m.party };
      const list = rolesByMember.get(m.bioguide) ?? [];
      list.push(role);
      rolesByMember.set(m.bioguide, list);
    }
  }
  return legislators.map((l) => {
    const term = l.terms[l.terms.length - 1];
    const party = PARTY[term.party] ?? "I";
    const first = l.name.nickname ?? l.name.first;
    return {
      bioguide: l.id.bioguide,
      lis: l.id.lis,
      name: l.name.official_full ?? `${first} ${l.name.last}`,
      firstName: first,
      lastName: l.name.last,
      party,
      partyName: term.party,
      chamber: term.type === "sen" ? "senate" : "house",
      state: term.state,
      district: term.type === "rep" ? (term.district ?? 0) : null,
      website: term.url,
      committees: (rolesByMember.get(l.id.bioguide) ?? []).sort((a, b) => a.name.localeCompare(b.name)),
    } satisfies Member;
  });
}

// ---- Resolve a MemberRef (from the breakdown or a statement) to a roster entry ----

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function resolveMember(ref: MemberRef, roster: Member[]): Member | null {
  if (ref.bioguide) {
    const hit = roster.find((m) => m.bioguide === ref.bioguide);
    if (hit) return hit;
  }
  const inSeat = roster.filter(
    (m) => m.chamber === ref.chamber && m.state === ref.state && (ref.chamber === "senate" || m.district === (ref.district ?? null)),
  );
  if (ref.chamber === "house" && inSeat.length === 1) return inSeat[0];
  const last = norm(ref.name).split(/\s+/).pop() ?? "";
  const byName = inSeat.filter((m) => norm(m.lastName) === last);
  return byName.length === 1 ? byName[0] : null;
}

/**
 * Until the roster is ingested, show the bill's sponsors as provisional entries so their record is visible.
 * They are replaced by full roster entries on the next ingest.
 */
export function withProvisionalSponsors(roster: Member[], bill: BillBreakdown): Member[] {
  const out = [...roster];
  for (const ref of bill.introducedBy) {
    if (resolveMember(ref, out)) continue;
    if (!ref.bioguide) continue;
    const parts = ref.name.split(/\s+/);
    out.push({
      bioguide: ref.bioguide,
      name: ref.name,
      firstName: parts[0],
      lastName: parts[parts.length - 1],
      party: ref.party ?? "I",
      partyName: ref.party === "D" ? "Democrat" : ref.party === "R" ? "Republican" : "Independent",
      chamber: ref.chamber,
      state: ref.state,
      district: ref.chamber === "house" ? (ref.district ?? 0) : null,
      committees: [],
      provisional: true,
    });
  }
  return out;
}

export function seatLabel(m: { chamber: Chamber; state: string; district: number | null }): string {
  if (m.chamber === "senate") return `${m.state} · Senate`;
  return `${m.state}-${m.district === 0 ? "AL" : m.district}`;
}
