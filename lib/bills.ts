import type { BillRef, BillType } from "./types.ts";

const TYPE_LABEL: Record<BillType, string> = {
  hr: "H.R.",
  s: "S.",
  hjres: "H.J.Res.",
  sjres: "S.J.Res.",
  hconres: "H.Con.Res.",
  sconres: "S.Con.Res.",
  hres: "H.Res.",
  sres: "S.Res.",
};

const CONGRESS_GOV_TYPE: Record<BillType, string> = {
  hr: "house-bill",
  s: "senate-bill",
  hjres: "house-joint-resolution",
  sjres: "senate-joint-resolution",
  hconres: "house-concurrent-resolution",
  sconres: "senate-concurrent-resolution",
  hres: "house-resolution",
  sres: "senate-resolution",
};

export function billKey(b: BillRef): string {
  return `${b.congress}-${b.type}-${b.number}`;
}

export function billLabel(b: BillRef): string {
  return `${TYPE_LABEL[b.type]} ${b.number}`;
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function congressGovBillUrl(b: BillRef, tab?: "cosponsors" | "all-actions" | "text"): string {
  const base = `https://www.congress.gov/bill/${ordinal(b.congress)}-congress/${CONGRESS_GOV_TYPE[b.type]}/${b.number}`;
  return tab ? `${base}/${tab}` : base;
}

/** The 119th Congress ends 3 Jan 2027; Congresses start on 3 Jan of odd years. */
export function congressEndDate(congress: number): string {
  const startYear = 1789 + (congress - 1) * 2;
  return `${startYear + 2}-01-03`;
}
