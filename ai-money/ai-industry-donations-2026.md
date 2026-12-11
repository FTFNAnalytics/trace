# AI-industry money in Congress, 2025–26 cycle

Who in Congress received money from Anthropic and the other major AI players — company PACs, employees, and the super PAC networks — computed from FEC bulk data retrieved 11 December 2026, plus the FEC-filing compilations cited below.

Three different kinds of money are kept separate throughout, because they mean different things:

1. **Company PACs** — employee-funded corporate PACs giving directly to candidates (max $5,000 per election). This is the closest thing to "the company gave," though the funds come from employees/shareholders, not the treasury.
2. **Employees' personal donations** — itemized gifts (over $200) from people who listed the company as employer. Personal money, not company money; a pattern across many employees is still informative.
3. **Super PAC independent expenditures** — outside spending for/against candidates. The candidate does not receive this money and cannot coordinate with it.

Scope: the 2025–26 election cycle (FEC 2026 cycle), House and Senate candidates' principal campaign committees. "Major players" here: Anthropic, OpenAI, Google (Alphabet), Microsoft, Meta, Amazon, Nvidia, xAI, Palantir, and Apple. Full recipient tables are in [data/](data/) as CSVs.

## Headline findings

- **348 House/Senate candidates received money from at least one AI-company PAC** in the 2026 cycle, totalling **$2,751,634** across the seven PACs that gave (Anthropic, Google, Microsoft, Meta, Amazon, Palantir; Nvidia's PAC gave nothing yet). OpenAI, xAI, and Apple have no corporate PAC.
- **AnthroPAC is new and bipartisan**: registered April 2026, it gave **$195,750 to 81 candidates** between 29 June and 30 September 2026 — $101,500 to Republicans, $94,250 to Democrats (counting Sen. James Risch, whose FEC candidate record lists party as unknown, as the Republican he is). Typical check: $3,500. **Neither TRACE sponsor received AnthroPAC money.**
- **The TRACE sponsors' PAC receipts from AI companies are small and lopsided**: Gottheimer received $9,500 total (Google $4,500, Microsoft $2,500, Meta $1,500, Amazon $1,000); Moolenaar received $1,000 (Amazon only).
- **Employees gave far more than the PACs, and far more one-sidedly**: itemized personal donations from employees of the ten companies (plus GitHub, counted separately) total **$11,679,136 to 803 House/Senate candidates**. Anthropic employees alone gave **$3,490,173 to 206 candidates** — the largest employee pool of any AI company, from roughly 217 donors — 83% of it to Democrats, concentrated on pro-regulation challengers (Alex Bores $263,000, Scott Wiener $203,799, Manny Rutinel $191,862). Company PACs, by contrast, split near-evenly between the parties.
- **The real money is outside**: AI super PAC networks spent **$76.2M** in independent expenditures across 73 candidates in the 2026 cycle (WhoVotedWhy compilation of FEC Schedule E, as of 17 Nov 2026). Neither Gottheimer nor Moolenaar was among the 73 candidates targeted for or against.

## 1. Company PACs

Computed from FEC bulk file `pas226` (committee-to-candidate contributions, transaction type 24K, memo entries excluded, recipient restricted to each candidate's principal campaign committee via the FEC candidate-committee linkage file), retrieved 11 Dec 2026. Latest contribution dates in the file run to Sep–Oct 2026 by PAC (Amazon 9 Oct; Anthropic and Microsoft 30 Sep; Meta 31 Aug; Google 28 Aug; Palantir 25 Aug), so post-October PAC checks are not yet in these totals.

| PAC | FEC ID | Total to H/S candidates | Recipients | Party split (R / D / other) |
|---|---|---|---|---|
| Amazon PAC | C00360354 | $880,000 | 218 | $472,000 / $405,500 / $2,500 |
| Google LLC NetPAC | C00428623 | $862,384 | 222 | $470,000 / $382,384 / $10,000 |
| Microsoft MSVPAC | C00227546 | $537,000 | 150 | $295,500 / $241,500 |
| Meta Platforms PAC | C00502906 | $227,000 | 90 | $113,500 / $112,000 / $1,500 |
| Anthropic PBC PAC (AnthroPAC) | C00946111 | $195,750 | 81 | $101,500 / $94,250 |
| Palantir Technologies PAC | C00498691 | $49,500 | 16 | $40,000 / $9,500 |
| Nvidia NVPAC | C00960070 | $0 | 0 | — |

Party splits use the FEC candidate master's party field; Sen. James Risch (R-ID) is filed as "UNK" and counted as Republican above; Rep. Kevin Kiley (I-CA) is the "other" recipient for Google ($10,000) and Meta ($1,500).

Notes by company:

- **Anthropic (AnthroPAC, C00946111)** — registered 3 April 2026; receipts $372,308 through 31 Aug 2026 (FEC committee summary). All 81 candidate contributions in the bulk file fall between 29 June and 30 September 2026, matching independent compilations of the same file. Largest recipient: Sen. James Risch, $5,000 (four contributions). A bloc of $3,500 checks went to, among others, Jay Obernolte, Bill Huizenga, Patty Murray, Guy Reschenthaler, Robert Wittman, Katherine Clark, Ted Lieu, Ben Ray Luján, Jack Reed, and Chuck Schumer. Full list: [data/pac-anthropic-2026.csv](data/pac-anthropic-2026.csv).
- **Google (NetPAC, C00428623)** — the joint-largest AI PAC by recipients (222). Largest: Sen. John Cornyn, $12,500. Gottheimer: $4,500 in three contributions.
- **Microsoft (MSVPAC, C00227546)** — $537,000 to 150 candidates. Ten candidates received the $10,000 cycle maximum (two elections × $5,000), including Energy and Commerce Chair Frank Pallone and Homeland Security Chair Andrew Garbarino. Gottheimer: $2,500.
- **Meta (C00502906)** — near-even party split. Largest: $7,500 each to Sens. Tim Sheehy, Ruben Gallego, and Jack Reed. Gottheimer: $1,500.
- **Amazon (C00360354)** — largest total ($880,000, 218 recipients). Both TRACE sponsors received $1,000.
- **Palantir (C00498691)** — small and Republican-leaning: $49,500 to 16 candidates, 81% to Republicans.
- **Nvidia (NVPAC, C00960070)** — registered 27 August 2026; raised $288,221 through 23 Nov 2026 but reported **zero contributions to candidates** in the 2026 bulk file (disbursements $6,311, operating costs). It is a war chest, not yet a giver.
- **OpenAI** — no corporate PAC. The company stated on 1 June 2026 that it has not formed or funded a PAC, donated to super PACs, or contributed to candidates; no OpenAI PAC appears in the FEC committee master. Its president's super PAC giving is personal (see §3).
- **xAI** — no corporate PAC in the FEC committee master. Elon Musk's America PAC is his personal vehicle, not an xAI committee (see §3).
- **Apple** — no corporate PAC (long-standing policy; none in the committee master).

Combined PAC receipts per candidate are in [data/pac-all-companies-2026.csv](data/pac-all-companies-2026.csv). The largest combined recipients are the tech-committee regulars: Ted Lieu ($35,000 from five PACs), Katherine Clark ($33,000, five), Brett Guthrie ($32,500, five), Pete Aguilar ($32,500, six), and Jack Reed ($32,000, five). Eighteen candidates received money from five or more of the seven PACs.

## 2. Employees' personal donations

Computed from FEC bulk file `indiv26` (itemized individual contributions; 39,446,135 rows streamed), retrieved 11 Dec 2026. Included: individual contributions only, memo entries excluded, transaction types 15/15E, recipient restricted to each House/Senate candidate's principal campaign committee. Employer matched on the donor-written employer string, with audited false-positive removal (see method notes). Coverage effectively runs through Q3 2026 with some October transactions; November–December giving is largely not yet in the bulk file, so these totals will rise.

| Employer | Total to H/S candidates | Contributions | Donors (approx.) | Recipients | Party split (D incl. DFL / R / other) | Latest transaction in file |
|---|---|---|---|---|---|---|
| Anthropic | $3,490,173 | 1,099 | 217 | 206 | $2,911,521 / $567,152 / $11,500 | 30 Sep 2026 |
| Google / Alphabet (incl. DeepMind, YouTube) | $3,040,219 | 5,568 | 1,372 | 437 | $2,600,565 / $328,689 / $110,965 | 7 Oct 2026 |
| Microsoft | $1,144,906 | 2,706 | 678 | 321 | $964,990 / $141,735 / $38,181 | 29 Oct 2026 |
| Amazon (incl. AWS) | $913,094 | 3,423 | 822 | 388 | $721,693 / $152,029 / $39,372 | 24 Oct 2026 |
| Apple | $787,043 | 2,788 | ~500 | 271 | $728,961 / $32,782 / $28,300 | 30 Sep 2026 |
| Meta (incl. Facebook, Instagram, WhatsApp) | $700,164 | 1,569 | ~515 | 258 | $588,181 / $97,709 / $14,274 | 30 Sep 2026 |
| OpenAI | $585,437 | 301 | 101 | 124 | $554,168 / $25,000 / $6,269 | 30 Sep 2026 |
| Nvidia | $533,666 | 1,069 | 203 | 172 | $493,269 / $7,786 / $32,611 | 30 Sep 2026 |
| Palantir | $471,564 | 279 | 114 | 97 | $374,178 / $95,860 / $1,526 | 30 Sep 2026 |
| GitHub (Microsoft subsidiary, counted separately) | $11,662 | 68 | 23 | 19 | $10,662 / $0 / $1,000 | 30 Sep 2026 |
| xAI | $1,208 | 2 | 2 | 2 | $1,000 / $208 / $0 | 27 Jul 2026 |

Combined, **803 distinct House/Senate candidates received $11,679,136** from employees of these companies ([data/employees-all-companies-2026.csv](data/employees-all-companies-2026.csv)). The largest combined recipients are pro-regulation Democrats, mostly challengers or candidates in contested primaries: Alex Bores ($526,280 from eight companies' employees), Scott Wiener ($466,037, nine), James Talarico ($456,866, ten), Ro Khanna ($438,053, nine), and Manny Rutinel ($333,997, eight).

Notes by company:

- **Anthropic** — $3,490,173 from ~217 donors to 206 candidates, the largest employee total of any company here despite Anthropic's small headcount. The top three recipients took $658,661 (19%): Alex Bores (D-NY-12) $263,000 from 47 donors, Scott Wiener (D-CA-11) $203,799 from 36, Manny Rutinel (D-CO-08) $191,862 from 42 — all ran on AI-regulation platforms; Bores lost the NY-12 primary where the super PACs in §3 clashed. The top Republican recipient is Sen. Mike Rounds (R-SD), $61,600. 206 recipients here counts all House/Senate *candidates* (including challengers who lost); figures circulating elsewhere count different universes — e.g. 134 of 535 *sitting members* receiving ~$3.5M since January 2025, or 32 members whose FEC top-10 employer list includes Anthropic totalling $828,887 — and are subsets of this list, not contradictions of it. Full list: [data/employees-anthropic-2026.csv](data/employees-anthropic-2026.csv).
- **OpenAI** — $585,437 from ~101 donors to 124 candidates, 95% to Democrats. The same three regulation-platform candidates lead: Wiener $105,250, Bores $86,230, Rutinel $50,369. OpenAI has no PAC; this is all personal money. [data/employees-openai-2026.csv](data/employees-openai-2026.csv)
- **Google/Alphabet** — the broadest employee footprint: $3,040,219 to 437 candidates from ~1,372 donors (Google $2,928,388; Alphabet $84,181 including comma-form listings; DeepMind $73,600; YouTube $10,150; a contribution matching two tokens counts once in the group total). Largest: Ro Khanna $194,615, James Talarico $144,952, Scott Wiener $90,961, Alex Bores $89,050. [data/employees-google-alphabet-2026.csv](data/employees-google-alphabet-2026.csv)
- **Microsoft** — $1,144,906 to 321 candidates; largest: Adam Smith $45,197, Abdul El-Sayed $43,505, Ro Khanna $38,000. **Neither TRACE sponsor received Microsoft-employee money in this data** — notable for Gottheimer, a former Microsoft executive. GitHub employees, counted separately, gave $11,662 to 19 candidates. [data/employees-microsoft-2026.csv](data/employees-microsoft-2026.csv) · [data/employees-github-2026.csv](data/employees-github-2026.csv)
- **Meta** — $700,164 to 258 candidates (Meta $583,623 including comma-form "Meta, Inc." listings; Facebook $97,166; WhatsApp $15,125; Instagram $4,250). Largest: James Talarico $52,629, Ro Khanna $35,000, Scott Wiener $32,102, Alex Bores $17,750 — and fifth, **Josh Gottheimer, $17,000** (six contributions, five donors), his largest single-company employee total. [data/employees-meta-2026.csv](data/employees-meta-2026.csv)
- **Amazon** — $913,094 to 388 candidates (Amazon $853,133; employer listed exactly as "AWS" $59,961). Largest: James Talarico $57,087, Chris Coons $23,000. Gottheimer received $1,716 (13 contributions, two donors). [data/employees-amazon-2026.csv](data/employees-amazon-2026.csv)
- **Apple** — $787,043 to 271 candidates, including $176,872 written as "Apple, Inc." Largest: James Talarico $78,357, Abdul El-Sayed $56,475, Ro Khanna $50,739. Apple has no PAC; this is all personal. [data/employees-apple-2026.csv](data/employees-apple-2026.csv)
- **Nvidia** — $533,666 to 172 candidates, almost all to Democrats (Republicans received $7,786 in total), while Nvidia's PAC gave nothing. Largest: James Talarico $42,260, Abdul El-Sayed $33,500. [data/employees-nvidia-2026.csv](data/employees-nvidia-2026.csv)
- **Palantir** — $471,564 to 97 candidates; the most Republican-leaning employee pool after Anthropic's (20% to Republicans). Largest: Adam Smith $49,000, Alex Bores $37,950, Pat Ryan $36,500. [data/employees-palantir-2026.csv](data/employees-palantir-2026.csv)
- **xAI** — two itemized donations totalling $1,208 (Ethan Agarwal, D-CA-17, $1,000; Ken Paxton, R-TX Senate, $208). xAI employees are essentially absent from itemized federal giving; Musk's money is his own (§3). [data/employees-xai-2026.csv](data/employees-xai-2026.csv)

Two patterns stand out against §1. First, **employee money is heavily Democratic** (roughly 85% across the ten companies) while PAC money is near-evenly split — the PACs buy access in both parties; the employees fund candidates they agree with. Second, **employee money concentrates on challengers running on AI regulation** — Bores, Wiener, Rutinel, Talarico recur at the top of nearly every company's list — while PAC money concentrates on incumbent committee regulars.

Method notes for this section: employer is donor-written free text. Matching required a word starting with the company token, after an audit removed false positives that substring matching catches — "philanthropic" employers for Anthropic (140 rows), "metal" and other Meta-named firms for Meta (1,311 rows), Apple-named businesses such as Apple Bank and Apple Chevrolet for Apple (1,556 rows), and teaching-alphabet/childcare employers for Alphabet. Comma forms donors actually write ("Apple, Inc.", "Alphabet, Inc.", "Meta, Inc.") are included. A small number of contractor listings (e.g. "Adecco/Google", Microsoft shuttle contractors) remain in the totals. Donor counts approximate distinct donors by normalized name + ZIP. Matched contributions to non-principal committees (party committees, leadership PACs, joint fundraising committees, super PACs) are excluded from these totals; much of that excluded money is conduit-side earmarked reporting (transaction type 15E) whose recipient-side reports are already inside the totals above, so it is not all additional money. Donations of $200 or less per year need not be itemized and are largely missing: every total here is a floor.

## 3. Super PAC networks (outside spending)

Independent expenditures are not donations to members — the money buys ads and turnout operations for or against candidates, without coordination. They are included because they dwarf everything above: **$76.2M across 73 candidates** in the 2026 cycle (43 of them sitting members), per WhoVotedWhy's compilation of FEC Schedule E filings as of 17 November 2026.

| Network | Position | Spent supporting | Spent opposing | Candidates | Main funders (per FEC Schedule A) |
|---|---|---|---|---|---|
| Leading the Future | Single federal AI framework, pre-empt state rules | $29.5M | $8.2M | 51 | a16z $50M; Ben Horowitz $25M; Marc Andreessen $25M; Greg Brockman (OpenAI president, personal) $12.5M; Anna Brockman $12.5M |
| Public First | Stronger federal AI safety rules | $27.4M | $1.4M | 17 | Public First Action Inc. $24.3M; Peter Lofgren (Anthropic) $1M; Dario Amodei (Anthropic CEO) $1M; Jan Leike (Anthropic) $600K |
| Guardrails Alliance | Stronger AI rules; formed to counter Leading the Future | $585K | $3.0M | 8 | Guardrails Action $1M; Juan Felipe Ceron Uribe (OpenAI) $200K |
| Tomorrow Together | Against backers of the 2025 state-AI-law moratorium | $0 | $6.1M | 6 | Its own action fund (donors not itemized) |

Key distinctions the filings support:

- **Anthropic the company** gave $40M to Public First Action, the 501(c)(4) policy arm — two announced $20M contributions (12 Feb and 21 July 2026) restricted to public education and policy work that "cannot be used to influence the election of any candidate." The affiliated super PACs (Jobs and Democracy, Defending Our Values, Public First, Dream NYC) are funded mainly by that same 501(c)(4), which does not disclose donors; Anthropic's role is known from its own announcements, not from a filing. Separately, Anthropic *people* gave the super PAC side at least $3.15M personally (Amodei $1M; employees $2.15M in one quarter, including Peter Lofgren's $1M).
- **OpenAI the company** gave nothing: no PAC, no super PAC donations, per its 1 June 2026 statement, which also says no outside group speaks for it. Greg Brockman's $25M (with his wife) to Leading the Future is personal. Other OpenAI employees funded the *opposing* Guardrails Alliance (>$245K reported by July 2026, including Ceron Uribe's $200K) — the lab's staff are on both sides.
- **The two networks clashed head-on** in the NY-12 Democratic primary: Leading the Future spent ~$8.2M against Alex Bores; Public First spent ~$17.8M for him. Bores lost.
- **Neither TRACE sponsor appears** in the 73-candidate independent-expenditure list: no AI super PAC spent for or against Gottheimer or Moolenaar in the compiled filings.
- **Elon Musk (xAI owner)** is in a category of his own, but not as xAI: roughly $486M in personal cycle giving per Bloomberg's FEC analysis, mostly through America PAC (~$257M) and the Senate Leadership Fund (~$168M), aimed at Republican control of Congress rather than AI policy specifically. Only two of the 40 federal candidates he backed with $100K+ won.

## 4. Where the TRACE sponsors sit in this map

| | Gottheimer (D-NJ-5) | Moolenaar (R-MI-2) |
|---|---|---|
| AI-company PAC money | $9,500 (Google $4,500; Microsoft $2,500; Meta $1,500; Amazon $1,000) | $1,000 (Amazon) |
| AnthroPAC | $0 | $0 |
| Anthropic employees (personal) | $14,000 (Steven Bills $7,000; Todor Markov $7,000; Jan 2026) | $28,000 (four donors; Sep 2025–May 2026) |
| AI super PAC spending for/against | None in compiled filings | None in compiled filings |

Employee donations by company, from §2's computation:

| Employer | Gottheimer | Moolenaar |
|---|---|---|
| Anthropic | $14,000 (4 contributions, 2 donors) | $28,000 (5 contributions, 5 donors) |
| Meta | $17,000 (6 contributions, 5 donors) | $0 |
| Google/Alphabet | $3,300 (1 contribution) | $0 |
| Amazon | $1,716 (13 contributions, 2 donors) | $0 |
| OpenAI | $500 (1 contribution) | $0 |
| Microsoft, GitHub, Apple, Nvidia, Palantir, xAI | $0 | $0 |
| **Employee total** | **$36,516** | **$28,000** |
| **PAC + employee total** | **$46,016** | **$29,000** |

The Anthropic figures validate against independent trackers exactly ($28,000 to Moolenaar; $14,000 to Gottheimer from Steven Bills and Todor Markov). For scale: 803 candidates received AI-employee money this cycle, and the largest single recipient took $526,280. Gottheimer's $36,516 and Moolenaar's $28,000 sit well inside the broad middle of that distribution — Moolenaar's entire AI-employee total is the Anthropic money, and he received nothing from any other AI company's employees.

The pattern is consistent with the dossier's conclusion: both sponsors sit inside the AI industry's ordinary, bipartisan relationship-building — employee checks and routine PAC giving spread across hundreds of members — and neither is a distinctive beneficiary of it. The extraordinary money in 2026 AI politics ($76.2M of outside spending, $40M of Anthropic policy funding, the Brockmans' $25M) flowed around them, not to them.

## Method and caveats

- PAC figures: FEC bulk `pas226`, transaction type 24K only, memo entries excluded, House/Senate candidates only, retrieved 11 Dec 2026. Contributions to leadership PACs, party committees, and joint fundraising committees are excluded; refunds after the file's coverage are not netted.
- Employee figures: see §2.
- Employer names are as donors wrote them; spellings are merged as documented per company. Donations of $200 or less per year need not be itemized and are mostly missing, so employee totals are lower bounds.
- Super PAC figures: WhoVotedWhy compilation of FEC Schedule E (periodic reports plus 24/48-hour notices), as of 17 Nov 2026; nonprofit arms of the networks file no Schedule E, so network totals understate full activity.
- A contribution shows money received, not why it was given or how anyone voted.
