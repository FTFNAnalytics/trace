"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PartyTag, StanceBadge } from "@/components/StanceBadge.tsx";
import { LABEL_ORDER, LABEL_TEXT } from "@/lib/positions.ts";
import type { Basis, Chamber, PositionLabel } from "@/lib/types.ts";

export interface Row {
  bioguide: string;
  name: string;
  sortName: string;
  party: "D" | "R" | "I";
  chamber: Chamber;
  state: string;
  seat: string;
  label: PositionLabel;
  basis: Basis | null;
  conflicting: boolean;
  evidenceCount: number;
  latest: string | null;
  deciding: string | null;
  onRelevantCommittee: boolean;
  provisional: boolean;
}

type Filters = { q: string; chamber: string; party: string; state: string; position: string; basis: string; committee: boolean };
const EMPTY: Filters = { q: "", chamber: "", party: "", state: "", position: "", basis: "", committee: false };

export function MemberTable({ rows }: { rows: Row[] }) {
  const [f, setF] = useState<Filters>(EMPTY);

  // Read initial filters from the address (links from the bill page use ?chamber=&position=).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setF({
      ...EMPTY,
      q: p.get("q") ?? "",
      chamber: p.get("chamber") ?? "",
      party: p.get("party") ?? "",
      state: p.get("state") ?? "",
      position: p.get("position") ?? "",
      basis: p.get("basis") ?? "",
      committee: p.get("committee") === "1",
    });
  }, []);

  const states = useMemo(() => [...new Set(rows.map((r) => r.state))].sort(), [rows]);
  const shown = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return rows
      .filter((r) => (!q || r.name.toLowerCase().includes(q)) && (!f.chamber || r.chamber === f.chamber) && (!f.party || r.party === f.party))
      .filter((r) => (!f.state || r.state === f.state) && (!f.position || r.label === f.position) && (!f.basis || r.basis === f.basis))
      .filter((r) => !f.committee || r.onRelevantCommittee)
      .sort((a, b) => LABEL_ORDER.indexOf(a.label) - LABEL_ORDER.indexOf(b.label) || a.sortName.localeCompare(b.sortName));
  }, [rows, f]);

  const set = (patch: Partial<Filters>) => setF((prev) => ({ ...prev, ...patch }));

  return (
    <div>
      <div className="filters">
        <input type="search" placeholder="Search by name" value={f.q} onChange={(e) => set({ q: e.target.value })} aria-label="Search by name" />
        <select value={f.chamber} onChange={(e) => set({ chamber: e.target.value })} aria-label="Chamber">
          <option value="">Both chambers</option>
          <option value="house">House</option>
          <option value="senate">Senate</option>
        </select>
        <select value={f.party} onChange={(e) => set({ party: e.target.value })} aria-label="Party">
          <option value="">All parties</option>
          <option value="D">Democrat</option>
          <option value="R">Republican</option>
          <option value="I">Independent</option>
        </select>
        <select value={f.state} onChange={(e) => set({ state: e.target.value })} aria-label="State">
          <option value="">All states</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={f.position} onChange={(e) => set({ position: e.target.value })} aria-label="Position">
          <option value="">Any position</option>
          {LABEL_ORDER.map((l) => <option key={l} value={l}>{LABEL_TEXT[l]}</option>)}
        </select>
        <select value={f.basis} onChange={(e) => set({ basis: e.target.value })} aria-label="Basis">
          <option value="">Stated or inferred</option>
          <option value="stated">Stated only</option>
          <option value="inferred">Inferred only</option>
        </select>
        <label className="check">
          <input type="checkbox" checked={f.committee} onChange={(e) => set({ committee: e.target.checked })} /> On a relevant committee
        </label>
        {JSON.stringify(f) !== JSON.stringify(EMPTY) && <button onClick={() => setF(EMPTY)}>Clear</button>}
      </div>
      <p className="muted small">{shown.length} of {rows.length} members</p>
      <div className="table-wrap">
        <table className="members">
          <thead>
            <tr>
              <th>Member</th>
              <th>Seat</th>
              <th>Position</th>
              <th>Based on</th>
              <th className="num">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.bioguide}>
                <td>
                  <Link href={`/members/${r.bioguide}`}>{r.name}</Link> <PartyTag party={r.party} />
                  {r.onRelevantCommittee && <span className="tag" title="Sits on a committee relevant to the bill">committee</span>}
                  {r.provisional && <span className="tag" title="From the bill breakdown; full roster not loaded">provisional</span>}
                </td>
                <td>{r.seat}</td>
                <td><StanceBadge label={r.label} basis={r.basis} conflicting={r.conflicting} /></td>
                <td className="small muted">{r.deciding ?? "—"}</td>
                <td className="num">{r.evidenceCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
