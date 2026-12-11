// Shared data shapes. Everything shown in the app is built from these.

export type Chamber = "house" | "senate";
export type BillType = "hr" | "s" | "hjres" | "sjres" | "hconres" | "sconres" | "hres" | "sres";

/** A member's signal on the bill. "undecided" covers mixed or explicitly undecided statements. */
export type Stance = "support" | "oppose" | "undecided";

/**
 * stated: the member did or said it on the record about this bill (sponsorship, a passage vote, a statement about the bill).
 * inferred: we are reading their likely view from something else (a procedural vote, a related bill, a statement on the subject).
 */
export type Basis = "stated" | "inferred";

export type PositionLabel =
  | "supports"
  | "opposes"
  | "undecided"
  | "leans-support"
  | "leans-oppose"
  | "mixed-signals"
  | "no-position";

export interface BillRef {
  congress: number;
  type: BillType;
  number: string;
}

export interface SourceLink {
  label: string;
  url: string;
  note?: string;
}

export interface MemberRef {
  /** Preferred. Bioguide ID, e.g. as listed on bioguide.congress.gov. */
  bioguide?: string;
  name: string;
  chamber: Chamber;
  state: string;
  /** House only; 0 for at-large seats. */
  district?: number | null;
  party?: "D" | "R" | "I";
}

export interface CommitteeRole {
  code: string;
  name: string;
  /** Set for subcommittees: the full committee's code. */
  parentCode?: string;
  title?: string;
  rank?: number;
  side?: "majority" | "minority";
}

export interface Member {
  bioguide: string;
  lis?: string;
  name: string;
  firstName: string;
  lastName: string;
  party: "D" | "R" | "I";
  partyName: string;
  chamber: Chamber;
  state: string;
  district: number | null;
  website?: string;
  committees: CommitteeRole[];
  /** True when the roster has not been ingested and this entry comes from the bill breakdown. */
  provisional?: boolean;
}

export interface RosterFile {
  retrievedAt: string | null;
  source: SourceLink | null;
  members: Member[];
}

export interface TrackedBill extends BillRef {
  relationship: "companion" | "successor";
  note?: string;
}

export interface RelatedBill extends BillRef {
  title: string;
  /** same: backing that bill points toward backing this one. opposite: it points the other way. unclear: shown, but not used as a signal. */
  alignment: "same" | "opposite" | "unclear";
  relationship: string;
  note?: string;
  source?: SourceLink;
}

/** Bills known only by name (no number yet). Shown for context, never used as a signal. */
export interface UnnumberedRelatedBill {
  title: string;
  relationship: string;
  note?: string;
}

export interface RelevantCommittee {
  chamber: Chamber;
  /** Matched against committee names, case-insensitive substring. */
  nameIncludes: string;
  reason: string;
}

export interface BillBreakdown extends BillRef {
  title: string;
  shortTitle: string;
  introducedDate: string;
  originChamber: Chamber;
  summary: string;
  introducedBy: Array<MemberRef & { role: "sponsor" | "introduced-with" }>;
  referredTo: string[];
  relevantCommittees: RelevantCommittee[];
  provisions: Array<{ heading: string; points: string[] }>;
  statusNotes: string[];
  topics: string[];
  alsoTrack: TrackedBill[];
  relatedBills: RelatedBill[];
  unnumberedRelatedBills: UnnumberedRelatedBill[];
  sources: SourceLink[];
  /** Reactions from groups, companies and governments outside Congress. Never used for member positions. */
  outsideReactions?: OutsideReaction[];
  breakdownSource: { repo: string; path: string; commit: string };
}

export interface RecordedVoteRef {
  chamber: Chamber;
  congress: number;
  session: number;
  rollNumber: number;
  date: string;
  url: string;
}

export interface BillAction {
  date: string;
  text: string;
  chamber?: Chamber | null;
  recordedVotes: RecordedVoteRef[];
}

export interface Sponsorship {
  bioguide: string;
  fullName: string;
  date: string | null;
  isOriginal?: boolean;
  withdrawnDate?: string | null;
}

export interface BillStatus extends BillRef {
  title: string | null;
  introducedDate: string | null;
  latestAction: { date: string; text: string } | null;
  actions: BillAction[];
  sponsors: Sponsorship[];
  cosponsors: Sponsorship[];
  committees: Array<{ name: string; chamber: Chamber | null }>;
  url: string;
}

export type VoteCast = "Yea" | "Nay" | "Present" | "Not Voting";
export type VoteClass = "passage" | "procedural" | "amendment" | "other";

export interface RollCall {
  id: string;
  billKey: string;
  chamber: Chamber;
  congress: number;
  session: number;
  rollNumber: number;
  date: string;
  question: string;
  description: string;
  result: string;
  url: string;
  classification: VoteClass;
  /** Keyed by bioguide. */
  positions: Record<string, VoteCast>;
}

export interface StatusFile {
  retrievedAt: string | null;
  source: SourceLink | null;
  bills: Record<string, BillStatus>;
  votes: RollCall[];
}

