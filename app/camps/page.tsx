import type { Metadata } from "next";
import Link from "next/link";
import { RecordItemView } from "@/components/RecordItem.tsx";
import { PartyTag } from "@/components/StanceBadge.tsx";
import { camps, peopleRecords, type PersonRecord } from "@/lib/ai-record.ts";
import { loadData } from "@/lib/data.ts";
import { formatDate } from "@/lib/summary.ts";

export const metadata: Metadata = { title: "Who has a record on each side" };

function seat(p: PersonRecord) {
  return p.chamber === "senate" ? `${p.state} Senate` : `${p.state}-${p.district === 0 ? "AL" : p.district ?? "?"}`;
}

function Person({ p, show }: { p: PersonRecord; show: "restrict" | "open" | "all" }) {
  const items = show === "all" ? p.items : p.items.filter((i) => i.side === show);
  const rest = p.items.length - items.length;
  return (
    <details className="card person">
      <summary>
        <strong>{p.name}</strong> {p.party && <PartyTag party={p.party} />} <span className="muted small">{seat(p)}</span>{" "}
        <span className="small">
          {p.restrict > 0 && <span className="signal signal-support">{p.restrict} toward limits</span>}{" "}
          {p.open > 0 && <span className="signal signal-oppose">{p.open} toward open access</span>}
        </span>
      </summary>
      <ul className="evidence">{items.map((it, i) => <RecordItemView key={i} item={it} />)}</ul>
      {rest > 0 && <p className="small muted">{rest} other record item{rest === 1 ? "" : "s"} that don&rsquo;t point either way are on the <Link href="/ai-bills">AI bills page</Link>.</p>}
    </details>
  );
}

export default function CampsPage() {
  const { aiBills, bill } = loadData();
  const people = peopleRecords(aiBills);
  const c = camps(people);
  return (
    <>
      <p className="eyebrow">Context</p>
      <h1>Who has a record on each side</h1>
      <p className="lede">
        Members of Congress grouped by what their cited record on past AI bills and statements points to. This is a record,
        not a prediction of how anyone will act on {bill.shortTitle}.
      </p>
      <div className="callout small">
        <p>
          A record item points <strong>toward limits like TRACE&rsquo;s</strong> when the member backed a bill that points the same
          way as TRACE, voted against one that points the other way, or made a statement favouring such limits. It points{" "}
          <strong>toward open access</strong> in the reverse cases, or when the member defended open models. Bills that don&rsquo;t
          point either way are left out of the grouping. Party is shown as a fact and is never used to place anyone.
        </p>
        <p>
          Counts are numbers of bills or statements, not strength of view. Several actions on one bill count once.
          Compiled {formatDate(aiBills.compiledOn)} from the sources linked under each name.
        </p>
      </div>

      <section>
        <h2>Record points toward limits like TRACE&rsquo;s ({c.restrict.length})</h2>
        {c.restrict.map((p) => <Person key={p.key} p={p} show="restrict" />)}
      </section>
      <section>
        <h2>Record points toward open access ({c.open.length})</h2>
        {c.open.map((p) => <Person key={p.key} p={p} show="open" />)}
      </section>
      <section>
        <h2>Record points both ways ({c.both.length})</h2>
        <p className="muted small">Each member appears once, with every item on both sides.</p>
        {c.both.map((p) => <Person key={p.key} p={p} show="all" />)}
      </section>
      <section>
        <h2>Record on related bills only ({c.neither.length})</h2>
        <p className="muted small">These members have a record on AI bills that don&rsquo;t point either way on TRACE, or only made mixed statements.</p>
        {c.neither.map((p) => <Person key={p.key} p={p} show="all" />)}
      </section>
    </>
  );
}
