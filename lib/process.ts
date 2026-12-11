import type { Chamber } from "./types.ts";

// How a bill moves through Congress. Shown on /process and written to docs/legislative-process.md.
// Every claim here should rest on one of SOURCES; add a source before adding a claim.

export const SOURCES = {
  crs: {
    label: "Congressional Research Service, Introduction to the Legislative Process in the U.S. Congress (R42843, updated 19 Nov 2025)",
    url: "https://www.everycrsreport.com/reports/R42843.html",
  },
  crsSuspension: {
    label: "Congressional Research Service, Suspension of the Rules in the House: Principal Features (98-314)",
    url: "https://www.everycrsreport.com/reports/98-314.html",
  },
  loc: {
    label: "Library of Congress, In Custodia Legis: Tip of the Congressional Iceberg Redux (30 Dec 2020)",
    url: "https://blogs.loc.gov/law/2020/12/tip-of-the-congressional-iceberg-redux/",
  },
  dossier: {
    label: "Trace research dossier on the TRACE Act sponsors (11 Dec 2026)",
    url: "https://github.com/FTFNAnalytics/trace/blob/main/gottheimer-moolenaar-trace-act-dossier-2026-12-11.md",
  },
  crsPocket: {
    label: "Congressional Research Service, Bill Presentment and the Pocket Veto at the Conclusion of a Congress (IN11569)",
    url: "https://www.everycrsreport.com/reports/IN11569.html",
  },
} as const;
export type SourceId = keyof typeof SOURCES;

export interface ProcessStep {
  id: string;
  /** Which tracker stage (lib/summary.ts stages) this step corresponds to, if any. */
  stageKey?: "introduced" | "committee" | "origin" | "other" | "president" | "law";
  title: string;
  what: string;
  points: string[];
  sources: SourceId[];
}

const HOUSE_FLOOR = (stageKey: ProcessStep["stageKey"]): ProcessStep => ({
  id: "house-floor",
  stageKey,
  title: "House floor",
  what: "The majority leadership decides which bills reach the floor and how. There are two main routes.",
  points: [
    "Suspension of the rules: used for most bills. Debate is limited to 40 minutes, no floor amendments are allowed, and passage needs two-thirds of members voting.",
    "A special rule: the Rules Committee, which generally works as an arm of the majority leadership, reports a resolution setting the terms of debate and which amendments may be offered. The House adopts the rule by majority vote, then passes the bill by simple majority.",
    "Just before final passage under a rule, the minority usually offers a motion to recommit.",
  ],
  sources: ["crs", "crsSuspension"],
});

const SENATE_FLOOR = (stageKey: ProcessStep["stageKey"]): ProcessStep => ({
  id: "senate-floor",
  stageKey,
  title: "Senate",
  what: "The Senate takes up either the House-passed bill or its own companion bill, usually after its own committee acts.",
  points: [
    "Most bills come up by unanimous consent (no senator objects) or on a motion to proceed, usually offered by the majority leader.",
    "No rule lets a simple majority end debate on most bills, so senators can filibuster. Ending debate takes cloture, usually three-fifths of the Senate (60 senators).",
    "Final passage itself needs a simple majority.",
  ],
  sources: ["crs"],
});

