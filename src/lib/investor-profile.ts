// Pure logic for the investor profile (suitability) questionnaire: no React,
// no storage. Equivalent to the API (Análise do Perfil do Investidor) that
// Brazil's CVM requires before recommending or allowing certain operations.

// The questions, the options and the categories are text: they are in the dictionary
// (profile.investorProfile), by the ids below.

export const INVESTOR_CATEGORIES = ["conservador", "moderado", "arrojado"] as const;
export type InvestorCategory = (typeof INVESTOR_CATEGORIES)[number];

/** Each question with the weight of its options, in the order the dictionary lists them. */
export const QUIZ_QUESTIONS = (
  [
    "objetivo",
    "horizonte",
    "experiencia",
    "percentual-patrimonio",
    "renda-mensal",
    "reserva-emergencia",
    "reacao-queda",
    "tolerancia-risco",
  ] as const
).map((id) => ({ id, weights: [1, 2, 3, 4] as const }));

export const SCORE_MIN = QUIZ_QUESTIONS.reduce(
  (sum, q) => sum + Math.min(...q.weights),
  0,
);
export const SCORE_MAX = QUIZ_QUESTIONS.reduce(
  (sum, q) => sum + Math.max(...q.weights),
  0,
);

export function categorizeScore(score: number): InvestorCategory {
  const span = SCORE_MAX - SCORE_MIN;
  const conservadorLimit = SCORE_MIN + span / 3;
  const moderadoLimit = SCORE_MIN + (span * 2) / 3;
  if (score <= conservadorLimit) return "conservador";
  if (score <= moderadoLimit) return "moderado";
  return "arrojado";
}

// ---------------------------------------------------------------------------
// Persistence (see InvestorProfileContext): only the aggregate result is
// saved, never the individual answers.
// ---------------------------------------------------------------------------

export type InvestorProfileResult = {
  category: InvestorCategory;
  score: number;
  completedAt: string; // ISO date
};

export function isInvestorProfileResult(value: unknown): value is InvestorProfileResult {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    INVESTOR_CATEGORIES.some((category) => category === candidate.category) &&
    typeof candidate.score === "number" &&
    typeof candidate.completedAt === "string"
  );
}
