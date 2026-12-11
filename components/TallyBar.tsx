import Link from "next/link";
import { LABEL_ORDER, LABEL_TEXT } from "@/lib/positions.ts";
import type { PositionLabel } from "@/lib/types.ts";

export function TallyBar({ counts, total, hrefBase }: { counts: Record<PositionLabel, number>; total: number; hrefBase: string }) {
  return (
    <div>
      <div className="tally" role="img" aria-label={LABEL_ORDER.map((l) => `${LABEL_TEXT[l]} ${counts[l]}`).join(", ")}>
        {LABEL_ORDER.filter((l) => counts[l] > 0).map((l) => (
          <span key={l} className={`seg stance-${l}`} style={{ flexGrow: counts[l] }} title={`${LABEL_TEXT[l]}: ${counts[l]}`} />
        ))}
      </div>
      <ul className="legend">
        {LABEL_ORDER.map((l) => (
          <li key={l}>
            <Link href={`${hrefBase}&position=${l}`}>
              <span className={`dot stance-${l}`} />
              {LABEL_TEXT[l]} <strong>{counts[l]}</strong>
            </Link>
          </li>
        ))}
      </ul>
      <p className="muted small">{total} members</p>
    </div>
  );
}
