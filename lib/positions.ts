import { billKey, billLabel, congressGovBillUrl } from "./bills.ts";
import { aiEvidenceFor } from "./ai-record.ts";
import { resolveMember } from "./members.ts";
import type {
  AiBillsFile,
  BillBreakdown,
  BillRef,
  Evidence,
  Member,
  Position,
  PositionLabel,
  Stance,
  Statement,
  StatusFile,
} from "./types.ts";

/**
 * How a position is decided (also explained on the Methodology page):
 *
 * Tier 1  Passage votes on the bill (or a tracked companion/successor). Stated. The latest one wins.
 * Tier 2  Other stated evidence about the bill: sponsoring, cosponsoring, the member's own statements about it.
 *         The most recent wins, so a later statement can override an earlier cosponsorship. Conflicts are flagged.
 * Tier 3  Inferred evidence: procedural votes, statements about the subject rather than the bill, and the
 *         member's record on related bills. Only used when there is no stated evidence. One direction gives
 *         "leans"; both directions give "mixed signals".
 *
 * Committee seats are shown as context and never set a position.
 */

const SPONSOR_SOURCE = "Congress.gov";

export interface PositionInputs {
  bill: BillBreakdown;
  roster: Member[];
  status: StatusFile;
  statements: Statement[];
  /** Past AI bills and statements. Used only as inferred, subject-scope evidence. */
  aiBills?: AiBillsFile;
}

export function trackedRefs(bill: BillBreakdown): BillRef[] {
  return [bill, ...bill.alsoTrack];
}

