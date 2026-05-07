import type { LintResult } from "../types/market";

const TIME_ANCHOR_RE =
  /\d{4}|\b(january|february|march|april|may|june|july|august|september|october|november|december|q[1-4])\b/i;
const VAGUE_RE = /\b(significantly|many|soon|major|large|mostly|recently)\b/i;
const PRONOUN_RE = /\b(it|they|he|she)\b/i;
const SUBJECTIVE_RE = /\b(feels?|seems?|appears?|looks? like)\b/i;

export function lintQuestion(question: string, condition = "", outcomes: string[] = [], resolutionSource = ""): LintResult[] {
  const out: LintResult[] = [];
  const q = (question || "").trim();
  const c = (condition || "").trim();

  if (q.length < 20) out.push({ severity: "error", code: "QUESTION_TOO_SHORT", message: "Question must be at least 20 characters." });
  if (!q.includes("?")) out.push({ severity: "error", code: "QUESTION_NO_QMARK", message: "Question must include a question mark." });
  if (!outcomes.length) out.push({ severity: "error", code: "OUTCOME_EMPTY", message: "Define at least one outcome." });
  if (!resolutionSource.trim()) out.push({ severity: "error", code: "SOURCE_MISSING", message: "Resolution source is required." });

  if (!TIME_ANCHOR_RE.test(q)) out.push({ severity: "warn", code: "NO_TIME_ANCHOR", message: "No clear time anchor found in question." });
  if (VAGUE_RE.test(q)) out.push({ severity: "warn", code: "VAGUE_QUALIFIER", message: "Question contains subjective qualifier(s)." });
  if (PRONOUN_RE.test(q)) out.push({ severity: "warn", code: "UNDEFINED_PRONOUN", message: "Question may contain undefined pronouns." });
  if (SUBJECTIVE_RE.test(c)) out.push({ severity: "warn", code: "SUBJECTIVE_CONDITION", message: "Resolution condition appears subjective." });

  const referencesOutcome = outcomes.some((o) => o.trim() && new RegExp(o.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(c));
  if (outcomes.length && !referencesOutcome) {
    out.push({ severity: "warn", code: "CONDITION_OUTCOME_MISMATCH", message: "Resolution condition does not reference defined outcomes." });
  }
  return out;
}
