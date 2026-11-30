export interface BibleSearchSource {
  code: string;
  minBook: number;
  maxBook: number;
}

export interface RawBibleSearchCandidate {
  book: number | string;
  chapter: number;
  verse: number;
  text: string;
}

export interface BibleSearchMatch {
  book: string;
  bookNumber: number;
  chapter: number;
  verse: number;
  text: string;
  exactPhrase: boolean;
}

export const CANONICAL_BOOKS: readonly string[] = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
  "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel",
  "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
  "Nehemiah", "Esther", "Job", "Psalms", "Proverbs",
  "Ecclesiastes", "Song of Songs", "Isaiah", "Jeremiah", "Lamentations",
  "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk",
  "Zephaniah", "Haggai", "Zechariah", "Malachi",
  "Matthew", "Mark", "Luke", "John", "Acts",
  "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
  "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy",
  "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
  "1 Peter", "2 Peter", "1 John", "2 John", "3 John",
  "Jude", "Revelation",
];

export const ADDITIONAL_BOOKS: readonly string[] = [
  "1 Enoch", "Jubilees", "1 Meqabyan", "2 Meqabyan", "3 Meqabyan",
];

export const MIN_SEARCH_QUERY_LENGTH = 3;

const BOOK_ORDER = new Map<string, number>([
  ...CANONICAL_BOOKS.map((name, idx): [string, number] => [name, idx + 1]),
  ...ADDITIONAL_BOOKS.map((name, idx): [string, number] => [name, 67 + idx]),
]);

const TRANSLATION_SOURCES: Record<string, { label: string; sources: BibleSearchSource[] }> = {
  osb: { label: "KJV", sources: [{ code: "KJV", minBook: 1, maxBook: 66 }] },
  kjv: { label: "KJV", sources: [{ code: "KJV", minBook: 1, maxBook: 66 }] },
  web: { label: "WEB", sources: [{ code: "WEB", minBook: 1, maxBook: 66 }] },
  webbe: { label: "WEB", sources: [{ code: "WEB", minBook: 1, maxBook: 66 }] },
  asv: { label: "ASV", sources: [{ code: "ASV", minBook: 1, maxBook: 66 }] },
  dra: { label: "DRA", sources: [{ code: "DRB", minBook: 1, maxBook: 66 }] },
  ylt: { label: "YLT", sources: [{ code: "YLT", minBook: 1, maxBook: 66 }] },
  bbe: { label: "KJV", sources: [{ code: "KJV", minBook: 1, maxBook: 66 }] },
  darby: { label: "KJV", sources: [{ code: "KJV", minBook: 1, maxBook: 66 }] },
  "ru-synod": { label: "СП", sources: [{ code: "SYNOD", minBook: 1, maxBook: 66 }] },
  "el-lxx": {
    label: "ΟΕΚ",
    sources: [
      { code: "LXX", minBook: 1, maxBook: 39 },
      { code: "TR", minBook: 40, maxBook: 66 },
    ],
  },
  "ar-svd": { label: "SVD", sources: [{ code: "SVD", minBook: 1, maxBook: 66 }] },
  "ro-vdcl": { label: "VDC", sources: [{ code: "VDCL", minBook: 1, maxBook: 66 }] },
  "es-rv1960": { label: "RV60", sources: [{ code: "RV1960", minBook: 1, maxBook: 66 }] },
  "fr-lsg": { label: "LSG", sources: [{ code: "FRLSG", minBook: 1, maxBook: 66 }] },
  "uk-ubio": { label: "УБО", sources: [{ code: "UBIO", minBook: 1, maxBook: 66 }] },
  "pt-arc": { label: "ARC", sources: [{ code: "ARC09", minBook: 1, maxBook: 66 }] },
  "he-wlc": {
    label: "WLC",
    sources: [
      { code: "WLC", minBook: 1, maxBook: 39 },
      { code: "DHNT", minBook: 40, maxBook: 66 },
    ],
  },
  "ml-mov": { label: "MOV", sources: [{ code: "MOV", minBook: 1, maxBook: 66 }] },
  "sr-dk": { label: "KJV", sources: [{ code: "KJV", minBook: 1, maxBook: 66 }] },
};

const ENGLISH_STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
  "in", "into", "is", "it", "of", "on", "or", "that", "the", "this",
  "to", "unto", "was", "were", "with",
]);

export function resolveSearchSources(translationId?: string): {
  label: string;
  sources: BibleSearchSource[];
} {
  const key = (translationId || "osb").toLowerCase();
  return TRANSLATION_SOURCES[key] ?? TRANSLATION_SOURCES.osb;
}

export function normalizeSearchQuery(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 120);
}

export function getCodePointLength(value: string): number {
  return Array.from(value).length;
}