export function processSteps(origin: Chamber): ProcessStep[] {
  const originChamber = origin === "house" ? "House" : "Senate";
  return [
    {
      id: "introduction",
      stageKey: "introduced",
      title: "Introduction and referral",
      what: `A member introduces the bill, which gets a number for this Congress and is referred to the ${originChamber} committee or committees with jurisdiction over what it covers.`,
      points: [
        "Other members can sign on as cosponsors at introduction or later.",
        "Referral is not a promise of action. Committees take up only some of the bills referred to them, and the chair decides which.",
      ],
      sources: ["crs"],
    },
    {
      id: "committee",
      stageKey: "committee",
      title: "Committee hearing and markup",
      what: "If the chair takes the bill up, the committee may hold a hearing and then a markup.",
      points: [
        "Hearings let the committee hear the case for and against the proposal from witnesses it selects.",
        "At markup, members offer and vote on amendments. The full committee then votes, by majority, on whether to report the bill to the floor. Subcommittees cannot report bills.",
      ],
      sources: ["crs"],
    },
    origin === "house" ? HOUSE_FLOOR("origin") : SENATE_FLOOR("origin"),
    origin === "house" ? SENATE_FLOOR("other") : HOUSE_FLOOR("other"),
    {
      id: "differences",
      title: "Agreeing on one text",
      what: "Both chambers must pass exactly the same text before it can go to the President.",
      points: [
        "Amendment exchange (\"ping-pong\"): the chambers send amended versions back and forth until one accepts the other's.",
        "Conference: negotiators from both chambers write a compromise in a conference report, which cannot be amended and must be approved by both chambers.",
      ],
      sources: ["crs"],
    },
    {
      id: "president",
      stageKey: "president",
      title: "The President",
      what: "The President has 10 days, Sundays excepted, to sign or veto the bill.",
      points: [
        "If the President signs it, or does nothing while Congress is in session, it becomes law.",
        "If Congress has adjourned and the bill cannot be returned, doing nothing is a pocket veto and the bill does not become law.",
        "Congress can override a veto with two-thirds of those voting in each chamber, voting separately. Overrides are rare.",
      ],
      sources: ["crs", "crsPocket"],
    },
  ];
}

export const ALSO_KNOW: Array<{ id: string; title: string; text: string; sources: SourceId[] }> = [
  {
    id: "end-of-congress",
    title: "Bills die at the end of a Congress",
    text: "A bill has to be passed in the same two-year Congress in which it was introduced. One that is not expires and is not taken up by the next Congress. To keep going it has to be introduced again, under a new number, and start over.",
    sources: ["loc", "crs"],
  },
  {
    id: "vehicles",
    title: "Riding on another bill",
    text: "A bill's text can also become law as a provision of a larger, must-pass bill such as the annual National Defense Authorization Act, instead of on its own. Gottheimer's No DeepSeek on Government Devices Act was enacted this way, through the FY26 NDAA. When that happens the original bill never passes, so its own page shows it stalled even though its policy became law.",
    sources: ["dossier"],
  },
  {
    id: "companions",
    title: "Companion bills",
    text: "The same proposal can be introduced separately in each chamber. A Senate companion has its own number, cosponsors and committee path. The tracker follows one once it is listed under alsoTrack in data/bill.json.",
    sources: [],
  },
];

export interface WhereNow {
  /** The step the bill is currently at: the first stage not yet done. */
  currentStepId: string;
  doneStepIds: string[];
  headline: string;
  detail: string;
}

/** Reads the tracker stages (lib/summary.ts) onto the process steps. */
export function whereNow(
  steps: ProcessStep[],
  stageDone: Record<string, { done: boolean; date?: string }>,
  ctx: { referredTo: string[]; statusLoaded: boolean; asOf: string; congress: number; congressEnds: string },
): WhereNow {
  const done = steps.filter((s) => s.stageKey && stageDone[s.stageKey]?.done);
  // "law" done means everything is done.
  if (stageDone.law?.done) {
    return { currentStepId: "", doneStepIds: steps.map((s) => s.id), headline: "Enacted", detail: "The bill has become law." };
  }
  const current = steps.find((s) => !(s.stageKey && stageDone[s.stageKey]?.done)) ?? steps[steps.length - 1];
  const doneIds = steps.slice(0, steps.indexOf(current)).map((s) => s.id);
  const basis = ctx.statusLoaded ? `per Congress.gov as of ${ctx.asOf}` : `per the bill breakdown as of ${ctx.asOf}; refreshed once Congress.gov data is loaded`;
  let headline = `At: ${current.title}`;
  let detail = `Last completed step: ${done.length ? done[done.length - 1].title : "none"} (${basis}).`;
  if (current.id === "committee") {
    headline = "In committee";
    detail = `Referred to ${ctx.referredTo.join(" and ")}. No hearing, markup or committee vote recorded yet (${basis}).`;
  }
  detail += ` The ${ctx.congress}th Congress ends ${ctx.congressEnds}; any step not finished by then means reintroducing the bill in the next Congress.`;
  return { currentStepId: current.id, doneStepIds: doneIds, headline, detail };
}
