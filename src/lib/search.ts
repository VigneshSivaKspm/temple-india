import type { Destination } from "./types.ts";

/**
 * Normalizes Indic / South Indian transliteration variants so alternate spellings
 * like "Pillayar Patti", "Tirupathi", "Guruvayur", "Gujrat", "Rameshwaram", and "Hardwar"
 * match canonical destination names and aliases reliably.
 */
export function normalizeSearchTerm(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function phoneticKey(raw: string): string {
  const clean = normalizeSearchTerm(raw).replace(/\s+/g, "");
  return clean
    .replace(/zh/g, "l")
    .replace(/th/g, "t")
    .replace(/dh/g, "d")
    .replace(/bh/g, "b")
    .replace(/ph/g, "p")
    .replace(/sh/g, "s")
    .replace(/oo/g, "u")
    .replace(/ee/g, "i")
    .replace(/aa/g, "a")
    .replace(/y/g, "i")
    .replace(/([a-z])\1+/g, "$1");
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

export interface DestinationSearchMatch {
  destination: Destination;
  score: number;
  matchedAlias: string | null;
}

export function searchDestinations(
  destinations: Destination[],
  rawQuery: string
): DestinationSearchMatch[] {
  const query = normalizeSearchTerm(rawQuery);
  if (!query) {
    return destinations.map((destination, idx) => ({
      destination,
      score: 1000 - idx,
      matchedAlias: null,
    }));
  }

  const queryNoSpace = query.replace(/\s+/g, "");
  const queryPhonetic = phoneticKey(query);

  const results: DestinationSearchMatch[] = [];

  for (const destination of destinations) {
    const candidates = [
      { label: destination.name, weight: 10 },
      { label: destination.slug.replace(/-/g, " "), weight: 8 },
      ...destination.aliases.map((alias) => ({ label: alias, weight: 7 })),
      ...destination.subAreas.map((area) => ({ label: area, weight: 6 })),
      { label: destination.stateOrCountry, weight: 3 },
    ];

    let bestScore = 0;
    let matchedAlias: string | null = null;

    for (const candidate of candidates) {
      const norm = normalizeSearchTerm(candidate.label);
      const normNoSpace = norm.replace(/\s+/g, "");
      const candPhonetic = phoneticKey(candidate.label);

      let score = 0;
      if (norm === query || normNoSpace === queryNoSpace) {
        score = 100 + candidate.weight;
      } else if (candPhonetic === queryPhonetic && queryPhonetic.length >= 3) {
        score = 92 + candidate.weight;
      } else if (
        norm.startsWith(query) ||
        normNoSpace.startsWith(queryNoSpace) ||
        candPhonetic.startsWith(queryPhonetic)
      ) {
        score = 78 + candidate.weight;
      } else if (
        norm.includes(query) ||
        normNoSpace.includes(queryNoSpace) ||
        (queryPhonetic.length >= 4 && candPhonetic.includes(queryPhonetic))
      ) {
        score = 62 + candidate.weight;
      } else if (queryNoSpace.length >= 5) {
        const dist = Math.min(
          levenshtein(queryNoSpace, normNoSpace),
          levenshtein(queryPhonetic, candPhonetic)
        );
        const maxAllowed = queryNoSpace.length >= 7 ? 2 : 1;
        if (dist <= maxAllowed) {
          score = 45 - dist * 10 + candidate.weight;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        matchedAlias =
          candidate.label.toLowerCase() !== destination.name.toLowerCase()
            ? candidate.label
            : null;
      }
    }

    if (bestScore > 0) {
      results.push({ destination, score: bestScore, matchedAlias });
    }
  }

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.destination.sortOrder - b.destination.sortOrder;
  });
}

export function resolveBestDestinationMatch(
  destinations: Destination[],
  rawQuery: string
): Destination | null {
  const matches = searchDestinations(destinations, rawQuery);
  if (!matches.length) return null;
  if (matches[0].score >= 45) {
    return matches[0].destination;
  }
  return null;
}

