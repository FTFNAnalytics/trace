# TRACE Act research

Research dossier on Rep. Josh Gottheimer (D-NJ-5) and Rep. John Moolenaar (R-MI-2), sponsors of the TRACE Act (H.R. 11301, introduced 9 December 2026): who they are, who funds them, what they support, and why they brought the bill.

## Contents

- [Gottheimer and Moolenaar — TRACE Act dossier (2026-12-11)](gottheimer-moolenaar-trace-act-dossier-2026-12-11.md)

## Next checkable events

- House Energy and Commerce markup, if scheduled
- Q4 2026 lobbying disclosures, due 20 January 2027 — the first filings that can show who lobbied on the bill

## Tracker app

A Next.js site that tracks the bill and where every House member and senator stands on it, with a source for every position.

- **The bill** (`/`): what it would do, its progress, House and Senate tallies, related bills.
- **Members** (`/members`): every member, filterable by chamber, party, state, position, stated or inferred, and seats on relevant committees.
- **Member pages** (`/members/<bioguide id>`): the position, every piece of evidence with its date and source link, their record on the subject, and committee seats.
- **Past AI bills** (`/ai-bills`): 26 bills on adversary AI, export controls and chips, open-weight models, cloud customer checks and preempting state AI laws, with who sponsored, cosponsored, voted for or against, or spoke on each, and a source for every row.
- **Records by side** (`/camps`): the same records grouped by member, by whether they point toward limits like TRACE's, toward open access, both ways, or neither. A record, not a prediction.
- **Money** (`/money`): AI super PACs and nonprofits and their funders, AI company PACs, and AI executives' giving; then, for members with an AI record, their campaign totals, AI-industry money, outside spending and other top funders. Direct, employee, bundled and outside money are labelled separately, each with cycle and source.
- **How a bill becomes law** (`/process`, also `docs/legislative-process.md`).
- **How positions are labelled** (`/methodology`).

### Data

| File | What it holds | How it's updated |
| --- | --- | --- |
| `data/bill.json` | The bill breakdown from the dossier: provisions, sponsors, referral, relevant committees, related bills, bills to also track (Senate companion, a reintroduced successor) | By hand |
| `data/statements.json` | Members' public statements. Each needs an https source link; an inferred one needs its reasoning | By hand, then `npm run check:data` |
| `data/members.json` | All sitting members and committee seats (public-domain congress-legislators data) | `npm run ingest:members` |
| `data/ai-bills.json` | Past AI bills, who did what on each, and members' statements on AI model access, compiled 11 Dec 2026. Whether each bill points the same way as TRACE is our reading, with the reason given | By hand, then `npm run check:data` |
| `data/money.json` | AI-industry groups (funders, totals, recipients) and per-member funding, compiled 11 Dec 2026 from FEC pages and trackers built on FEC filings | By hand, then `npm run check:data`. `npm run ingest:money` (needs `FEC_API_KEY`, free at https://api.data.gov/signup/) adds each member's top employers, top PACs and outside spending from the FEC and keeps hand-entered rows |
| `data/bill-status.json` | Bill actions, sponsors, cosponsors, committees, and roll calls for the bill and related bills | `npm run ingest:bill` (needs `CONGRESS_API_KEY`, free at https://api.congress.gov/sign-up/) |

### Positions

- **Stated**: passage votes, sponsorship, cosponsorship, and the member's own statements about the bill.
- **Inferred**: cloture or motion-to-proceed votes, statements about the subject rather than the bill, and the member's record on related bills and on the past AI bills in `data/ai-bills.json` marked as pointing the same or opposite way.
- Money is never used to set a position. It shows who funds a member, not how they will vote.
- Party and committee seats are never used to set a position. Full rules are in `lib/positions.ts` and on the methodology page.

### Run it

```
npm install
cp .env.example .env   # add CONGRESS_API_KEY
npm run ingest
npm run dev
```

`npm test` runs the unit tests; `npm run check:data` validates the hand-edited files. On Vercel, `vercel.json` refreshes the data on each build and keeps the committed files if a source is unreachable.
