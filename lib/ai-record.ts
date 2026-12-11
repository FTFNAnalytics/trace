// The record on past AI bills and statements (data/ai-bills.json): who did what, grouped for the AI bills and
// "who has a record on each side" pages, and turned into inferred subject-scope evidence for positions.
import type { AiBill, AiBillMember, AiBillsFile, AiLeaning, AiRole, AiStatement, Evidence, MemberRef, Stance } from "./types.ts";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const lastName = (name: string) => norm(name).replace(/,? (jr|sr|ii|iii|iv)\.?$/, "").split(/\s+/).pop() ?? "";

/** A person key that survives a move between chambers: state + last name. Party is never part of it. */
export function personKey(ref: { name: string; state: string | null }): string {
  return `${(ref.state ?? "").toUpperCase()}-${lastName(ref.name)}`;
}

export function sameperson(a: { name: string; state: string | null }, b: { name: string; state: string | null }): boolean {
  return personKey(a) === personKey(b);
}

export const ROLE_TEXT: Record<AiRole, string> = {
  sponsor: "Sponsor",
  cosponsor: "Cosponsor",
  supporter: "Spoke in support",
  opponent: "Spoke against",
  "voted-yea": "Voted yea",
  "voted-nay": "Voted nay",
};

export const ROLE_ORDER: AiRole[] = ["sponsor", "cosponsor", "supporter", "voted-yea", "opponent", "voted-nay"];

/** True when the role backs the bill. */
export function backs(role: AiRole): boolean {
  return role === "sponsor" || role === "cosponsor" || role === "supporter" || role === "voted-yea";
}

export function billName(b: AiBill): string {
  if (b.type && b.number) return `${b.type === "hr" ? "H.R." : "S."} ${b.number}`;
  return "No number";
}

export function billUrl(b: AiBill): string | null {
  if (!b.type || !b.number || !b.congress) return null;
  const kind = b.type === "hr" ? "house-bill" : "senate-bill";
  return `https://www.congress.gov/bill/${b.congress}th-congress/${kind}/${b.number}`;
}

export type CampSide = "restrict" | "open";

/** Which side of the TRACE question a record item points to, or null when it doesn't point either way. */
export function sideOfRow(bill: AiBill, row: AiBillMember): CampSide | null {
  if (bill.alignment === "unclear") return null;
  const backed = backs(row.role);
  return backed === (bill.alignment === "same") ? "restrict" : "open";
}

export function sideOfStatement(s: AiStatement): CampSide | null {
  return s.stance === "favours-restriction" ? "restrict" : s.stance === "defends-open" ? "open" : null;
}

export const LEANING_TEXT: Record<AiLeaning, string> = {
  "favours-restriction": "Favours limits like TRACE's",
  "defends-open": "Defends open access",
  mixed: "Mixed",
};

export interface RecordItem {
  side: CampSide | null;
  kind: "bill" | "statement";
  date: string | null;
  label: string;
  detail: string;
  quote: string | null;
  basis: "stated" | "inferred";
  reasoning: string | null;
  url: string;
  sourceName: string;
  billId?: string;
}

export interface PersonRecord {
  key: string;
  name: string;
  chamber: MemberRef["chamber"];
  state: string;
  district: number | null;
  party?: MemberRef["party"];
  items: RecordItem[];
  restrict: number;
  open: number;
}

