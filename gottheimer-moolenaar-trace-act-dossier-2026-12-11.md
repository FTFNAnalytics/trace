# Gottheimer and Moolenaar — who they are, who funds them, and why they brought the TRACE Act

Prepared 2026-12-11. Name note: the sponsor is Rep. Josh **Gottheimer** (D-NJ-5), not "Gotheiner."

## The bill in question

The TRACE Act, H.R. 11301, introduced 9 December 2026 by Rep. Josh Gottheimer (D-NJ-5) with Rep. John Moolenaar (R-MI-2) as the bipartisan partner, referred to House Energy and Commerce. Sponsors' release: https://gottheimer.house.gov/posts/release-gottheimer-moolenaar-introduce-bipartisan-legislation-to-stop-cybercriminals-from-using-open-source-ai-hacking-tools

What it would do, from the sponsors' posted bill text (dated 7 Dec 2026, 5:46 p.m.):
- Covered platforms (U.S.-based or serving U.S. users, e.g. Hugging Face, GitHub) must collect registration information before a user uploads or downloads a "covered model."
- Downloaders: name, country, affiliation, verified email and phone, payment information if applicable.
- Uploaders: government ID for individuals; for organizations, formation/registration documents, EIN if applicable, and name/verification of each beneficial owner.
- "Covered model" = a foundation model, AI agent, or tool developed/provided by a foreign entity of concern (42 U.S.C. 18741(a) definition — China, Russia, Iran, North Korea) or derived from one, AND (for foundation models) at/above a parameter threshold the Commerce Secretary sets within a year and updates annually, or designated by the Secretary, or declared by the uploader as trained/tuned/marketed for a "covered use" (offensive cyber operations or CBRN weapons development).
- Privacy limits: purpose limitation, no sale/transfer, no ad targeting/profiling/model training, data minimization, encryption safeguards, deletion 2 years after last account access, disclosure only under warrant/court order/subpoena (plus processors and the user), 30-day breach notification.
- Penalties: up to $50,000 per violation for platforms; up to $10,000 per violation for users who knowingly give false information. Safe harbor for platforms with a written compliance program that act within 10 business days of a report/actual knowledge.
- Rules of construction: no denial of access to compliant users, no registration for non-covered models, no pre-upload government review/approval of models.

Status caution: as of 10 Dec, Congress.gov listed the bill without published text; the sponsors' PDF is the checkable text. It is not law; nobody owes ID because of introduction alone.

## Why they say they brought it

Gottheimer: "Chinese state-backed hackers are already using free, open source AI tools to automate attacks on American targets... anyone can download these tools without leaving a trace" — platform should know who is uploading/downloading powerful AI or hacking tools built by China and other foreign adversaries so bad actors can be held accountable. Release cites ARTEX downloadable anonymously, attacks on water systems in a dozen states this summer, attempts on U.S. government systems, and Google's detection of a fully autonomous end-to-end cyberattack.

Moolenaar: "Chinese hackers are using AI for cyberattacks on American infrastructure. They use Chinese models distributed through American platforms... If they host a Chinese model, they need to know who is using it."

## Why these two, institutionally — the paper trail before TRACE

