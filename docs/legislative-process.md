# How a bill becomes law

The path every bill takes through Congress, and where TRACE Act (H.R. 11301) is now. Generated from `lib/process.ts` by `npm run docs:process`; the site shows the same content at `/process`.

## Where H.R. 11301 is now: In committee

Referred to House Committee on Energy and Commerce. No hearing, markup or committee vote recorded yet (per the bill breakdown as of Dec 11, 2026; refreshed once Congress.gov data is loaded). The 119th Congress ends Jan 3, 2027; any step not finished by then means reintroducing the bill in the next Congress.

## The steps

### 1. Introduction and referral (done)

A member introduces the bill, which gets a number for this Congress and is referred to the House committee or committees with jurisdiction over what it covers.

- Other members can sign on as cosponsors at introduction or later.
- Referral is not a promise of action. Committees take up only some of the bills referred to them, and the chair decides which.
_Source: [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html)_

### 2. Committee hearing and markup (H.R. 11301 is here)

If the chair takes the bill up, the committee may hold a hearing and then a markup.

- Hearings let the committee hear the case for and against the proposal from witnesses it selects.
- At markup, members offer and vote on amendments. The full committee then votes, by majority, on whether to report the bill to the floor. Subcommittees cannot report bills.
_Source: [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html)_

### 3. House floor

The majority leadership decides which bills reach the floor and how. There are two main routes.

- Suspension of the rules: used for most bills. Debate is limited to 40 minutes, no floor amendments are allowed, and passage needs two-thirds of members voting.
- A special rule: the Rules Committee, which generally works as an arm of the majority leadership, reports a resolution setting the terms of debate and which amendments may be offered. The House adopts the rule by majority vote, then passes the bill by simple majority.
- Just before final passage under a rule, the minority usually offers a motion to recommit.
_Source: [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html); [Congressional Research Service](https://www.everycrsreport.com/reports/98-314.html)_

### 4. Senate

The Senate takes up either the House-passed bill or its own companion bill, usually after its own committee acts.

- Most bills come up by unanimous consent (no senator objects) or on a motion to proceed, usually offered by the majority leader.
- No rule lets a simple majority end debate on most bills, so senators can filibuster. Ending debate takes cloture, usually three-fifths of the Senate (60 senators).
- Final passage itself needs a simple majority.
_Source: [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html)_

### 5. Agreeing on one text

Both chambers must pass exactly the same text before it can go to the President.

- Amendment exchange ("ping-pong"): the chambers send amended versions back and forth until one accepts the other's.
- Conference: negotiators from both chambers write a compromise in a conference report, which cannot be amended and must be approved by both chambers.
_Source: [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html)_

### 6. The President

The President has 10 days, Sundays excepted, to sign or veto the bill.

- If the President signs it, or does nothing while Congress is in session, it becomes law.
- If Congress has adjourned and the bill cannot be returned, doing nothing is a pocket veto and the bill does not become law.
- Congress can override a veto with two-thirds of those voting in each chamber, voting separately. Overrides are rare.
_Source: [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html); [Congressional Research Service](https://www.everycrsreport.com/reports/IN11569.html)_

## Also worth knowing

### Bills die at the end of a Congress

A bill has to be passed in the same two-year Congress in which it was introduced. One that is not expires and is not taken up by the next Congress. To keep going it has to be introduced again, under a new number, and start over.
_Source: [Library of Congress](https://blogs.loc.gov/law/2020/12/tip-of-the-congressional-iceberg-redux/); [Congressional Research Service](https://www.everycrsreport.com/reports/R42843.html)_

### Riding on another bill

A bill's text can also become law as a provision of a larger, must-pass bill such as the annual National Defense Authorization Act, instead of on its own. Gottheimer's No DeepSeek on Government Devices Act was enacted this way, through the FY26 NDAA. When that happens the original bill never passes, so its own page shows it stalled even though its policy became law.
_Source: [Trace research dossier on the TRACE Act sponsors (11 Dec 2026)](https://github.com/FTFNAnalytics/trace/blob/main/gottheimer-moolenaar-trace-act-dossier-2026-12-11.md)_

### Companion bills

The same proposal can be introduced separately in each chamber. A Senate companion has its own number, cosponsors and committee path. The tracker follows one once it is listed under alsoTrack in data/bill.json.

## Sources

- [Congressional Research Service, Introduction to the Legislative Process in the U.S. Congress (R42843, updated 19 Nov 2025)](https://www.everycrsreport.com/reports/R42843.html)
- [Congressional Research Service, Suspension of the Rules in the House: Principal Features (98-314)](https://www.everycrsreport.com/reports/98-314.html)
- [Library of Congress, In Custodia Legis: Tip of the Congressional Iceberg Redux (30 Dec 2020)](https://blogs.loc.gov/law/2020/12/tip-of-the-congressional-iceberg-redux/)
- [Trace research dossier on the TRACE Act sponsors (11 Dec 2026)](https://github.com/FTFNAnalytics/trace/blob/main/gottheimer-moolenaar-trace-act-dossier-2026-12-11.md)
- [Congressional Research Service, Bill Presentment and the Pocket Veto at the Conclusion of a Congress (IN11569)](https://www.everycrsreport.com/reports/IN11569.html)
