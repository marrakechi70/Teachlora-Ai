import type { PromptConfig } from '../types/teachlora';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deterministic 32-bit FNV-1a hex fingerprint for fast client-side duplicate checks.
 */
export function computePromptFingerprint(config: Pick<PromptConfig, 'subject' | 'topic' | 'resourceType' | 'gradeLevel' | 'contentLanguage' | 'visualStyle'>): string {
  const canonical = [
    normalizeText(config.subject),
    normalizeText(config.topic),
    config.resourceType,
    normalizeText(config.gradeLevel),
    config.contentLanguage.toLowerCase(),
    config.visualStyle,
  ].join('|');

  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `FP-${(hash >>> 0).toString(16).padStart(8, '0').toUpperCase()}`;
}

export function computeTextSimilarity(a: string, b: string): number {
  const setA = new Set(normalizeText(a).split(' ').filter((t) => t.length > 2));
  const setB = new Set(normalizeText(b).split(' ').filter((t) => t.length > 2));
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  matchType: 'exact-fingerprint' | 'high-similarity' | 'none';
  matchedTitle?: string;
  similarityScore: number;
}

export function detectPromptDuplicate(
  candidateFingerprint: string,
  candidateTopic: string,
  existingItems: Array<{ title: string; fingerprint: string; topic?: string }>
): DuplicateCheckResult {
  for (const item of existingItems) {
    if (item.fingerprint === candidateFingerprint) {
      return {
        isDuplicate: true,
        matchType: 'exact-fingerprint',
        matchedTitle: item.title,
        similarityScore: 1,
      };
    }
  }

  let bestScore = 0;
  let bestTitle: string | undefined;
  for (const item of existingItems) {
    const compareTarget = item.topic || item.title;
    const score = computeTextSimilarity(candidateTopic, compareTarget);
    if (score > bestScore) {
      bestScore = score;
      bestTitle = item.title;
    }
  }

  if (bestScore >= 0.82) {
    return {
      isDuplicate: true,
      matchType: 'high-similarity',
      matchedTitle: bestTitle,
      similarityScore: Number(bestScore.toFixed(2)),
    };
  }

  return {
    isDuplicate: false,
    matchType: 'none',
    similarityScore: Number(bestScore.toFixed(2)),
  };
}
