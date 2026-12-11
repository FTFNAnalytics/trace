import type { Metadata } from "next";
import Link from "next/link";
import { PartyTag } from "@/components/StanceBadge.tsx";
import { ROLE_ORDER, ROLE_TEXT, billName, billUrl } from "@/lib/ai-record.ts";
import { loadData } from "@/lib/data.ts";
import { formatDate } from "@/lib/summary.ts";
import type { AiAlignment, AiBill } from "@/lib/types.ts";

export const metadata: Metadata = { title: "Past AI bills" };

const ALIGN: Record<AiAlignment, { heading: string; blurb: string }> = {
  same: {
    heading: "Bills that point the same way as TRACE",
    blurb: "Backing one of these points toward backing limits like TRACE's. Voting against one points the other way.",
  },
  opposite: {
    heading: "Bills that point the other way",
    blurb: "Backing one of these points away from limits like TRACE's.",
  },
  unclear: {
    heading: "Related bills that don't point either way",
    blurb: "Shown for context. A record on these bills is never used as a signal on TRACE.",
  },
};

function MemberLine({ b }: { b: AiBill }) {
  const rows = [...b.members].sort((x, y) => ROLE_ORDER.indexOf(x.role) - ROLE_ORDER.indexOf(y.role) || x.member.name.localeCompare(y.member.name));
  if (!rows.length) return <p className="small muted">No members' records found on the pages read.</p>;
  return (
    <div className="table-wrap">
      <table className="members">
        <thead>
          <tr><th>Member</th><th>Role</th><th>Basis</th><th>Date</th><th>Source</th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>
                {r.member.name} {r.member.party && <PartyTag party={r.member.party} />}{" "}
                <span className="muted small">{r.member.state}{r.member.chamber === "house" && r.member.district != null ? `-${r.member.district === 0 ? "AL" : r.member.district}` : " Senate"}</span>
                {r.quote && <div className="small">&ldquo;{r.quote}&rdquo;</div>}
                {r.basis === "inferred" && r.reasoning && <div className="small muted">Why inferred: {r.reasoning}</div>}
              </td>
              <td>{ROLE_TEXT[r.role]}</td>
              <td><span className={`basis basis-${r.basis}`}>{r.basis}</span></td>
              <td className="small">{r.date ? formatDate(r.date) : "Not dated"}</td>
              <td className="small"><a href={r.url}>{r.sourceName}</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AiBillsPage() {
  const { aiBills, bill } = loadData();
  const groups = (["same", "opposite", "unclear"] as AiAlignment[]).map((a) => ({ a, bills: aiBills.bills.filter((b) => b.alignment === a) }));
  return (
    <>
      <p className="eyebrow">Context</p>
      <h1>Past AI bills and who backed or opposed them</h1>
      <p className="lede">
        {aiBills.bills.length} bills from recent Congresses on adversary AI, export controls and chip access, open-weight models,
        cloud customer checks and preempting state AI laws. Each member row links the page it was read on.
      </p>
      <div className="callout">
        <p>
          <strong>How to read this.</strong> &ldquo;Stated&rdquo; means the member sponsored, cosponsored, voted or spoke on that bill
          on the record. &ldquo;Inferred&rdquo; means we read their view from something less direct, with the reason shown.
          Whether a bill points the same way as {bill.shortTitle} is our reading, and each bill says why. Party is never used
          to place anyone. Compiled {formatDate(aiBills.compiledOn)}.
        </p>
        <p>See <Link href="/camps">who has a record on each side</Link> for the same data grouped by member.</p>
      </div>

      {groups.map(({ a, bills }) =>
        bills.length ? (
          <section key={a}>
            <h2>{ALIGN[a].heading}</h2>
            <p className="muted">{ALIGN[a].blurb}</p>
            {bills.map((b) => {
              const url = billUrl(b);
              return (
                <article className="card" key={b.id} id={b.id}>
                  <p className="eyebrow">
                    {url ? <a href={url}>{billName(b)}</a> : billName(b)}
                    {b.congress && <> · {b.congress}th Congress</>}
                    {b.introducedDate && <> · introduced {formatDate(b.introducedDate)}</>}
                  </p>
                  <h3>{b.title}</h3>
                  <p>{b.summary}</p>
                  <p className="small"><strong>Status:</strong> {b.status}</p>
                  <p className="small"><strong>Why it&rsquo;s grouped here:</strong> {b.alignmentReason}</p>
                  <MemberLine b={b} />
                  {b.sources.length > 0 && (
                    <p className="source">
                      Bill sources: {b.sources.map((s, i) => <span key={s.url}>{i > 0 && " · "}<a href={s.url}>{s.label}</a></span>)}
                    </p>
                  )}
                </article>
              );
            })}
          </section>
        ) : null,
      )}

      <section>
        <h2>What we looked for and didn&rsquo;t find</h2>
        <ul className="notes small">
          {aiBills.notFound.map((n) => <li key={n}>{n.replace(/^[a-z-]+: /, "")}</li>)}
        </ul>
      </section>
    </>
  );
}
