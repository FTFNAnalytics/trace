import Link from "next/link";
import { PartyTag, StanceBadge } from "@/components/StanceBadge.tsx";
import { TallyBar } from "@/components/TallyBar.tsx";
import { billKey, billLabel, congressEndDate, congressGovBillUrl } from "@/lib/bills.ts";
import { loadData } from "@/lib/data.ts";
import { seatLabel } from "@/lib/members.ts";
import { formatDate, stages, tally } from "@/lib/summary.ts";

export default function BillPage() {
  const { bill, members, positions, status, roster, billConfirmed } = loadData();
  const st = status.bills[billKey(bill)];
  const steps = stages(bill.introducedDate, bill.originChamber, st);
  const house = tally(members, positions, "house");
  const senate = tally(members, positions, "senate");
  const stated = members.filter((m) => positions.get(m.bioguide)?.basis === "stated");
  const endDate = congressEndDate(bill.congress);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">
          {billLabel(bill)} · {bill.congress}th Congress · introduced {formatDate(bill.introducedDate)}
          {!billConfirmed && <span className="flag" title="The bill number comes from the research dossier and has not yet been matched on Congress.gov.">number not yet confirmed on Congress.gov</span>}
        </p>
        <h1>{st?.title ?? bill.title}</h1>
        <p className="lede">{bill.summary}</p>
        <p className="small">
          Introduced by{" "}
          {bill.introducedBy.map((r, i) => (
            <span key={r.name}>
              {i > 0 && " and "}
              {r.bioguide ? <Link href={`/members/${r.bioguide}`}>Rep. {r.name}</Link> : r.name} ({r.party}-{r.state}-{r.district})
            </span>
          ))}
          . Referred to {bill.referredTo.join(", ")}.
        </p>
      </section>

      <section>
        <h2>Where it stands</h2>
        <ol className="stages">
          {steps.map((s) => (
            <li key={s.key} className={s.done ? "done" : ""}>
              <span className="stage-label">{s.label}</span>
              {s.date && <span className="stage-date">{formatDate(s.date)}</span>}
            </li>
          ))}
        </ol>
        {st?.latestAction && (
          <p>
            Latest action, {formatDate(st.latestAction.date)}: {st.latestAction.text}{" "}
            <a href={congressGovBillUrl(bill, "all-actions")}>All actions</a>
          </p>
        )}
        <p className="small">
          <Link href="/process">How a bill moves through Congress, and what this one still needs</Link>
        </p>
        <ul className="notes">
          {bill.statusNotes.map((n) => <li key={n}>{n}</li>)}
        </ul>
        {new Date() < new Date(endDate) && (
          <p className="callout">The {bill.congress}th Congress ends {formatDate(endDate)}. Unless it passes before then, the bill has to be reintroduced to keep moving.</p>
        )}
      </section>

      <section>
        <h2>Where members stand</h2>
        {!roster.retrievedAt && (
          <p className="callout">
            The full House and Senate roster has not been loaded yet, so only the sponsors are listed. Run <code>npm run ingest</code> to load every member.
          </p>
        )}
        <div className="grid-2">
          <div className="card">
            <h3>House</h3>
            <TallyBar counts={house.counts} total={house.total} hrefBase="/members?chamber=house" />
          </div>
          <div className="card">
            <h3>Senate</h3>
            <TallyBar counts={senate.counts} total={senate.total} hrefBase="/members?chamber=senate" />
          </div>
        </div>
        {stated.length > 0 && (
          <>
            <h3>On the record</h3>
            <ul className="member-list">
              {stated.map((m) => {
                const p = positions.get(m.bioguide)!;
                return (
                  <li key={m.bioguide}>
                    <Link href={`/members/${m.bioguide}`}>{m.name}</Link> <PartyTag party={m.party} /> <span className="muted">{seatLabel(m)}</span>{" "}
                    <StanceBadge label={p.label} basis={p.basis} conflicting={p.conflicting} />
                    {p.deciding && <span className="muted small"> · {p.deciding.label}</span>}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section>
        <h2>What the bill would do</h2>
        <div className="grid-2">
          {bill.provisions.map((p) => (
            <div className="card" key={p.heading}>
              <h3>{p.heading}</h3>
              <ul>{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Related bills</h2>
        <p className="muted small">A member&rsquo;s record on these feeds an <em>inferred</em> lean only where the alignment is marked same or opposite.</p>
        <ul>
          {bill.relatedBills.map((r) => (
            <li key={billKey(r)}>
              <a href={congressGovBillUrl(r)}>{billLabel(r)}</a>, {r.title}: {r.relationship}. <span className="tag">alignment: {r.alignment}</span>
              {r.note && <div className="muted small">{r.note}</div>}
            </li>
          ))}
          {bill.unnumberedRelatedBills.map((r) => (
            <li key={r.title}>
              {r.title}: {r.relationship}. <span className="tag">context only</span>
            </li>
          ))}
        </ul>
      </section>

      {bill.outsideReactions && bill.outsideReactions.length > 0 && (
        <section>
          <h2>Reactions from outside Congress</h2>
          <p className="muted small">Groups, companies and governments. Shown for context and never used to set a member&rsquo;s position.</p>
          <ul className="evidence">
            {bill.outsideReactions.map((r) => (
              <li key={r.who}>
                <div className="ev-head"><strong>{r.who}</strong> <span className="tag">{r.stance}</span> <span className="ev-date">{formatDate(r.date)}</span></div>
                <p className="small muted">{r.role}</p>
                {r.quote && <blockquote>&ldquo;{r.quote}&rdquo;</blockquote>}
                <p className="small">{r.summary}</p>
                <p className="source">Source: <a href={r.url}>{r.sourceName}</a></p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>Sources</h2>
        <ul>
          {bill.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url}>{s.label}</a>
              {s.note && <span className="muted"> · {s.note}</span>}
            </li>
          ))}
        </ul>
        <p className="muted small">
          Member roster: {roster.retrievedAt ? `${roster.source?.label}, retrieved ${formatDate(roster.retrievedAt)}` : "not loaded yet"}. Bill status and votes:{" "}
          {status.retrievedAt ? `${status.source?.label}, retrieved ${formatDate(status.retrievedAt)}` : "not loaded yet"}.
        </p>
      </section>
    </>
  );
}
