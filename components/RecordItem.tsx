import type { RecordItem as Item } from "@/lib/ai-record.ts";
import { formatDate } from "@/lib/summary.ts";

const SIDE_TEXT = { restrict: "points toward limits like TRACE's", open: "points toward open access" } as const;

export function RecordItemView({ item }: { item: Item }) {
  return (
    <li>
      <div className="ev-head">
        <strong>{item.label}</strong>
        <span className={`basis basis-${item.basis}`}>{item.basis}</span>
        {item.date && <span className="ev-date">{formatDate(item.date)}</span>}
      </div>
      <p className="small">
        {item.detail}
        {item.side && <> <span className={`signal signal-${item.side === "restrict" ? "support" : "oppose"}`}>{SIDE_TEXT[item.side]}</span></>}
      </p>
      {item.quote && <blockquote>&ldquo;{item.quote}&rdquo;</blockquote>}
      {item.basis === "inferred" && item.reasoning && <p className="small muted">Why inferred: {item.reasoning}</p>}
      <p className="source">Source: <a href={item.url}>{item.sourceName}</a></p>
    </li>
  );
}
