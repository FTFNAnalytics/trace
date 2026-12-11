import type { Metadata } from "next";
import { billKey, billLabel, congressEndDate } from "@/lib/bills.ts";
import { loadData } from "@/lib/data.ts";
import { ALSO_KNOW, processSteps, SOURCES, type SourceId, whereNow } from "@/lib/process.ts";
import { formatDate, stages } from "@/lib/summary.ts";

export const metadata: Metadata = { title: "How a bill becomes law" };

export default function ProcessPage() {
  const { bill, status } = loadData();
  const st = status.bills[billKey(bill)];
  const steps = processSteps(bill.originChamber);
  const stageMap = Object.fromEntries(stages(bill.introducedDate, bill.originChamber, st).map((s) => [s.key, s]));
  const now = whereNow(steps, stageMap, {
    referredTo: bill.referredTo,
    statusLoaded: Boolean(st),
    asOf: formatDate(status.retrievedAt ?? "2026-12-11"),
    congress: bill.congress,
    congressEnds: formatDate(congressEndDate(bill.congress)),
  });

  return (
    <article>
      <h1>How a bill becomes law</h1>
      <p className="lede">
        The path every bill takes through Congress, with where {bill.shortTitle} ({billLabel(bill)}) is now.
      </p>

      <section className="card now-card">
        <p className="eyebrow">{billLabel(bill)} now</p>
        <h2>{now.headline}</h2>
        <p>{now.detail}</p>
      </section>

      <ol className="process">
        {steps.map((s, i) => {
          const state = now.doneStepIds.includes(s.id) ? "done" : s.id === now.currentStepId ? "current" : "ahead";
          const stage = s.stageKey ? stageMap[s.stageKey] : undefined;
          return (
            <li key={s.id} className={`step step-${state}`}>
              <div className="step-num" aria-hidden>{i + 1}</div>
              <div>
                <h2>
                  {s.title}
                  {state === "current" && <span className="tag tag-now">{billLabel(bill)} is here</span>}
                  {state === "done" && stage?.date && <span className="tag">done {formatDate(stage.date)}</span>}
                </h2>
                <p>{s.what}</p>
                <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <Cite ids={s.sources} />
              </div>
            </li>
          );
        })}
      </ol>

      <section>
        <h2>Also worth knowing</h2>
        <div className="grid-2">
          {ALSO_KNOW.map((a) => (
            <div className="card" key={a.id}>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              <Cite ids={a.sources} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Sources</h2>
        <ul>
          {Object.values(SOURCES).map((s) => (
            <li key={s.url}><a href={s.url}>{s.label}</a></li>
          ))}
        </ul>
      </section>
    </article>
  );
}

function Cite({ ids }: { ids: readonly SourceId[] }) {
  if (!ids.length) return null;
  return (
    <p className="small muted">
      Source: {ids.map((id, i) => (
        <span key={id}>{i > 0 && "; "}<a href={SOURCES[id].url}>{SOURCES[id].label.split(",")[0]}</a></span>
      ))}
    </p>
  );
}
