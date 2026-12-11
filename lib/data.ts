import { readFileSync } from "node:fs";
import { join } from "node:path";
import { billKey } from "./bills.ts";
import { withProvisionalSponsors } from "./members.ts";
import { computePositions } from "./positions.ts";
import type { AiBillsFile, BillBreakdown, MoneyFile, Member, Position, RosterFile, StatementsFile, StatusFile } from "./types.ts";

const read = <T,>(file: string): T => JSON.parse(readFileSync(join(process.cwd(), "data", file), "utf8"));

export interface AppData {
  bill: BillBreakdown;
  roster: RosterFile;
  members: Member[];
  status: StatusFile;
  statements: StatementsFile;
  aiBills: AiBillsFile;
  money: MoneyFile;
  positions: Map<string, Position>;
  /** True once Congress.gov has returned the bill. */
  billConfirmed: boolean;
}

let cache: AppData | null = null;

export function loadData(): AppData {
  if (cache) return cache;
  const bill = read<BillBreakdown>("bill.json");
  const roster = read<RosterFile>("members.json");
  const status = read<StatusFile>("bill-status.json");
  const statements = read<StatementsFile>("statements.json");
  const aiBills = read<AiBillsFile>("ai-bills.json");
  const money = read<MoneyFile>("money.json");
  const members = withProvisionalSponsors(roster.members, bill).sort(
    (a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName),
  );
  const positions = computePositions({ bill, roster: members, status, statements: statements.statements, aiBills });
  cache = { bill, roster, members, status, statements, aiBills, money, positions, billConfirmed: Boolean(status.bills[billKey(bill)]) };
  return cache;
}