- Gottheimer is Ranking Member of the House Intelligence Committee's NSA and Cyber Subcommittee, sits on Financial Services (incl. Digital Assets/Fintech/AI subcommittee), and co-chairs the House Commission on Artificial Intelligence and the Innovation Economy.
- Moolenaar chairs the House Select Committee on the Strategic Competition Between the United States and the Chinese Communist Party, and sits on Appropriations.
- June 2026: same pair introduced the Cloud Security Act (H.R. 9546) to let cloud providers voluntarily report suspected adversary misuse of rented advanced AI chips to Commerce — the compute layer.
- Sept–Nov 2026: Gottheimer's AI agenda — American AI Security Act (H.R. 10981, with Rep. Lawler: mandatory NSA pre-deployment review of the most powerful models, 30+30-day clock) and China FIREWALL Act (ban Chinese open-weight models from federal devices/systems, building on his No DeepSeek on Government Devices Act enacted in FY26 NDAA).
- Nov 20, 2026: Moolenaar + Homeland Security Chair Garbarino joint report "China is Trying to Get U.S. Companies Addicted to Chinese AI Models" — April letters to Anysphere/Airbnb, July letter to DoorDash; findings on PLA Cyberspace Force personnel at Zhipu HQ, Sept 2026 NSA/CISA/FBI distillation advisory, recommendation to remove PRC open-weight models from federal systems and high-risk critical infrastructure.
- Dec 8, 2026: Microsoft President Brad Smith's "AI safety can't wait" five-step plan, including risk-based know-your-customer checks by cloud providers for frontier compute / high-risk capabilities. TRACE landed the next day, but the sponsors' bill text is timestamped Dec 7 — drafting predates Smith's public speech, so "copied overnight" is not supported by the timestamp; the ideas were circulating in parallel.

TRACE is the distribution layer of that sequence: Cloud Security Act (rented compute) → American AI Security Act (pre-release review of U.S. frontier models) → China FIREWALL (federal systems) → TRACE (identity at upload/download of foreign-entity models).

## Josh Gottheimer (D-NJ-5)

Background: Born 8 March 1975, Livingston/North Caldwell, NJ; son of Jewish parents, bar mitzvahed in NJ and Israel. UPenn summa cum laude, Harvard Law. Clinton White House speechwriter at 23 (1998–2001), adviser to Clark/Kerry/Hillary Clinton campaigns, Burson-Marsteller, Ford, FCC senior counselor (2010–12), Microsoft General Manager for Corporate Strategy. Flipped NJ-5 from Rep. Scott Garrett in 2016; in Congress since 3 Jan 2017, now fifth term. Ran for NJ governor in the 2025 Democratic primary, lost to Mikie Sherrill; won House re-election Nov 3, 2026.

