import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PartyTag, StanceBadge } from "@/components/StanceBadge.tsx";
import { personKey } from "@/lib/ai-record.ts";
import { billLabel } from "@/lib/bills.ts";
import { loadData } from "@/lib/data.ts";
import { seatLabel } from "@/lib/members.ts";
import { MONEY_TYPE_HELP, MONEY_TYPE_TEXT, usd } from "@/lib/money.ts";
import { formatDate } from "@/lib/summary.ts";
import type { Evidence, PositionLabel } from "@/lib/types.ts";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadData().members.map((m) => ({ id: m.bioguide }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const m = loadData().members.find((x) => x.bioguide === id);
  return { title: m ? m.name : "Member" };
}

const EXPLAIN: Record<PositionLabel, string> = {
  supports: "On the record in favour of this bill.",
  opposes: "On the record against this bill.",
  undecided: "Has spoken about this bill without taking a side, or has said they are undecided.",
  "leans-support": "Has not taken a position on this bill. Indirect evidence points toward support.",
  "leans-oppose": "Has not taken a position on this bill. Indirect evidence points toward opposition.",
  "mixed-signals": "Has not taken a position on this bill, and the indirect evidence points both ways.",
  "no-position": "No public position or relevant record found yet.",
};

export default async function MemberPage({ params }: Props) {
  const { id } = await params;
  const { bill, members, positions, money } = loadData();
  const m = members.find((x) => x.bioguide === id);
  if (!m) notFound();
  const p = positions.get(m.bioguide)!;
  const onBill = p.evidence.filter((e) => e.scope === "bill");
  const onSubject = p.evidence.filter((e) => e.scope === "subject");
  const funds = money.members.find((x) => personKey(x.member) === personKey(m));

  return (
    <>
      <p className="eyebrow"><Link href="/members">Members</Link></p>
      <h1>
        {m.chamber === "senate" ? "Sen." : "Rep."} {m.name} <PartyTag party={m.party} />
      </h1>
      <p className="muted">
        {m.partyName} · {seatLabel(m)}
        {m.website && <> · <a href={m.website}>Official site</a></>}
        {" · "}<a href={`https://bioguide.congress.gov/search/bio/${m.bioguide}`}>Biographical Directory</a>
      </p>
      {m.provisional && <p className="callout">Listed from the bill breakdown. Committee seats appear once the full roster is loaded.</p>}

      <section className="card position-card">
        <h2>Position on {bill.shortTitle} ({billLabel(bill)})</h2>
        <StanceBadge label={p.label} basis={p.basis} conflicting={p.conflicting} large />
        <p>{EXPLAIN[p.label]}</p>
        {p.deciding && <p className="small">Set by: {p.deciding.label}{p.deciding.date && `, ${formatDate(p.deciding.date)}`}.</p>}
        {p.conflicting && p.label !== "mixed-signals" && (
          <p className="small">Their stated record points both ways. The label follows the most recent passage vote, or else the most recent stated evidence.</p>
        )}
      </section>

      <section>
        <h2>On this bill</h2>
        <EvidenceList items={onBill} empty="Nothing on the record about this bill yet." />
      </section>

      <section>
        <h2>On the subject</h2>
        <p className="muted small">Related bills and statements about the topic rather than this bill. These only ever produce an inferred lean.</p>
        <EvidenceList items={onSubject} empty="No related record found yet." />
      </section>

      {funds && (
        <section>
          <h2>Money</h2>
          <p className="muted small">Who funds this member. It does not show how they will vote.</p>
          <ul className="small">
            {[...funds.aiMoney, ...funds.outside].map((r, i) => (
              <li key={i}>
                <strong>{r.name}:</strong> {usd(r.amount)}{" "}
                <span className={`type-tag type-${r.type}`} title={MONEY_TYPE_HELP[r.type]}>{MONEY_TYPE_TEXT[r.type]}</span>
                {r.cycle && <> · {r.cycle}</>} · <a href={r.url}>{r.source}</a>
              </li>
            ))}
          </ul>
          <p className="small"><Link href={`/money#money-${personKey(m)}`}>All funding details for {m.name}</Link></p>
        </section>
      )}

      <section>
        <h2>Committees</h2>
        {m.committees.length === 0 ? (
          <p className="muted">None listed.</p>
        ) : (
          <ul>
            {m.committees.map((c) => {
              const rel = p.relevantCommittees.find((r) => r.code === c.code);
              return (
                <li key={c.code} className={rel ? "relevant" : ""}>
                  {c.name}
                  {c.title && <span className="muted"> · {c.title}</span>}
                  {rel && <span className="tag" title={rel.reason}>relevant</span>}
                  {rel && <div className="muted small">{rel.reason}</div>}
                </li>
              );
            })}
          </ul>
        )}
        <p className="muted small">Committee seats are context. They never set a position.</p>
      </section>
    </>
  );
}

function EvidenceList({ items, empty }: { items: Evidence[]; empty: string }) {
  if (items.length === 0) return <p className="muted">{empty}</p>;
  return (
    <ol className="evidence">
      {items.map((e, i) => (
        <li key={i}>
          <div className="ev-head">
            <span className="ev-date">{e.date ? formatDate(e.date) : "Undated"}</span>
            <strong>{e.label}</strong>
            {e.signal && <span className={`signal signal-${e.signal}`}>{e.signal}</span>}
            <span className={`basis basis-${e.basis}`}>{e.basis}</span>
          </div>
          {e.quote && <blockquote>&ldquo;{e.quote}&rdquo;</blockquote>}
          {e.detail && <p className="small">{e.detail}</p>}
          <p className="small source">
            Source: <a href={e.url}>{e.sourceName}</a>
            {e.kind === "statement" && (e.checkedOn ? ` · checked ${formatDate(e.checkedOn)}` : " · not re-checked")}
          </p>
        </li>
      ))}
    </ol>
  );
}