/** Everyone with an AI record, with each item tagged by the side it points to. */
export function peopleRecords(file: AiBillsFile): PersonRecord[] {
  const people = new Map<string, PersonRecord>();
  const get = (ref: MemberRef) => {
    const key = personKey(ref);
    let p = people.get(key);
    if (!p) {
      p = { key, name: ref.name, chamber: ref.chamber, state: ref.state, district: ref.district ?? null, party: ref.party, items: [], restrict: 0, open: 0 };
      people.set(key, p);
    }
    return p;
  };
  for (const b of file.bills) {
    for (const row of b.members) {
      const side = sideOfRow(b, row);
      get(row.member).items.push({
        side, kind: "bill", date: row.date, billId: b.id,
        label: `${ROLE_TEXT[row.role]}: ${billName(b)}, ${b.title}`,
        detail: row.summary, quote: row.quote, basis: row.basis, reasoning: row.reasoning,
        url: row.url, sourceName: row.sourceName,
      });
    }
  }
  for (const s of file.statements) {
    get(s.member).items.push({
      side: sideOfStatement(s), kind: "statement", date: s.date,
      label: `${LEANING_TEXT[s.stance]} (${s.scope === "bill" ? "about a bill" : "about the subject"})`,
      detail: s.summary, quote: s.quote, basis: s.basis, reasoning: s.reasoning,
      url: s.url, sourceName: s.sourceName,
    });
  }
  for (const p of people.values()) {
    p.items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    // Several rows on the same bill (say, cosponsor and a floor speech) count once.
    const distinct = (side: CampSide) => new Set(p.items.filter((i) => i.side === side).map((i) => i.billId ?? i.url)).size;
    p.restrict = distinct("restrict");
    p.open = distinct("open");
  }
  return [...people.values()].sort((a, b) => lastName(a.name).localeCompare(lastName(b.name)));
}

export interface Camps {
  restrict: PersonRecord[];
  open: PersonRecord[];
  both: PersonRecord[];
  neither: PersonRecord[];
}

/** Groups people by what their cited record points to. Party plays no part. */
export function camps(people: PersonRecord[]): Camps {
  const out: Camps = { restrict: [], open: [], both: [], neither: [] };
  for (const p of people) {
    if (p.restrict && p.open) out.both.push(p);
    else if (p.restrict) out.restrict.push(p);
    else if (p.open) out.open.push(p);
    else out.neither.push(p);
  }
  const byWeight = (k: "restrict" | "open") => (a: PersonRecord, b: PersonRecord) => b[k] - a[k] || a.name.localeCompare(b.name);
  out.restrict.sort(byWeight("restrict"));
  out.open.sort(byWeight("open"));
  return out;
}

/**
 * Inferred subject-scope evidence for one member, for the positions engine.
 * Skips bills already handled through bill.json's relatedBills (skipIds) and statements already curated (skipUrls).
 */
export function aiEvidenceFor(
  ref: { name: string; state: string },
  file: AiBillsFile,
  skipIds: Set<string>,
  skipUrls: Set<string>,
): Evidence[] {
  const out: Evidence[] = [];
  for (const b of file.bills) {
    if (skipIds.has(b.id)) continue;
    for (const row of b.members) {
      if (!sameperson(row.member, ref)) continue;
      const side = sideOfRow(b, row);
      out.push({
        kind: "related-bill", scope: "subject",
        signal: side === null ? null : side === "restrict" ? "support" : "oppose",
        basis: "inferred", tier: 3, date: row.date,
        label: `${ROLE_TEXT[row.role]} on ${billName(b)} (${b.title})`,
        detail: [row.summary, side === null ? "Not used as a signal: this bill doesn't point either way on TRACE." : b.alignmentReason].filter(Boolean).join(" "),
        quote: row.quote ?? undefined, url: row.url, sourceName: row.sourceName,
      });
    }
  }
  for (const s of file.statements) {
    if (!sameperson(s.member, ref) || skipUrls.has(s.url)) continue;
    const side = sideOfStatement(s);
    const signal: Stance | null = side === null ? "undecided" : side === "restrict" ? "support" : "oppose";
    out.push({
      kind: "statement", scope: "subject", signal, basis: "inferred", tier: 3, date: s.date,
      label: `${LEANING_TEXT[s.stance]}: statement on AI policy`,
      detail: [s.summary, s.reasoning ?? "About the subject, not TRACE itself."].join(" "),
      quote: s.quote ?? undefined, url: s.url, sourceName: s.sourceName,
    });
  }
  return out;
}
