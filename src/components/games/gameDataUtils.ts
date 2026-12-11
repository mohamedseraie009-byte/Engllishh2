import type { CycleId, LevelCurriculum, VocabularyItem } from '../../types/curriculum';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getCleanPlayableWord(rawWord: string): string {
  const beforeSlash = rawWord.split('/')[0]?.trim() ?? rawWord;
  const beforeAmp = beforeSlash.split('&')[0]?.trim() ?? beforeSlash;
  return beforeAmp.replace(/\([^)]*\)/g, '').trim();
}

export function collectVocabularyPool(
  curriculum: LevelCurriculum,
  sequenceId: string = 'all'
): VocabularyItem[] {
  const map = new Map<string, VocabularyItem>();
  for (const seq of curriculum.sequences) {
    if (sequenceId !== 'all' && seq.id !== sequenceId) continue;
    for (const sec of seq.sections) {
      for (const item of sec.vocabulary) {
        if (!map.has(item.id)) {
          map.set(item.id, item);
        }
      }
    }
  }
  // Fallback to entire level if selected sequence has fewer than 4 words
  if (map.size < 4 && sequenceId !== 'all') {
    for (const seq of curriculum.sequences) {
      for (const sec of seq.sections) {
        for (const item of sec.vocabulary) {
          if (!map.has(item.id)) {
            map.set(item.id, item);
          }
        }
      }
    }
  }
  return Array.from(map.values());
}

export function getSpellingCandidates(pool: VocabularyItem[], cycle: CycleId): VocabularyItem[] {
  const maxLen = cycle === 'primary' ? 8 : 12;
  const alphaOnly = pool.filter((item) => {
    const clean = getCleanPlayableWord(item.word);
    return /^[A-Za-z]{3,12}$/.test(clean) && clean.length <= maxLen;
  });
  if (alphaOnly.length >= 3) return alphaOnly;
  return pool.filter((item) => {
    const clean = getCleanPlayableWord(item.word).replace(/[^A-Za-z]/g, '');
    return clean.length >= 3;
  });
}

export function collectSentenceCandidates(
  curriculum: LevelCurriculum,
  sequenceId: string = 'all'
): Array<{ id: string; sentence: string; arabicHint: string }> {
  const list: Array<{ id: string; sentence: string; arabicHint: string }> = [];
  const seen = new Set<string>();

  for (const seq of curriculum.sequences) {
    if (sequenceId !== 'all' && seq.id !== sequenceId) continue;
    for (const sec of seq.sections) {
      for (const item of sec.vocabulary) {
        const clean = item.exampleSentence.trim();
        const words = clean.split(/\s+/);
        if (words.length >= 4 && words.length <= 10 && !seen.has(clean)) {
          seen.add(clean);
          list.push({
            id: item.id,
            sentence: clean,
            arabicHint: item.arabicHint,
          });
        }
      }
    }
  }

  if (list.length < 3 && sequenceId !== 'all') {
    for (const seq of curriculum.sequences) {
      for (const sec of seq.sections) {
        for (const item of sec.vocabulary) {
          const clean = item.exampleSentence.trim();
          const words = clean.split(/\s+/);
          if (words.length >= 4 && words.length <= 10 && !seen.has(clean)) {
            seen.add(clean);
            list.push({
              id: item.id,
              sentence: clean,
              arabicHint: item.arabicHint,
            });
          }
        }
      }
    }
  }

  return list;
}