export function computePositions(inp: PositionInputs): Map<string, Position> {
  const evidence = new Map<string, Evidence[]>();
  const add = (bioguide: string, e: Evidence) => {
    const list = evidence.get(bioguide) ?? [];
    list.push(e);
    evidence.set(bioguide, list);
  };

  // --- Bill-scope: official sponsorship records, votes ---
  const tracked = trackedRefs(inp.bill);
  const officialSponsorship = new Set<string>();
  for (const ref of tracked) {
    const st = inp.status.bills[billKey(ref)];
    if (!st) continue;
    const label = billLabel(ref);
    for (const s of st.sponsors) {
      officialSponsorship.add(s.bioguide);
      add(s.bioguide, {
        kind: "sponsor", scope: "bill", signal: "support", basis: "stated", tier: 2,
        date: s.date ?? st.introducedDate, label: `Sponsored ${label}`,
        url: congressGovBillUrl(ref), sourceName: SPONSOR_SOURCE,
      });
    }
    for (const c of st.cosponsors) {
      officialSponsorship.add(c.bioguide);
      if (c.withdrawnDate) {
        add(c.bioguide, {
          kind: "cosponsor-withdrawn", scope: "bill", signal: null, basis: "stated", tier: 2,
          date: c.withdrawnDate, label: `Withdrew as cosponsor of ${label}`,
          detail: c.date ? `Had cosponsored on ${c.date}.` : undefined,
          url: congressGovBillUrl(ref, "cosponsors"), sourceName: SPONSOR_SOURCE,
        });
      } else {
        add(c.bioguide, {
          kind: "cosponsor", scope: "bill", signal: "support", basis: "stated", tier: 2,
          date: c.date, label: `${c.isOriginal ? "Original cosponsor" : "Cosponsor"} of ${label}`,
          url: congressGovBillUrl(ref, "cosponsors"), sourceName: SPONSOR_SOURCE,
        });
      }
    }
  }

  const trackedKeys = new Set(tracked.map(billKey));
  const relatedByKey = new Map(inp.bill.relatedBills.map((r) => [billKey(r), r]));

  for (const v of inp.status.votes) {
    const isTracked = trackedKeys.has(v.billKey);
    const related = relatedByKey.get(v.billKey);
    if (!isTracked && !related) continue;
    for (const [bioguide, cast] of Object.entries(v.positions)) {
      const voteText = `${cast} on "${v.question}"`;
      const where = `${v.chamber === "house" ? "House" : "Senate"} roll call ${v.rollNumber} (${v.congress}th Congress, session ${v.session})`;
      if (isTracked) {
        const directional = cast === "Yea" ? "support" : cast === "Nay" ? "oppose" : null;
        const counts = v.classification === "passage" || v.classification === "procedural";
        add(bioguide, {
          kind: "vote", scope: "bill",
          signal: counts ? directional : null,
          basis: v.classification === "passage" ? "stated" : "inferred",
          tier: v.classification === "passage" ? 1 : 3,
          date: v.date, label: `Voted ${voteText}`,
          detail: `${where}. ${v.description}`.trim() + (counts ? "" : " Not used as a signal on the bill."),
          url: v.url, sourceName: v.chamber === "house" ? "Office of the Clerk, U.S. House" : "U.S. Senate",
        });
      } else if (related && related.alignment !== "unclear" && v.classification === "passage" && (cast === "Yea" || cast === "Nay")) {
        const backed = cast === "Yea";
        add(bioguide, {
          kind: "related-bill", scope: "subject",
          signal: alignedSignal(backed, related.alignment),
          basis: "inferred", tier: 3, date: v.date,
          label: `Voted ${voteText} for ${billLabel(related)} (${related.title})`,
          detail: `${where}. ${related.relationship}.`,
          url: v.url, sourceName: v.chamber === "house" ? "Office of the Clerk, U.S. House" : "U.S. Senate",
        });
      }
    }
  }

  // --- Subject-scope: sponsorship of related bills ---
  for (const r of inp.bill.relatedBills) {
    if (r.alignment === "unclear") continue;
    const st = inp.status.bills[billKey(r)];
    if (!st) continue;
    for (const s of [...st.sponsors, ...st.cosponsors.filter((c) => !c.withdrawnDate)]) {
      add(s.bioguide, {
        kind: "related-bill", scope: "subject",
        signal: alignedSignal(true, r.alignment), basis: "inferred", tier: 3,
        date: s.date, label: `${st.sponsors.includes(s) ? "Sponsored" : "Cosponsored"} ${billLabel(r)} (${r.title})`,
        detail: r.relationship + ".",
        url: congressGovBillUrl(r, st.sponsors.includes(s) ? undefined : "cosponsors"), sourceName: SPONSOR_SOURCE,
      });
    }
  }

  // --- Sponsors named in the breakdown, until Congress.gov records exist ---
  for (const ref of inp.bill.introducedBy) {
    const m = resolveMember(ref, inp.roster);
    if (!m || officialSponsorship.has(m.bioguide)) continue;
    const src = inp.bill.sources[0];
    add(m.bioguide, {
      kind: "sponsor", scope: "bill", signal: "support", basis: "stated", tier: 2,
      date: inp.bill.introducedDate,
      label: ref.role === "sponsor" ? `Introduced ${billLabel(inp.bill)}` : `Introduced ${billLabel(inp.bill)} with the sponsor`,
      detail: "From the sponsors' announcement. Replaced by the official Congress.gov record once ingested.",
      url: src?.url ?? congressGovBillUrl(inp.bill), sourceName: src?.label ?? SPONSOR_SOURCE,
    });
  }

  // --- Curated statements ---
  for (const s of inp.statements) {
    const m = resolveMember(s.member, inp.roster);
    if (!m) continue;
    const onBill = s.scope === "bill";
    const basis = onBill ? s.basis : "inferred";
    add(m.bioguide, {
      kind: "statement", scope: s.scope, signal: s.stance, basis,
      tier: basis === "stated" ? 2 : 3,
      date: s.date,
      label: statementLabel(s),
      detail: [s.summary, basis === "inferred" ? (s.reasoning ?? (onBill ? "" : "About the subject, not the bill itself.")) : ""].filter(Boolean).join(" "),
      quote: s.quote, url: s.url, sourceName: s.sourceName, checkedOn: s.checkedOn,
    });
  }

  // --- Past AI bills and statements (inferred, subject-scope) ---
  const skipIds = new Set(
    inp.bill.relatedBills.filter((r) => inp.status.bills[billKey(r)]).map((r) => billKey(r)),
  );
  const skipUrls = new Set(inp.statements.map((s) => s.url));

  // --- Resolve ---
  const out = new Map<string, Position>();
  for (const m of inp.roster) {
    if (inp.aiBills) for (const e of aiEvidenceFor(m, inp.aiBills, skipIds, skipUrls)) add(m.bioguide, e);
    const ev = (evidence.get(m.bioguide) ?? []).sort(byDateDesc);
    out.set(m.bioguide, { ...decide(ev), bioguide: m.bioguide, evidence: ev, relevantCommittees: relevantSeats(m, inp.bill) });
  }
  return out;
}