export interface Statement {
  id: string;
  member: MemberRef;
  date: string;
  type: "statement" | "press-release" | "floor-speech" | "social-post" | "interview" | "letter" | "hearing" | "news-report";
  /** bill: about this bill (or a tracked companion/successor). subject: about the topic, not the bill itself. */
  scope: "bill" | "subject";
  stance: Stance;
  /** stated: the member's own words carry this stance. inferred: we read the stance from what they said; reasoning is required. */
  basis: Basis;
  reasoning?: string;
  quote?: string;
  summary: string;
  url: string;
  sourceName: string;
  /** Date someone last opened the source and confirmed the quote/summary. null = not re-checked. */
  checkedOn: string | null;
  note?: string;
}

export interface StatementsFile {
  statements: Statement[];
}

export type EvidenceKind = "sponsor" | "cosponsor" | "cosponsor-withdrawn" | "vote" | "statement" | "related-bill";

export interface Evidence {
  kind: EvidenceKind;
  scope: "bill" | "subject";
  signal: Stance | null;
  basis: Basis;
  /** Passage votes outrank everything; then the most recent stated evidence. */
  tier: 1 | 2 | 3;
  date: string | null;
  label: string;
  detail?: string;
  quote?: string;
  url: string;
  sourceName: string;
  checkedOn?: string | null;
}

export interface Position {
  bioguide: string;
  label: PositionLabel;
  stance: Stance | null;
  basis: Basis | null;
  conflicting: boolean;
  /** The evidence that set the label, if any. */
  deciding: Evidence | null;
  evidence: Evidence[];
  relevantCommittees: Array<CommitteeRole & { reason: string }>;
}

// ---- Past AI bills (data/ai-bills.json) ----

/** What a member did on a past AI bill. */
export type AiRole = "sponsor" | "cosponsor" | "supporter" | "opponent" | "voted-yea" | "voted-nay";

/** How a past bill relates to TRACE-style restrictions. same: backing it points the same way as backing TRACE. */
export type AiAlignment = "same" | "opposite" | "unclear";

export interface AiBillMember {
  member: MemberRef;
  role: AiRole;
  basis: Basis;
  date: string | null;
  quote: string | null;
  summary: string;
  url: string;
  sourceName: string;
  reasoning: string | null;
}

export interface AiBill {
  id: string;
  congress: number | null;
  type: BillType | null;
  number: string | null;
  title: string;
  introducedDate: string | null;
  summary: string;
  status: string;
  alignment: AiAlignment;
  alignmentReason: string;
  sources: SourceLink[];
  members: AiBillMember[];
}

/** favours-restriction: favours limits on access to AI models or chips like TRACE's. defends-open: defends open access or opposes such limits. */
export type AiLeaning = "favours-restriction" | "defends-open" | "mixed";

export interface AiStatement {
  id: string;
  member: MemberRef;
  stance: AiLeaning;
  scope: "bill" | "subject";
  type: string;
  date: string | null;
  quote: string | null;
  summary: string;
  url: string;
  sourceName: string;
  basis: Basis;
  reasoning: string | null;
}

export interface AiBillsFile {
  compiledOn: string;
  note: string;
  bills: AiBill[];
  statements: AiStatement[];
  notFound: string[];
}

// ---- Money (data/money.json) ----

export type MoneyType =
  | "direct"
  | "direct-pac"
  | "employee-aggregate"
  | "industry-aggregate"
  | "bundled"
  | "outside-for"
  | "outside-against";

export interface MoneyFigure {
  label: string;
  amount: number | null;
  cycle?: string;
  asOf?: string;
  note?: string | null;
  url: string;
  source: string;
}

export interface MoneyFunder {
  name: string;
  amount: number | null;
  note?: string | null;
  url: string;
  source: string;
}

export interface MoneyRecipient {
  member: string;
  chamber: Chamber | null;
  state: string | null;
  district?: number | null;
  party?: string | null;
  type: MoneyType;
  amount: number | null;
  cycle?: string;
  asOf?: string;
  note?: string | null;
  url: string;
  source: string;
}

export interface MoneyGroup {
  name: string;
  kind: "super-pac" | "dark-money" | "company-pac" | "other";
  side: string;
  funders: MoneyFunder[];
  totals: MoneyFigure[];
  recipients: MoneyRecipient[];
}

export interface MoneyRow {
  name: string;
  amount: number | null;
  type: MoneyType;
  cycle?: string;
  note?: string | null;
  url: string;
  source: string;
}

export interface MemberMoney {
  member: MemberRef;
  committee: string | null;
  cycle: string | null;
  totals: MoneyFigure[];
  topIndustries: MoneyRow[];
  topContributors: MoneyRow[];
  topPacs: MoneyRow[];
  aiMoney: MoneyRow[];
  outside: MoneyRow[];
  gaps: string;
}

export interface MoneyFile {
  compiledOn: string;
  caveats: string[];
  groups: MoneyGroup[];
  members: MemberMoney[];
  notFound: string[];
}

export interface OutsideReaction {
  who: string;
  role: string;
  stance: "supportive" | "critical" | "engaged" | "analytical";
  quote: string | null;
  summary: string;
  date: string;
  url: string;
  sourceName: string;
}
