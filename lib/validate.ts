import type { Statement } from "./types.ts";

const STANCES = new Set(["support", "oppose", "undecided"]);
const BASES = new Set(["stated", "inferred"]);
const SCOPES = new Set(["bill", "subject"]);

/** Every statement must cite a public URL; inferred ones must say why. */
export function validateStatements(statements: Statement[]): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const s of statements) {
    const at = s.id || "(missing id)";
    if (!s.id) problems.push(`${at}: id is required`);
    else if (ids.has(s.id)) problems.push(`${at}: duplicate id`);
    ids.add(s.id);
    if (!/^https:\/\//.test(s.url ?? "")) problems.push(`${at}: url must be an https link to the source`);
    if (!s.sourceName) problems.push(`${at}: sourceName is required`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date ?? "")) problems.push(`${at}: date must be YYYY-MM-DD`);
    if (!STANCES.has(s.stance)) problems.push(`${at}: stance must be support, oppose or undecided`);
    if (!BASES.has(s.basis)) problems.push(`${at}: basis must be stated or inferred`);
    if (!SCOPES.has(s.scope)) problems.push(`${at}: scope must be bill or subject`);
    if (s.basis === "inferred" && !s.reasoning) problems.push(`${at}: inferred statements need reasoning`);
    if (!s.summary) problems.push(`${at}: summary is required`);
    if (!s.member?.name || !s.member?.state || !s.member?.chamber) problems.push(`${at}: member needs name, state and chamber`);
    if (s.checkedOn !== null && s.checkedOn !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(s.checkedOn)) problems.push(`${at}: checkedOn must be YYYY-MM-DD or null`);
  }
  return problems;
}