function alignedSignal(backed: boolean, alignment: "same" | "opposite"): Stance {
  return backed === (alignment === "same") ? "support" : "oppose";
}

function statementLabel(s: Statement): string {
  const kind = { statement: "Statement", "press-release": "Press release", "floor-speech": "Floor speech", "social-post": "Social media post", interview: "Interview", letter: "Letter", hearing: "Hearing remarks", "news-report": "Reported remarks" }[s.type];
  return `${kind}${s.scope === "subject" ? " on the subject" : ""}`;
}

function byDateDesc(a: Evidence, b: Evidence): number {
  return (b.date ?? "").localeCompare(a.date ?? "");
}

export function decide(ev: Evidence[]): Pick<Position, "label" | "stance" | "basis" | "conflicting" | "deciding"> {
  const directional = ev.filter((e) => e.signal !== null);
  const latest = (list: Evidence[]) => [...list].sort(byDateDesc)[0];

  const tier1 = directional.filter((e) => e.tier === 1);
  const tier2 = directional.filter((e) => e.tier === 2);
  const stated = [...tier1, ...tier2];
  if (stated.length) {
    const deciding = tier1.length ? latest(tier1) : latest(tier2);
    const conflicting = new Set(stated.map((e) => e.signal)).size > 1;
    const label: PositionLabel = deciding.signal === "support" ? "supports" : deciding.signal === "oppose" ? "opposes" : "undecided";
    return { label, stance: deciding.signal, basis: "stated", conflicting, deciding };
  }

  const inferred = directional.filter((e) => e.tier === 3 && e.signal !== "undecided");
  if (inferred.length) {
    const signals = new Set(inferred.map((e) => e.signal));
    if (signals.size > 1) return { label: "mixed-signals", stance: null, basis: "inferred", conflicting: true, deciding: null };
    const deciding = latest(inferred);
    return {
      label: deciding.signal === "support" ? "leans-support" : "leans-oppose",
      stance: deciding.signal, basis: "inferred", conflicting: false, deciding,
    };
  }
  return { label: "no-position", stance: null, basis: null, conflicting: false, deciding: null };
}

function relevantSeats(m: Member, bill: BillBreakdown): Position["relevantCommittees"] {
  const out: Position["relevantCommittees"] = [];
  for (const rc of bill.relevantCommittees) {
    if (rc.chamber !== m.chamber) continue;
    for (const c of m.committees) {
      if (c.name.toLowerCase().includes(rc.nameIncludes.toLowerCase())) out.push({ ...c, reason: rc.reason });
    }
  }
  return out;
}

export const LABEL_TEXT: Record<PositionLabel, string> = {
  supports: "Supports",
  opposes: "Opposes",
  undecided: "Undecided or mixed",
  "leans-support": "Leans support",
  "leans-oppose": "Leans oppose",
  "mixed-signals": "Mixed signals",
  "no-position": "No position found",
};

export const LABEL_ORDER: PositionLabel[] = ["supports", "leans-support", "undecided", "mixed-signals", "leans-oppose", "opposes", "no-position"];
