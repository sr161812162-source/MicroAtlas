import { CONCEPT_NODES, OUT_OF_SCOPE_PATTERNS } from '../data/chapter1';
import type { SearchResult } from '../types/concept';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'are',
  'but',
  'not',
  'you',
  'all',
  'can',
  'had',
  'was',
  'one',
  'our',
  'out',
  'about',
  'what',
  'how',
  'why',
  'with',
  'from',
  'that',
  'this',
  'into',
  'your',
  'used',
  'does',
  'show',
  'tell',
  'explain',
  'give',
]);

export function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeQuery(raw: string): string[] {
  const normalized = normalizeQuery(raw);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export function detectOutOfScopeTopic(raw: string): string | null {
  const normalized = normalizeQuery(raw);
  if (!normalized) return null;

  for (const group of OUT_OF_SCOPE_PATTERNS) {
    for (const pattern of group.patterns) {
      if (normalized.includes(pattern)) {
        return group.label;
      }
    }
  }
  return null;
}

/**
 * Matches user queries strictly against Chapter 1 ("Applications of Micro-organisms").
 * Returns ranked matches plus an out-of-scope chapter warning if the query targets Chapters 2–9.
 */
export function searchChapter1(raw: string, limit = 6): SearchResult {
  const normalized = normalizeQuery(raw);
  if (!normalized) {
    return { matches: [], outOfScopeTopic: null };
  }

  const outOfScopeTopic = detectOutOfScopeTopic(raw);
  const tokens = tokenizeQuery(raw);
  const scored: SearchResult['matches'] = [];

  for (const node of CONCEPT_NODES) {
    const titleLower = node.title.toLowerCase();
    const summaryLower = node.summary.toLowerCase();
    const sectionLower = node.section.toLowerCase();
    const keyPointsText = node.keyPoints.join(' ').toLowerCase();
    const examplesText = (node.examples ?? []).join(' ').toLowerCase();
    const tableText = node.table
      ? `${node.table.caption} ${node.table.rows.flat().join(' ')}`.toLowerCase()
      : '';
    const extraText = node.extraKnowledge
      ? `${node.extraKnowledge.title} ${node.extraKnowledge.body}`.toLowerCase()
      : '';
    const stepsText = (node.steps ?? [])
      .map((s) => `${s.title} ${s.detail} ${s.temp ?? ''}`)
      .join(' ')
      .toLowerCase();

    let score = 0;
    let reason = '';

    if (titleLower === normalized) {
      score += 120;
      reason = 'Exact topic match';
    } else if (titleLower.includes(normalized)) {
      score += 75;
      reason = 'Matches topic title';
    }

    for (const kw of node.keywords) {
      const kwLower = kw.toLowerCase();
      if (kwLower === normalized) {
        score += 95;
        reason = reason || `Matches "${kw}"`;
      } else if (normalized.includes(kwLower) && kwLower.length >= 4) {
        score += 55;
        reason = reason || `Covers "${kw}"`;
      } else if (kwLower.includes(normalized) && normalized.length >= 3) {
        score += 42;
        reason = reason || `Related to "${kw}"`;
      }
    }

    if (sectionLower === normalized) {
      score += 70;
      reason = reason || `Section ${node.section}`;
    }

    for (const token of tokens) {
      if (titleLower.includes(token)) {
        score += 24;
        reason = reason || 'Matches title';
      } else if (node.keywords.some((kw) => kw.toLowerCase().includes(token))) {
        score += 16;
        reason = reason || 'Key term match';
      } else if (examplesText.includes(token)) {
        score += 12;
        reason = reason || 'Example match';
      } else if (summaryLower.includes(token)) {
        score += 9;
        reason = reason || 'Definition match';
      } else if (keyPointsText.includes(token)) {
        score += 7;
        reason = reason || 'Content match';
      } else if (tableText.includes(token) || stepsText.includes(token) || extraText.includes(token)) {
        score += 6;
        reason = reason || 'Table / activity match';
      }
    }

    if (score > 0) {
      scored.push({
        node,
        score,
        reason: reason || `Chapter 1 (${node.pageRef})`,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.node.title.localeCompare(b.node.title));

  // If query clearly matched a later chapter and only weakly matched generic words like "plant" or "disease", suppress misleading matches
  if (outOfScopeTopic && (scored.length === 0 || scored[0].score < 35)) {
    return { matches: [], outOfScopeTopic };
  }

  return {
    matches: scored.slice(0, limit),
    outOfScopeTopic: scored.length === 0 ? outOfScopeTopic : null,
  };
}
