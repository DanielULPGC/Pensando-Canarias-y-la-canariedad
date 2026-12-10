export interface VerseCheck {
  syllableCount: number;
  isEight: boolean;
  assonanceKey: string;
  consonanceKey: string;
}

export type RhymeType = 'consonante' | 'asonante' | 'mixta' | 'libre';

const ALL_VOWELS = 'aeiouáéíóúü';
const STRONG_OR_STRESSED_WEAK = 'aeoáéóíú';
const ACCENTED_VOWELS = 'áéíóú';

function cleanLine(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-záéíóúüñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normaliza la conjunción aislada «y» o «y» al final de palabra (ej. «hoy», «rey»)
 * como vocal débil «i» a efectos prosódicos, manteniendo la «y» consonántica (ej. «yo», «playa»).
 */
function normalizeProsodicWord(word: string): string {
  if (word === 'y') return 'i';
  return word
    .replace(/qu([eiéí])/g, 'k$1')
    .replace(/gu([eiéí])/g, 'g$1')
    .replace(/y$/g, 'i');
}

function splitWordVowelNuclei(word: string): string[] {
  const norm = normalizeProsodicWord(word);
  const nuclei: string[] = [];
  let idx = 0;

  while (idx < norm.length) {
    if (ALL_VOWELS.includes(norm[idx])) {
      let cluster = norm[idx];
      while (idx + 1 < norm.length && ALL_VOWELS.includes(norm[idx + 1])) {
        const curr = norm[idx];
        const next = norm[idx + 1];
        const isHiatus =
          (STRONG_OR_STRESSED_WEAK.includes(curr) && STRONG_OR_STRESSED_WEAK.includes(next)) ||
          curr === next;
        if (isHiatus) {
          break;
        }
        cluster += next;
        idx += 1;
      }
      nuclei.push(cluster);
    }
    idx += 1;
  }

  return nuclei;
}

function syllablesInWord(word: string): number {
  if (!word) return 0;
  const nuclei = splitWordVowelNuclei(word);
  return Math.max(1, nuclei.length);
}

function stressedNucleusIndex(word: string): number {
  const nuclei = splitWordVowelNuclei(word);
  if (nuclei.length <= 1) return 0;

  const explicitIdx = nuclei.findIndex((nuc) =>
    [...nuc].some((ch) => ACCENTED_VOWELS.includes(ch))
  );
  if (explicitIdx >= 0) return explicitIdx;

  const lastChar = word[word.length - 1];
  // Palabras terminadas en vocal, n o s son llanas por defecto; el resto son agudas.
  if (/[aeiouns]/.test(lastChar)) {
    return nuclei.length - 2;
  }
  return nuclei.length - 1;
}

function finalWordOffset(word: string): number {
  if (!word) return 0;
  const nuclei = splitWordVowelNuclei(word);
  const total = nuclei.length;
  if (total <= 1) return 1; // Monosílabo tónico al final de verso equivale a aguda (+1)

  const stressedIdx = stressedNucleusIndex(word);
  const syllablesFromEnd = total - 1 - stressedIdx;
  if (syllablesFromEnd === 0) return 1; // Aguda (+1)
  if (syllablesFromEnd >= 2) return -1; // Esdrújula o sobresdrújula (-1)
  return 0; // Llana (0)
}

function rhymeKeys(line: string): { assonanceKey: string; consonanceKey: string } {
  const normalized = cleanLine(line);
  if (!normalized) return { assonanceKey: '', consonanceKey: '' };
  const parts = normalized.split(' ').filter(Boolean);
  const last = parts[parts.length - 1] || '';
  if (!last) return { assonanceKey: '', consonanceKey: '' };

  const stripAccents = (s: string) =>
    s
      .replace(/á/g, 'a')
      .replace(/é/g, 'e')
      .replace(/í/g, 'i')
      .replace(/ó/g, 'o')
      .replace(/ú/g, 'u');

  const unaccented = stripAccents(last);

  const explicitAccentPos = [...last].findIndex((ch) => ACCENTED_VOWELS.includes(ch));
  let pivot = -1;

  if (explicitAccentPos >= 0) {
    pivot = explicitAccentPos;
  } else {
    const nuclei = splitWordVowelNuclei(last);
    const targetNucIdx = stressedNucleusIndex(last);
    // Buscar posición de la vocal tónica principal dentro de la palabra
    const norm = normalizeProsodicWord(last);
    let currentNuc = -1;
    let idx = 0;
    while (idx < norm.length) {
      if (ALL_VOWELS.includes(norm[idx])) {
        currentNuc += 1;
        const start = idx;
        while (idx + 1 < norm.length && ALL_VOWELS.includes(norm[idx + 1])) {
          const curr = norm[idx];
          const next = norm[idx + 1];
          const isHiatus =
            (STRONG_OR_STRESSED_WEAK.includes(curr) && STRONG_OR_STRESSED_WEAK.includes(next)) ||
            curr === next;
          if (isHiatus) break;
          idx += 1;
        }
        if (currentNuc === targetNucIdx) {
          // En diptongos, la rima arranca en la vocal abierta si existe
          let openOffset = start;
          for (let j = start; j <= idx; j += 1) {
            if ('aeoáéó'.includes(norm[j])) {
              openOffset = j;
              break;
            }
          }
          pivot = Math.min(openOffset, unaccented.length - 1);
          break;
        }
      }
      idx += 1;
    }
    if (pivot < 0 && nuclei.length > 0) {
      pivot = Math.max(0, unaccented.length - 2);
    }
  }

  if (pivot < 0) return { assonanceKey: '', consonanceKey: '' };

  const consonanceKey = unaccented.slice(pivot);
  const assonanceKey = [...consonanceKey]
    .filter((ch) => ALL_VOWELS.includes(ch))
    .join('');

  return { assonanceKey, consonanceKey };
}

export function evaluateVerse(line: string): VerseCheck {
  const normalized = cleanLine(line);
  if (!normalized) {
    return { syllableCount: 0, isEight: false, assonanceKey: '', consonanceKey: '' };
  }
  const words = normalized.split(' ').filter(Boolean);
  let count = 0;

  for (let i = 0; i < words.length; i += 1) {
    count += syllablesInWord(words[i]);
    if (i < words.length - 1) {
      const currNorm = normalizeProsodicWord(words[i]);
      const nextRaw = words[i + 1];
      const nextNorm = normalizeProsodicWord(nextRaw);
      const currEnd = currNorm[currNorm.length - 1];
      const nextStart =
        nextNorm[0] === 'h' && nextNorm.length > 1 ? nextNorm[1] : nextNorm[0];

      // Sinalefa estándar entre vocal final y vocal inicial (incluyendo h muda y conjunción y)
      if (
        ALL_VOWELS.includes(currEnd) &&
        ALL_VOWELS.includes(nextStart) &&
        !ACCENTED_VOWELS.includes(nextStart)
      ) {
        count -= 1;
      }
    }
  }

  const adjusted = Math.max(1, count + finalWordOffset(words[words.length - 1] || ''));
  const keys = rhymeKeys(normalized);

  return {
    syllableCount: adjusted,
    isEight: adjusted === 8,
    assonanceKey: keys.assonanceKey,
    consonanceKey: keys.consonanceKey,
  };
}

export function evaluateCantar(
  lines: [string, string, string, string],
  scheme: 'ABCB' | 'ABAB'
) {
  const checks = lines.map((line) => evaluateVerse(line));
  const evenCons = Boolean(
    checks[1].consonanceKey && checks[1].consonanceKey === checks[3].consonanceKey
  );
  const evenAsson = Boolean(
    checks[1].assonanceKey && checks[1].assonanceKey === checks[3].assonanceKey
  );
  const evenMatches = evenCons || evenAsson;

  const oddCons = Boolean(
    checks[0].consonanceKey && checks[0].consonanceKey === checks[2].consonanceKey
  );
  const oddAsson = Boolean(
    checks[0].assonanceKey && checks[0].assonanceKey === checks[2].assonanceKey
  );
  const oddMatches = scheme === 'ABCB' ? true : oddCons || oddAsson;

  let rhymeType: RhymeType = 'libre';
  if (scheme === 'ABCB') {
    if (evenCons) rhymeType = 'consonante';
    else if (evenAsson) rhymeType = 'asonante';
  } else {
    if (evenCons && oddCons) {
      rhymeType = 'consonante';
    } else if ((evenCons && oddAsson) || (oddCons && evenAsson)) {
      rhymeType = 'mixta';
    } else if (evenMatches && oddMatches) {
      rhymeType = 'asonante';
    }
  }

  return { checks, evenMatches, oddMatches, rhymeType };
}