Politics/beliefs: Centrist Democrat — Blue Dog Coalition, New Democrat Coalition, co-founder and former co-chair (now vice-chair) of the Problem Solvers Caucus; repeatedly rated among the most bipartisan Democrats (Lugar Center/Georgetown). Votes with party ~87% in the 119th Congress (10th most independent House Democrat).
- Taxes: signature issue is restoring the SALT deduction (SALT Caucus co-chair); lower taxes for NJ families, paid-for tax cuts; voted against the 2025 One Big Beautiful Bill Act.
- Israel/foreign policy: among the most consistently pro-Israel Democrats; voted for 2024 Israel/Ukraine/Indo-Pacific aid; hawkish on China/Russia/Iran/North Korea; Intelligence Committee framing of AI/cyber threats.
- Social: supports abortion rights (Women's Health Protection Act votes), gun safety (background checks, assault weapons ban votes), ACA premium credits and against Medicaid cuts, climate/clean-energy investment (IRA, infrastructure votes).
- Immigration: mixed — voted for the Laken Riley Act (2025) and tougher enforcement measures, against the Secure the Border Act (2023); supports Dreamers/border funding with protections.
- AI: mandatory pre-deployment testing/guardrails for the most powerful models ("doesn't work in banking, food safety, medicine" without it); win the AI race "the right way"; keep Chinese AI off government systems.

Money (FEC via OpenSecrets and FEC-aggregators; employer totals are employees' personal gifts, not company donations):
- 2023–24 (OpenSecrets): top industry Securities & Investment $351,000; top contributor Blackstone Group $42,000 (individuals); then NorPAC $23,200, Genova Burns $20,000, Andreessen Horowitz $15,000. Large individual contributions 65%.
- 2025–26 (through Oct 14–Nov 23, 2026 filings): raised ~$5.8–6.1M, cash on hand ~$13.5–13.7M (large carryover). Top employer groups: Blackstone employees ~$59–60K, KKR ~$48K, BlackRock ~$25–33K, Apollo ~$29K, Andreessen Horowitz ~$21K (Marc Andreessen $7,000). Finance & investment is the #1 sector (~$367K itemized individuals; ~$1.1M by broader industry grouping). Small donors (<$200) ~0.5–6% depending on measure; in-state share ~19%.
- AIPAC: direct AIPAC PAC contribution $10,000 (the per-cycle legal max for a PAC across primary+general). Separately, AIPAC's conduit bundled ~$777K from 581 individual gifts in 2025–26 — that is why some trackers list "AIPAC $75,724 / $76K" as top PAC: different counting (direct + attributed bundled). NORPAC bundled ~$28K. No Labels PAC $7,000 (Problem Solvers network).
- Outside support 2026: Protect Progress ~$512K supporting (crypto-funded super PAC; Fairshake/Ripple/Coinbase money upstream).
- AI-industry money 2025–26: Anthropic employees Steven Bills and Todor Markov each gave $7,000 in late January 2026 ($3,500 primary + $3,500 general, via ActBlue) = $14,000 total. Broader AI-employee/PAC itemized total ~$26K personal + ~$6K PACs (Google NETPAC $4,500 across cycle, Meta PAC $1,500, Ben Horowitz $3,500, Kent Walker $3,300). Both Bills and Markov are prolific donors across many Democratic committees/candidates this cycle (Markov: $121,300 to 21 members; Bills: $250K to Senate Majority PAC in Dec 2025 listing Google as employer then).
- Personal financial interest to note: former Microsoft executive; disclosed Microsoft stock/options are the dominant holding in his filings (2025 annual report: $15.1M–$59.0M across 395 assets; trackers count 3,300+ disclosed trades since 2017, incl. ~$40M in Microsoft options in a Jan 2025 filing). He says trades are handled by a third-party firm. Microsoft owns GitHub, one of the two platforms TRACE names. That is a disclosed-interest fact, not evidence Microsoft directed the bill.

## John Moolenaar (R-MI-2)

Background: Born 8 May 1961, Midland, MI, Dutch ancestry. Hope College BS chemistry (1983), Harvard MPA (1989). Dow Chemical chemist, business development, school administrator (Midland Academy), Midland City Council 1997–2000, Michigan House 2003–08, Michigan Senate 2011–14. U.S. House since 2015 (MI-4, then MI-2 after redistricting); won re-election Nov 3, 2026 with ~61%. Wife Amy, six children.

Politics/beliefs: Conservative Republican; DW-NOMINATE-converted score +56 (conservative). Michigan's only Appropriations member (Agriculture/FDA, Labor-HHS-Education, National Security/State subcommittees).
- China: defining issue as Select Committee chair since April 24, 2024 — counter CCP economic/national-security threats, chip export controls and "rolling threshold" legislation, outbound investment scrutiny, connected vehicles, barring adversary farmland purchases near sensitive sites, GAIN AI Act (prioritize American buyers of advanced AI chips), opposition to the Gotion battery project near Big Rapids. "We cannot allow China to win the AI race or use the technology for military dominance and surveillance."
- Fiscal: cut taxes and spending, balanced-budget constitutional amendment, made 2017 tax cuts permanent, no tax on tips/overtime, child tax credit expansion; supported Rescissions Act.
- Social: pro-life — "life begins at conception," 100% Michigan Right to Life / National Right to Life ratings, Life at Conception Act co-sponsor, born-alive protections; Second Amendment — Constitutional Concealed Carry Reciprocity co-sponsor, voted against background-checks/assault-weapons bills, NRA 92%; voter ID / SAVE Act supporter; voted against Respect for Marriage Act (2022); signed Texas v. Pennsylvania amicus (2020 election challenge).
- District: agriculture, rural broadband, veterans/VA accountability, seniors, PFAS, school choice/parental rights, energy production, border security, strong military.
- Health: opposed extending enhanced ACA premium credits (Jan 2026), voted for One Big Beautiful Bill Act Medicaid changes.

Money (FEC 2025–26, through Oct 14–Nov 23, 2026):
- Raised ~$2.07–2.14M; ~58–59% itemized individuals, ~36% PACs/committees, ~2% small donors; ~74% in-state.
- Top employer groups (employees' personal gifts): RDV Corporation $49,000 (DeVos family company, Grand Rapids), Anthropic PBC $28,000, Robinhood Markets $15,000, Vision Investment Partners $13,200, Cadillac Castings $13,000, Muskegon Development $12,000, Michigan Research Institute $11,500, METR $11,000, Dow $10,750, Breeze Smoke $10,500.
- Top PACs/committees: WinRed conduit flows; SpaceX PAC $15,000 (2026; $25K 2023–26), American Crystal Sugar $10,000, Michigan Sugar $10,000, CMS Energy $20K and DTE Energy $20K (2023–26), National Beer Wholesalers $20K, AIPAC PAC $10,000 (2026; $20K 2023–26), Western Michigan Victory Fund $26K (2023–26). Corporate PACs ~$686K 2023–26.
- Anthropic detail: $28,000 from 4 people, 13 itemized contributions, Sep 29 2025–May 20 2026 (incl. Peter Lofgren $7,000 May 20, Trenton Bricken $7,000 May 19, Tao Lin $7,000 May 16, Daniel Ziegler $4,000 Sep 29 2025, plus smaller). That is 1.4% of his receipts. Context: 134 of 535 sitting members received Anthropic-employee gifts since Jan 2025 ($3.5M, 660 gifts, 65 people, both parties) — Moolenaar ranks joint-46th by Anthropic-employee dollars. Anthropic also gave $40M in 2026 to Public First Action, which ran ads naming Moolenaar Aug 5–25, 2026 (the group does not name donors; the $40M is reported, not in the group's own disclosure).
- Earlier cycles show the district-industrial base: Dow Chemical was his top organization in 2013–14 ($64,100 incl. PAC), with DTE/CMS Energy, sugar, realtors, auto dealers among $10K PACs — consistent with Midland/chemical/agriculture/energy roots.

## Does the money explain the bill? What is documented vs. inferred

Documented:
1. Both sponsors received Anthropic-employee personal donations in the 2026 cycle (Gottheimer $14K, Moolenaar $28K; $42K combined in itemized employer totals — some commentary inflates this to $55,750 by adding other committees/PACs; the campaign-committee employer totals are $14K and $28K).
2. TRACE would burden open-weight distribution, which benefits closed/frontier labs competitively — critics make this argument explicitly; supporters frame it as national-security attribution.
3. Gottheimer has a large disclosed Microsoft position and Microsoft employment history; Microsoft publicly proposed cloud KYC on Dec 8; TRACE text is dated Dec 7.
4. Both sponsors have a multi-year, on-the-record China/AI legislative sequence (above) that predicts a bill like TRACE without needing a donor explanation.

Not documented (as of 11 Dec 2026):
- No public record that Anthropic, Microsoft, or any lab lobbied for TRACE specifically. Lobbying disclosures for the quarter covering introduction are due Jan 20, 2027; until then, "who worked on this bill" cannot be answered from filings.
- Employee donations are personal money, capped at $3,500/election; the Anthropic pair giving to Gottheimer give widely across Congress. Donation → bill causation is an inference, not a filing fact.
- No statement from Hugging Face or GitHub endorsing the bill in the sources reviewed.

Criticism on the record: Coin Center's Peter Van Valkenburgh called KYC-for-code "constitutionally suspect" (First Amendment/code-as-speech); Cato argues KYC screens for candor more than criminality; developer/community reaction (Hacker News, r/LocalLLaMA, Peter Steinberger flag) argues ineffectiveness (attackers offshore, VPNs, mirrors in China), compliance costs favoring large platforms/labs, and Commerce's open-ended power to expand "covered" thresholds without a new vote. Supporters' counter: attribution/deterrence, privacy limits in the text, and the rule of construction preserving access for compliant users.

## AI-industry money across Congress (added 11 Dec 2026)

A full computation from FEC bulk data of every House/Senate candidate who received money from Anthropic and the other major AI players — company PACs, employees' personal donations, and super PAC outside spending, kept separate — is in [ai-money/ai-industry-donations-2026.md](ai-money/ai-industry-donations-2026.md), with complete recipient tables as CSVs in [ai-money/data/](ai-money/data/). Headlines:

- **Company PACs**: 348 candidates received $2,751,634 from seven AI-company PACs. AnthroPAC (registered April 2026) gave $195,750 to 81 candidates, split $101,500 Republican / $94,250 Democratic; neither sponsor received any. Gottheimer's AI-PAC total is $9,500 (Google, Microsoft, Meta, Amazon); Moolenaar's is $1,000 (Amazon). OpenAI, xAI, and Apple have no corporate PAC; Nvidia's PAC has raised $288K and given nothing yet.
- **Employees**: $11,679,136 in itemized personal donations to 803 candidates. Anthropic employees gave the most: $3,490,173 to 206 candidates from ~217 donors, 83% to Democrats, concentrated on pro-regulation challengers (Alex Bores $263,000, Scott Wiener $203,799, Manny Rutinel $191,862). Employee money is heavily Democratic and challenger-focused; PAC money is bipartisan and incumbent-focused.
- **Super PACs**: $76.2M of independent expenditures across 73 candidates (Leading the Future vs. Public First, chiefly). Neither sponsor was targeted for or against. Anthropic the company gave $40M to Public First Action's policy arm; OpenAI the company gave nothing, while its president personally gave $25M to the opposing network.
- **The sponsors in that map**: Gottheimer $36,516 from AI employees (Meta $17,000, Anthropic $14,000, Google $3,300, Amazon $1,716, OpenAI $500) plus $9,500 from AI PACs; Moolenaar $28,000, all of it Anthropic employees, plus $1,000 from Amazon's PAC. Both sit in the broad middle of an 803-candidate distribution whose top recipient took $526,280.

Reconciliations with figures above: the dossier's earlier "~$26K personal + ~$6K PACs" for Gottheimer came from a tracker read on 16 Nov 2026; the bulk-file computation (principal committees, coverage through Oct 2026) gives $36,516 + $9,500. Moolenaar's Anthropic total is $28,000 on both bases; the principal-committee count is 5 contributions from 5 donors, while tracker counts of 13 contributions include conduit-reported rows of the same gifts. The "134 of 535 members" Anthropic figure above counts sitting members; the 206-recipient figure counts all candidates including challengers. None of this changes the documented-vs-inferred assessment: the money is real, widely distributed, and not, on current filings, evidence that any lab directed TRACE.

## Bottom line

Gottheimer (centrist, pro-Israel, finance-funded Democrat on Intelligence/NSA-Cyber) and Moolenaar (conservative, Appropriations Republican chairing the China Select Committee) are the House's natural bipartisan pair for a China-AI distribution bill, and TRACE is the third step in their joint 2026 sequence after the Cloud Security Act and alongside Gottheimer's NSA-review and China-FIREWALL bills and Moolenaar's November Chinese-models report. Their stated motive is attribution of Chinese state-backed AI-enabled cyberattacks. The donor facts worth printing with care: heavy finance/private-equity and pro-Israel bundled money for Gottheimer, Michigan industrial/energy/agriculture PAC money for Moolenaar, and modest, widely-distributed Anthropic-employee personal donations to both — a real alignment of incentives with frontier-lab interests, and, on current filings, not proof of direction. The Jan 20, 2027 lobbying filings and any Energy and Commerce markup are the next checkable events.
