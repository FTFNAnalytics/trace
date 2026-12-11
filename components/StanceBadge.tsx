import { LABEL_TEXT } from "@/lib/positions.ts";
import type { Basis, PositionLabel } from "@/lib/types.ts";

export function StanceBadge({ label, basis, conflicting, large }: { label: PositionLabel; basis: Basis | null; conflicting?: boolean; large?: boolean }) {
  return (
    <span className={`badge stance-${label}${large ? " badge-lg" : ""}`}>
      {LABEL_TEXT[label]}
      {basis && <span className={`basis basis-${basis}`}>{basis}</span>}
      {conflicting && label !== "mixed-signals" && <span className="basis basis-conflict" title="Stated evidence points both ways">conflicting</span>}
    </span>
  );
}

export function PartyTag({ party }: { party: "D" | "R" | "I" }) {
  return <span className={`party party-${party}`}>{party}</span>;
}