export function prepareUpstreamSearchQuery(raw: string): string {
  return normalizeSearchQuery(
    raw
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .replace(/["\u201C\u201D\u00AB\u00BB]/g, " ")
      .replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, ""),
  );
}

export function cleanBibleSearchText(raw: string): string {
  return raw
    .replace(/<S>\d+<\/S>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:?!])/g, "$1")
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractSearchKeywords(query: string): {
  phrase: string;
  all: string[];
  significant: string[];
} {
  const phrase = prepareUpstreamSearchQuery(query).toLowerCase();
  const all = phrase.match(/[\p{L}\p{N}]+/gu) ?? [];
  const significant = all.filter((w) => w.length > 1 && !ENGLISH_STOPWORDS.has(w));
  return {
    phrase,
    all,
    significant: significant.length > 0 ? significant : all,
  };
}

function matchesPhrase(textLower: string, phrase: string): boolean {
  if (!phrase) return false;
  try {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(phrase)}(?![\\p{L}\\p{N}])`, "u");
    return re.test(textLower);
  } catch {
    return textLower.includes(phrase);
  }
}

function startsWithPhrase(textLower: string, phrase: string): boolean {
  if (!phrase) return false;
  const stripped = textLower.replace(/^[^\p{L}\p{N}]+/u, "");
  return stripped.startsWith(phrase);
}

function matchesKeyword(textLower: string, keyword: string): boolean {
  if (!keyword) return false;
  try {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(keyword)}`, "u");
    return re.test(textLower);
  } catch {
    return textLower.includes(keyword);
  }
}

function resolveBook(book: number | string): { name: string; order: number } | null {
  if (typeof book === "number") {
    if (!Number.isInteger(book) || book < 1 || book > CANONICAL_BOOKS.length) return null;
    const name = CANONICAL_BOOKS[book - 1];
    return name ? { name, order: book } : null;
  }
  const order = BOOK_ORDER.get(book);
  if (!order) return null;
  return { name: book, order };
}

export function rankAndFilterVerses(
  candidates: RawBibleSearchCandidate[],
  query: string,
): BibleSearchMatch[] {
  const { phrase, significant } = extractSearchKeywords(query);
  if (!phrase || significant.length === 0) return [];

  const seen = new Set<string>();
  const exactMatches: Array<{ match: BibleSearchMatch; starts: boolean }> = [];
  const allKeywordMatches: BibleSearchMatch[] = [];
  const partialMatches: Array<{ match: BibleSearchMatch; hits: number }> = [];

  for (const raw of candidates) {
    const resolved = resolveBook(raw.book);
    if (!resolved) continue;
    if (!Number.isInteger(raw.chapter) || raw.chapter < 1) continue;
    if (!Number.isInteger(raw.verse) || raw.verse < 1) continue;

    const key = `${resolved.name}|${raw.chapter}|${raw.verse}`;
    if (seen.has(key)) continue;

    const text = cleanBibleSearchText(String(raw.text ?? ""));
    if (!text) continue;
    const lower = text.toLowerCase();

    const isExact = matchesPhrase(lower, phrase);
    const hitCount = significant.reduce((n, kw) => (matchesKeyword(lower, kw) ? n + 1 : n), 0);

    if (isExact) {
      seen.add(key);
      exactMatches.push({
        match: {
          book: resolved.name,
          bookNumber: resolved.order,
          chapter: raw.chapter,
          verse: raw.verse,
          text,
          exactPhrase: true,
        },
        starts: startsWithPhrase(lower, phrase),
      });
    } else if (hitCount === significant.length) {
      seen.add(key);
      allKeywordMatches.push({
        book: resolved.name,
        bookNumber: resolved.order,
        chapter: raw.chapter,
        verse: raw.verse,
        text,
        exactPhrase: false,
      });
    } else if (significant.length >= 2 && hitCount >= Math.min(2, significant.length)) {
      seen.add(key);
      partialMatches.push({
        match: {
          book: resolved.name,
          bookNumber: resolved.order,
          chapter: raw.chapter,
          verse: raw.verse,
          text,
          exactPhrase: false,
        },
        hits: hitCount,
      });
    }
  }

  const byCanonical = (a: BibleSearchMatch, b: BibleSearchMatch) =>
    a.bookNumber - b.bookNumber || a.chapter - b.chapter || a.verse - b.verse;

  exactMatches.sort((a, b) => {
    if (a.starts !== b.starts) return a.starts ? -1 : 1;
    const aShort = a.match.text.length <= 120;
    const bShort = b.match.text.length <= 120;
    if (aShort !== bShort) return aShort ? -1 : 1;
    return byCanonical(a.match, b.match);
  });

  allKeywordMatches.sort(byCanonical);

  const primary = [...exactMatches.map((x) => x.match), ...allKeywordMatches];
  if (primary.length > 0) return primary;

  partialMatches.sort((a, b) => b.hits - a.hits || byCanonical(a.match, b.match));
  return partialMatches.map((x) => x.match);
}