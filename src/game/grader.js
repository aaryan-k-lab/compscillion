// Answer grading. Pure functions, no DOM, so tests run in Node.

/** Two forms of the answer: whitespace removed, and also - _ . ' ` " removed. */
export const normalize = s => {
  const compact = s.toLowerCase().replace(/\s+/g, '');
  return [compact, compact.replace(/[-_.'`"]/g, '')];
};

/** Points (0/15/40/75/100) from the question's regex tiers; first matching tier wins. */
export function localGrade(question, answer) {
  const forms = normalize(answer.trim());
  if (!forms[0]) return 0;
  for (const [points, re] of question.tiers) {
    if (forms.some(f => re.test(f))) return points;
  }
  return 0;
}

/** Snap a 0–100 precision score to the nearest tier. */
export const snapToTier = s => (s >= 90 ? 100 : s >= 65 ? 75 : s >= 35 ? 40 : s >= 10 ? 15 : 0);

/**
 * Grade with the local bank first. If it rejects the answer and an LLM grader is set
 * (window.LLM_GRADER = async (promptText, answer) => ({ score: 0..100 })), ask it.
 */
export async function gradeAnswerWithLLM(question, userAnswer, llm = globalThis.LLM_GRADER) {
  const local = localGrade(question, userAnswer);
  if (local || typeof llm !== 'function') return local;
  try {
    const { score } = await llm(question.prompt, userAnswer);
    return snapToTier(Number(score) || 0);
  } catch {
    return 0;
  }
}
