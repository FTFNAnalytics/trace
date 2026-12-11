import type { Metadata } from "next";
import { loadData } from "@/lib/data.ts";
import { seatLabel } from "@/lib/members.ts";
import { MemberTable, type Row } from "./MemberTable.tsx";

export const metadata: Metadata = { title: "Members" };

export default function MembersPage() {
  const { members, positions, roster } = loadData();
  const rows: Row[] = members.map((m) => {
    const p = positions.get(m.bioguide)!;
    return {
      bioguide: m.bioguide,
      name: m.name,
      sortName: `${m.lastName} ${m.firstName}`,
      party: m.party,
      chamber: m.chamber,
      state: m.state,
      seat: seatLabel(m),
      label: p.label,
      basis: p.basis,
      conflicting: p.conflicting,
      evidenceCount: p.evidence.length,
      latest: p.evidence[0]?.date ?? null,
      deciding: p.deciding?.label ?? null,
      onRelevantCommittee: p.relevantCommittees.length > 0,
      provisional: Boolean(m.provisional),
    };
  });
  return (
    <>
      <h1>Members</h1>
      <p className="muted">
        {roster.retrievedAt
          ? "Every sitting member of the House and Senate, with their position on the bill and the evidence behind it."
          : "The full roster has not been loaded yet, so only the bill's sponsors are listed."}
      </p>
      <MemberTable rows={rows} />
    </>
  );
}
