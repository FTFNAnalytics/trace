import type { Metadata } from "next";
import Link from "next/link";
import { PartyTag } from "@/components/StanceBadge.tsx";
import { personKey } from "@/lib/ai-record.ts";
import { loadData } from "@/lib/data.ts";
import { GROUP_KIND_TEXT, MONEY_TYPE_HELP, MONEY_TYPE_TEXT, usd } from "@/lib/money.ts";
import { formatDate } from "@/lib/summary.ts";
import type { MemberMoney, MoneyFigure, MoneyRow, MoneyType } from "@/lib/types.ts";

export const metadata: Metadata = { title: "AI money and who else funds these members" };

function TypeTag({ t }: { t: MoneyType }) {
  return <span className={`type-tag type-${t}`} title={MONEY_TYPE_HELP[t]}>{MONEY_TYPE_TEXT[t]}</span>;
}

function Figures({ rows }: { rows: MoneyFigure[] }) {
  if (!rows.length) return null;
  return (
    <ul className="small">
      {rows.map((f, i) => (
        <li key={i}>
          <strong>{f.label}:</strong> {usd(f.amount)}
          {f.cycle && <> · {f.cycle} cycle</>}
          {f.asOf && <> · as of {formatDate(f.asOf)}</>}
          {f.note && <span className="muted"> · {f.note}</span>} · <a href={f.url}>{f.source}</a>
        </li>
      ))}
    </ul>
  );
}

function Rows({ title, rows }: { title: string; rows: MoneyRow[] }) {
  if (!rows.length) return null;
  return (
    <>
      <h4>{title}</h4>
      <div className="table-wrap">
        <table className="members money-table">
          <thead><tr><th>From</th><th className="num">Amount</th><th>Type</th><th>Cycle</th><th>Source</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.name}{r.note && <div className="small muted">{r.note}</div>}</td>
                <td className="num">{usd(r.amount)}</td>
                <td><TypeTag t={r.type} /></td>
                <td className="small">{r.cycle ?? ""}</td>
                <td className="small"><a href={r.url}>{r.source}</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function memberSeat(m: MemberMoney["member"]) {
  return m.chamber === "senate" ? `${m.state} Senate` : `${m.state}-${m.district === 0 ? "AL" : m.district ?? "?"}`;
}

export default function MoneyPage() {
  const { money } = loadData();
  const members = [...money.members].sort((a, b) => a.member.name.split(" ").pop()!.localeCompare(b.member.name.split(" ").pop()!));
  return (
    <>
      <p className="eyebrow">Context</p>
      <h1>AI money, and who else funds these members</h1>
      <p className="lede">
        Who gave what to whom: AI-industry super PACs and their funders, AI company PACs and executives, and the wider funding
        of members with an AI record. Every figure carries its cycle and source.
      </p>
      <div className="callout">
        <ul className="caveats">{money.caveats.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="small">Compiled {formatDate(money.compiledOn)}. Hover a type tag for its meaning.</p>
      </div>

      <section>
        <h2>The groups</h2>
        <p className="muted small">How each group describes itself, or how the cited reporting describes it, is shown as the source&rsquo;s words.</p>
        {money.groups.map((g) => (
          <details className="card person" key={g.name}>
            <summary>
              <strong>{g.name}</strong> <span className="muted small">{GROUP_KIND_TEXT[g.kind]}</span>
            </summary>
            <p className="small">{g.side}</p>
            <h4>Totals</h4>
            <Figures rows={g.totals} />
            {g.funders.length > 0 && (
              <>
                <h4>Funders</h4>
                <ul className="small">
                  {g.funders.map((f, i) => (
                    <li key={i}>
                      <strong>{f.name}:</strong> {usd(f.amount)}{f.note && <span className="muted"> · {f.note}</span>} · <a href={f.url}>{f.source}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {g.recipients.length > 0 && (
              <>
                <h4>Recipients ({g.recipients.length})</h4>
                <div className="table-wrap">
                  <table className="members money-table">
                    <thead><tr><th>Candidate</th><th className="num">Amount</th><th>Type</th><th>Cycle</th><th>Source</th></tr></thead>
                    <tbody>
                      {g.recipients.map((r, i) => (
                        <tr key={i}>
                          <td>
                            {r.member}{" "}
                            {(r.party === "D" || r.party === "R" || r.party === "I") && <PartyTag party={r.party} />}{" "}
                            <span className="muted small">{r.state}{r.chamber === "house" && r.district != null ? `-${r.district}` : r.chamber === "senate" ? " Senate" : ""}</span>
                            {r.note && <div className="small muted">{r.note}</div>}
                          </td>
                          <td className="num">{usd(r.amount)}</td>
                          <td><TypeTag t={r.type} /></td>
                          <td className="small">{r.cycle ?? ""}{r.asOf && <div className="muted">as of {formatDate(r.asOf)}</div>}</td>
                          <td className="small"><a href={r.url}>{r.source}</a></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </details>
        ))}
      </section>

      <section>
        <h2>Members: AI money and other funders</h2>
        <p className="muted small">
          Members with a record on past AI bills or named in AI-group spending. Their full record is on the{" "}
          <Link href="/camps">record page</Link>.
        </p>
        {members.map((m) => (
          <details className="card person" key={personKey(m.member)} id={`money-${personKey(m.member)}`}>
            <summary>
              <strong>{m.member.name}</strong> {m.member.party && <PartyTag party={m.member.party} />}{" "}
              <span className="muted small">{memberSeat(m.member)}</span>
            </summary>
            {m.committee && <p className="small muted">Campaign committee: {m.committee}{m.cycle && <> · {m.cycle} cycle</>}</p>}
            {m.totals.length > 0 && <><h4>Campaign totals</h4><Figures rows={m.totals} /></>}
            <Rows title="AI-industry money" rows={m.aiMoney} />
            <Rows title="Outside spending" rows={m.outside} />
            <Rows title="Top contributors (by employer)" rows={m.topContributors} />
            <Rows title="Top PACs" rows={m.topPacs} />
            <Rows title="Top industries" rows={m.topIndustries} />
            {m.gaps && <p className="small muted">Not found: {m.gaps}</p>}
          </details>
        ))}
      </section>

      <section>
        <h2>What we looked for and didn&rsquo;t find</h2>
        <ul className="notes small">{money.notFound.map((n) => <li key={n}>{n.replace(/^[a-z-]+: /, "")}</li>)}</ul>
        <p className="small muted">
          The OpenFEC API and OpenSecrets could not be reached while this was compiled, so most members have no top
          industries, contributors or PACs yet. Running <code>npm run ingest:money</code> with a free FEC key, anywhere the FEC API can be reached, fills them from the FEC Data from the FEC API or OpenSecrets would fill them.rsquo;s own data.
        </p>
      </section>
    </>
  );
}
