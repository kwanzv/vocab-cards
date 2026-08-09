/**
 * Normalize student gap-fill input for fair classroom checking:
 * trim, collapse internal whitespace, lowercase.
 */
export function normalizeAnswer(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function cleanWord(value: string): string {
  return normalizeAnswer(value).replace(/[^a-z'\s-]/g, "");
}

/**
 * Strip light inflection so "protects" / "protected" relate to "protect".
 * Good enough for classroom headword matching — not a full stemmer.
 */
export function roughLemma(value: string): string {
  let normalized = cleanWord(value);
  if (!normalized) return "";
  // Only stem single tokens.
  normalized = normalized.split(/[\s/-]+/)[0] || "";
  if (normalized.length <= 3) return normalized;

  const suffixes = [
    "ation",
    "tion",
    "sion",
    "ment",
    "ness",
    "able",
    "ible",
    "ous",
    "ive",
    "ing",
    "ies",
    "ied",
    "ers",
    "est",
    "ed",
    "es",
    "ly",
    "er",
    "s",
  ] as const;

  for (const suffix of suffixes) {
    if (
      normalized.endsWith(suffix) &&
      normalized.length - suffix.length >= 3
    ) {
      return normalized.slice(0, -suffix.length);
    }
  }

  return normalized;
}

function tokens(value: string): string[] {
  return cleanWord(value)
    .split(/[\s/-]+/)
    .map((part) => part.replace(/^[^a-z']+|[^a-z']+$/g, ""))
    .filter(Boolean);
}

/** True when two single words look like the same vocabulary item. */
function wordsRelated(a: string, b: string): boolean {
  const left = cleanWord(a);
  const right = cleanWord(b);
  if (!left || !right) return false;
  if (left === right) return true;

  // protect / protects / protected / protecting / protection
  const shorter = left.length <= right.length ? left : right;
  const longer = left.length > right.length ? left : right;
  if (shorter.length >= 4 && longer.startsWith(shorter)) {
    return true;
  }

  const leftLemma = roughLemma(left);
  const rightLemma = roughLemma(right);
  if (leftLemma && rightLemma && leftLemma === rightLemma) {
    return true;
  }

  if (
    leftLemma.length >= 4 &&
    rightLemma.length >= 4 &&
    (leftLemma.startsWith(rightLemma) || rightLemma.startsWith(leftLemma))
  ) {
    return true;
  }

  return false;
}

/**
 * True when `candidate` is the same vocabulary item as a forbidden headword
 * (exact match, multi-word overlap, prefix/inflection).
 */
export function isSameVocabularyItem(
  candidate: string,
  ...forbiddenWords: string[]
): boolean {
  const candidateNorm = normalizeAnswer(candidate);
  if (!candidateNorm) return false;

  const candidateTokens = tokens(candidate);

  for (const word of forbiddenWords) {
    const forbiddenNorm = normalizeAnswer(word);
    if (!forbiddenNorm) continue;

    if (candidateNorm === forbiddenNorm) return true;
    if (wordsRelated(candidateNorm, forbiddenNorm)) return true;

    const forbiddenTokens = tokens(word);
    if (candidateTokens.length === 0 || forbiddenTokens.length === 0) {
      continue;
    }

    // Multi-word headword: any shared related token counts as the target word.
    if (
      candidateTokens.some((token) =>
        forbiddenTokens.some((forbidden) => wordsRelated(token, forbidden)),
      )
    ) {
      return true;
    }
  }

  return false;
}

/**
 * True when the student response matches the main answer
 * or any accepted alternate (case-insensitive).
 */
export function isAnswerCorrect(
  studentAnswer: string,
  answer: string,
  acceptedAnswers: string[] = [],
): boolean {
  const normalized = normalizeAnswer(studentAnswer);
  if (!normalized) return false;

  const candidates = [answer, ...acceptedAnswers]
    .map(normalizeAnswer)
    .filter(Boolean);

  return candidates.includes(normalized);
}
