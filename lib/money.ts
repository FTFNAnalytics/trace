import type { MoneyType } from "./types.ts";

export const MONEY_TYPE_TEXT: Record<MoneyType, string> = {
  direct: "direct",
  "direct-pac": "direct PAC",
  "employee-aggregate": "employees",
  "industry-aggregate": "industry total",
  bundled: "bundled",
  "outside-for": "outside, for",
  "outside-against": "outside, against",
};

export const MONEY_TYPE_HELP: Record<MoneyType, string> = {
  direct: "Money given to the member's own campaign committee, capped by law.",
  "direct-pac": "A PAC's contribution to the member's campaign committee, capped by law.",
  "employee-aggregate": "Personal gifts from people who list that employer, sometimes combined with the company PAC. Not company money unless marked as a PAC.",
  "industry-aggregate": "Itemized gifts from individuals, grouped by the industry of their employer.",
  bundled: "Individual gifts routed through a conduit and credited to it.",
  "outside-for": "Independent spending by a super PAC or group to support the member. The member does not control it.",
  "outside-against": "Independent spending by a super PAC or group to oppose the member. The member does not control it.",
};

export function usd(n: number | null): string {
  if (n === null) return "Not disclosed";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export const GROUP_KIND_TEXT = {
  "super-pac": "Super PAC",
  "dark-money": "Nonprofit (donors not disclosed)",
  "company-pac": "Company PAC",
  other: "Other",
} as const;
