import { XMLParser } from "fast-xml-parser";
import type { Chamber, RollCall, VoteCast, VoteClass } from "./types.ts";

/**
 * Which votes say something about a member's view of the bill itself.
 * passage: final passage, suspension-and-pass, conference reports, concurring in the other chamber's version. Read as stated.
 * procedural: cloture, motion to proceed. Read as inferred.
 * amendment / other (motions to recommit, table, etc.): shown, never used as a signal.
 */
export function classifyVote(question: string): VoteClass {
  const q = question.toLowerCase();
  if (/recommit|table|reconsider|previous question|adjourn/.test(q)) return "other";
  if (/concur/.test(q)) return "passage";
  if (/amendment/.test(q)) return "amendment";
  if (/conference report/.test(q)) return "passage";
  if (/\bpass(age)?\b/.test(q)) return "passage";
  if (/cloture|motion to proceed/.test(q)) return "procedural";
  return "other";
}

export function normalizeCast(raw: string): VoteCast | null {
  const v = raw.trim().toLowerCase();
  if (v === "yea" || v === "aye" || v === "yes") return "Yea";
  if (v === "nay" || v === "no") return "Nay";
  if (v === "present") return "Present";
  if (v === "not voting") return "Not Voting";
  return null;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", textNodeName: "#text", parseTagValue: false });
const arr = <T,>(x: T | T[] | undefined): T[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
const text = (x: unknown): string => (typeof x === "object" && x !== null ? String((x as Record<string, unknown>)["#text"] ?? "") : String(x ?? "")).trim();

interface ParsedVote {
  chamber: Chamber;
  congress: number;
  session: number;
  rollNumber: number;
  date: string;
  question: string;
  description: string;
  result: string;
  /** House rows are keyed by bioguide; Senate rows by LIS id (map them with the roster). */
  rows: Array<{ id: string; cast: VoteCast }>;
}

/** House Clerk roll-call XML (clerk.house.gov/evs/YYYY/rollNNN.xml). */
export function parseHouseVoteXml(xml: string): ParsedVote {
  const doc = parser.parse(xml)["rollcall-vote"];
  const meta = doc["vote-metadata"];
  const rows: ParsedVote["rows"] = [];
  for (const r of arr<Record<string, unknown>>(doc["vote-data"]?.["recorded-vote"])) {
    const leg = r["legislator"] as Record<string, unknown>;
    const cast = normalizeCast(text(r["vote"]));
    const id = String(leg?.["@name-id"] ?? "");
    if (id && cast) rows.push({ id, cast });
  }
  return {
    chamber: "house",
    congress: Number(text(meta["congress"])),
    session: parseInt(text(meta["session"]), 10),
    rollNumber: Number(text(meta["rollcall-num"])),
    date: toIsoDate(text(meta["action-date"])),
    question: text(meta["vote-question"]),
    description: text(meta["vote-desc"]),
    result: text(meta["vote-result"]),
    rows,
  };
}

/** Senate LIS roll-call XML (senate.gov/legislative/LIS/roll_call_votes/...). */
export function parseSenateVoteXml(xml: string): ParsedVote {
  const doc = parser.parse(xml)["roll_call_vote"];
  const rows: ParsedVote["rows"] = [];
  for (const m of arr<Record<string, unknown>>(doc["members"]?.["member"])) {
    const cast = normalizeCast(text(m["vote_cast"]));
    const id = text(m["lis_member_id"]);
    if (id && cast) rows.push({ id, cast });
  }
  return {
    chamber: "senate",
    congress: Number(text(doc["congress"])),
    session: Number(text(doc["session"])),
    rollNumber: Number(text(doc["vote_number"])),
    date: toIsoDate(text(doc["vote_date"])),
    question: text(doc["vote_question_text"]) || text(doc["question"]),
    description: text(doc["vote_title"]) || text(doc["vote_document_text"]),
    result: text(doc["vote_result"]),
    rows,
  };
}

const MONTHS: Record<string, string> = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };

/** Accepts "11-Dec-2026", "December 11, 2026, 05:30 PM" and ISO dates. */
export function toIsoDate(raw: string): string {
  const s = raw.trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (m) return `${m[3]}-${MONTHS[m[2].toLowerCase()]}-${m[1].padStart(2, "0")}`;
  m = s.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/);
  if (m) return `${m[3]}-${MONTHS[m[1].slice(0, 3).toLowerCase()]}-${m[2].padStart(2, "0")}`;
  return s;
}

export function toRollCall(p: ParsedVote, billKey: string, url: string, lisToBioguide: Map<string, string>): RollCall {
  const positions: Record<string, VoteCast> = {};
  for (const r of p.rows) {
    const id = p.chamber === "senate" ? lisToBioguide.get(r.id) : r.id;
    if (id) positions[id] = r.cast;
  }
  return {
    id: `${p.chamber}-${p.congress}-${p.session}-${p.rollNumber}`,
    billKey,
    chamber: p.chamber,
    congress: p.congress,
    session: p.session,
    rollNumber: p.rollNumber,
    date: p.date,
    question: p.question,
    description: p.description,
    result: p.result,
    url,
    classification: classifyVote(p.question),
    positions,
  };
}
