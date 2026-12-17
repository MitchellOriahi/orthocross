// Where each Bible version's chapters come from. Pure (no network) so the
// routing for every book of every version can be tested.

export type Verse = { number: number; text: string };
export type Provider = "bible-api" | "bolls" | "getbible" | "helloao";

/** One upstream request; `from`/`to` keep a verse range and `shift` renumbers it. */
export type Part = { provider: Provider; url: string; from?: number; to?: number; shift?: number };
export type Plan = { translation: string; attempts: Part[][] };

// [app book name, bible-api.com name, USFM code]; position + 1 is the book number.
const BOOK_TABLE: [string, string, string][] = [
  ["Genesis", "Genesis", "GEN"], ["Exodus", "Exodus", "EXO"], ["Leviticus", "Leviticus", "LEV"],
  ["Numbers", "Numbers", "NUM"], ["Deuteronomy", "Deuteronomy", "DEU"], ["Joshua", "Joshua", "JOS"],
  ["Judges", "Judges", "JDG"], ["Ruth", "Ruth", "RUT"], ["1 Samuel", "1 Samuel", "1SA"],
  ["2 Samuel", "2 Samuel", "2SA"], ["1 Kings", "1 Kings", "1KI"], ["2 Kings", "2 Kings", "2KI"],
  ["1 Chronicles", "1 Chronicles", "1CH"], ["2 Chronicles", "2 Chronicles", "2CH"], ["Ezra", "Ezra", "EZR"],
  ["Nehemiah", "Nehemiah", "NEH"], ["Esther", "Esther", "EST"], ["Job", "Job", "JOB"],
  ["Psalms", "Psalms", "PSA"], ["Proverbs", "Proverbs", "PRO"], ["Ecclesiastes", "Ecclesiastes", "ECC"],
  ["Song of Songs", "Song of Solomon", "SNG"], ["Isaiah", "Isaiah", "ISA"], ["Jeremiah", "Jeremiah", "JER"],
  ["Lamentations", "Lamentations", "LAM"], ["Ezekiel", "Ezekiel", "EZK"], ["Daniel", "Daniel", "DAN"],
  ["Hosea", "Hosea", "HOS"], ["Joel", "Joel", "JOL"], ["Amos", "Amos", "AMO"], ["Obadiah", "Obadiah", "OBA"],
  ["Jonah", "Jonah", "JON"], ["Micah", "Micah", "MIC"], ["Nahum", "Nahum", "NAM"], ["Habakkuk", "Habakkuk", "HAB"],
  ["Zephaniah", "Zephaniah", "ZEP"], ["Haggai", "Haggai", "HAG"], ["Zechariah", "Zechariah", "ZEC"],
  ["Malachi", "Malachi", "MAL"], ["Matthew", "Matthew", "MAT"], ["Mark", "Mark", "MRK"], ["Luke", "Luke", "LUK"],
  ["John", "John", "JHN"], ["Acts", "Acts", "ACT"], ["Romans", "Romans", "ROM"],
  ["1 Corinthians", "1 Corinthians", "1CO"], ["2 Corinthians", "2 Corinthians", "2CO"],
  ["Galatians", "Galatians", "GAL"], ["Ephesians", "Ephesians", "EPH"], ["Philippians", "Philippians", "PHP"],
  ["Colossians", "Colossians", "COL"], ["1 Thessalonians", "1 Thessalonians", "1TH"],
  ["2 Thessalonians", "2 Thessalonians", "2TH"], ["1 Timothy", "1 Timothy", "1TI"], ["2 Timothy", "2 Timothy", "2TI"],
  ["Titus", "Titus", "TIT"], ["Philemon", "Philemon", "PHM"], ["Hebrews", "Hebrews", "HEB"], ["James", "James", "JAS"],
  ["1 Peter", "1 Peter", "1PE"], ["2 Peter", "2 Peter", "2PE"], ["1 John", "1 John", "1JN"], ["2 John", "2 John", "2JN"],
  ["3 John", "3 John", "3JN"], ["Jude", "Jude", "JUD"], ["Revelation", "Revelation", "REV"],
];

export const CANONICAL_BOOK_NAMES = BOOK_TABLE.map(([name]) => name);

const bibleApi = (name: string, chapter: number, code: string): Part => ({
  provider: "bible-api",
  url: `https://bible-api.com/${encodeURIComponent(`${name} ${chapter}`)}?translation=${code}`,
});
const bolls = (code: string, book: number, chapter: number): Part => ({
  provider: "bolls", url: `https://bolls.life/get-text/${code}/${book}/${chapter}/`,
});
const getbible = (code: string, book: number, chapter: number): Part => ({
  provider: "getbible", url: `https://api.getbible.net/v2/${code}/${book}/${chapter}.json`,
});
const helloao = (code: string, usfm: string, chapter: number): Part => ({
  provider: "helloao", url: `https://bible.helloao.org/api/${code}/${usfm}/${chapter}.json`,
});

type Source = { provider: Exclude<Provider, "bible-api">; code: string };
const B = (code: string): Source => ({ provider: "bolls", code });
const G = (code: string): Source => ({ provider: "getbible", code });
const H = (code: string): Source => ({ provider: "helloao", code });

// English versions: the public source first, then backups carrying the same translation.
const ENGLISH: Record<string, { api?: string; backups: Source[] }> = {
  kjv: { api: "kjv", backups: [G("kjv"), B("KJV")] },
  web: { api: "web", backups: [G("web"), B("WEB")] },
  asv: { api: "asv", backups: [G("asv"), H("eng_asv")] },
  dra: { api: "dra", backups: [G("douayrheims"), B("DRB")] },
  bbe: { api: "bbe", backups: [G("basicenglish"), H("eng_bbe")] },
  darby: { api: "darby", backups: [H("eng_dby")] },
  webbe: { api: "webbe", backups: [H("eng_webpb")] },
  // Young's Literal Translation is not carried by bible-api.com.
  ylt: { backups: [B("YLT"), G("ylt")] },
};
// The app's default English Bible is stored under the id "osb" and reads as the KJV.
const ALIASES: Record<string, string> = { osb: "kjv" };

// Other-language Bibles that follow the usual 66-book chapter layout.
const OTHER: Record<string, { ot: Source; nt: Source }> = {
  "ru-synod": { ot: B("SYNOD"), nt: B("SYNOD") },
  "ar-svd": { ot: B("SVD"), nt: B("SVD") },
  "ro-vdcl": { ot: B("VDCL"), nt: B("VDCL") },
  "es-rv1960": { ot: B("RV1960"), nt: B("RV1960") },
  "fr-lsg": { ot: B("FRLSG"), nt: B("FRLSG") },
  "uk-ubio": { ot: B("UBIO"), nt: B("UBIO") },
  "pt-arc": { ot: B("ARC09"), nt: B("ARC09") },
  "ml-mov": { ot: B("MOV"), nt: B("MOV") },
  "sr-dk": { ot: G("srkdekavski"), nt: G("srkdekavski") },
};

const fromSource = (s: Source, book: number, chapter: number): Part =>
  s.provider === "bolls" ? bolls(s.code, book, chapter)
    : s.provider === "getbible" ? getbible(s.code, book, chapter)
    : helloao(s.code, BOOK_TABLE[book - 1][2], chapter);

const JOEL = 29;
const MALACHI = 39;

/**
 * The Hebrew and Greek Old Testaments divide Joel into four chapters and
 * Malachi into three. The app lists three and four, so the same verses are
 * served under the chapter numbers the reader chose, with nothing left out.
 */
function hebrewLayout(book: number, chapter: number, get: (chapter: number) => Part): Part[] | null {
  if (book === JOEL && chapter === 2) return [get(2), { ...get(3), shift: 27 }];
  if (book === JOEL && chapter === 3) return [get(4)];
  if (book === MALACHI && chapter === 3) return [{ ...get(3), to: 18 }];
  if (book === MALACHI && chapter === 4) return [{ ...get(3), from: 19, shift: -18 }];
  return null;
}

export function planChapter(book: string, chapter: number, translationId?: string): Plan | null {
  const index = CANONICAL_BOOK_NAMES.indexOf(book);
  if (index < 0 || !Number.isInteger(chapter) || chapter < 1 || chapter > 151) return null;
  const [, apiName, usfm] = BOOK_TABLE[index];
  const bookNumber = index + 1;
  const isOT = bookNumber <= 39;
  const requested = (translationId || "kjv").toLowerCase();

  if (requested === "el-lxx") {
    if (!isOT) {
      // Byzantine-text New Testament, with the Textus Receptus as a backup.
      return { translation: requested, attempts: [[helloao("grc_byz", usfm, chapter)], [bolls("TR", bookNumber, chapter)]] };
    }
    // Brenton's Septuagint: Nehemiah continues Ezra (2 Esdras 11-23), and
    // Esther and Daniel are filed under their Greek editions.
    const get = (c: number): Part =>
      usfm === "NEH" ? helloao("grc_bre", "EZR", c + 10)
        : helloao("grc_bre", usfm === "EST" ? "ESG" : usfm === "DAN" ? "DAG" : usfm, c);
    return { translation: requested, attempts: [hebrewLayout(bookNumber, chapter, get) ?? [get(chapter)]] };
  }

  if (requested === "he-wlc") {
    if (!isOT) return { translation: requested, attempts: [[bolls("DHNT", bookNumber, chapter)]] };
    const get = (c: number) => bolls("WLC", bookNumber, c);
    const primary = hebrewLayout(bookNumber, chapter, get) ?? [get(chapter)];
    const backup = (c: number) => getbible("codex", bookNumber, c);
    return { translation: requested, attempts: [primary, hebrewLayout(bookNumber, chapter, backup) ?? [backup(chapter)]] };
  }

  const other = OTHER[requested];
  if (other) {
    return { translation: requested, attempts: [[fromSource(isOT ? other.ot : other.nt, bookNumber, chapter)]] };
  }

  const key = ENGLISH[requested] ? requested : (ALIASES[requested] ?? "kjv");
  const english = ENGLISH[key];
  const attempts: Part[][] = [];
  if (english.api) attempts.push([bibleApi(apiName, chapter, english.api)]);
  for (const backup of english.backups) attempts.push([fromSource(backup, bookNumber, chapter)]);
  return { translation: key, attempts };
}

const cleanText = (raw: unknown): string =>
  String(raw ?? "")
    .replace(/<S>\d+<\/S>/gi, "") // Strong's numbers
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "") // footnote markers
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Text of one helloao verse: plain strings and titled fragments, never footnote references. */
const helloaoText = (content: unknown): string =>
  (Array.isArray(content) ? content : [])
    .map((piece) => typeof piece === "string" ? piece : (piece && typeof piece === "object" && typeof (piece as any).text === "string" ? (piece as any).text : ""))
    .filter(Boolean)
    .join(" ");

/** Read a provider's response into verses, merging any repeated verse number (lettered additions). */
export function parseVerses(provider: Provider, body: any): Verse[] {
  let rows: { number: unknown; text: unknown }[] = [];
  if (provider === "bible-api") rows = (body?.verses ?? []).map((v: any) => ({ number: v.verse, text: v.text }));
  else if (provider === "bolls") rows = (Array.isArray(body) ? body : []).map((v: any) => ({ number: v.verse, text: v.text }));
  else if (provider === "getbible") rows = (body?.verses ?? []).map((v: any) => ({ number: v.verse, text: v.text }));
  else rows = (body?.chapter?.content ?? [])
    .filter((item: any) => item?.type === "verse")
    .map((item: any) => ({ number: item.number, text: helloaoText(item.content) }));

  const verses: Verse[] = [];
  const byNumber = new Map<number, Verse>();
  for (const row of rows) {
    const number = Number(row.number);
    const text = cleanText(row.text);
    if (!Number.isInteger(number) || number < 1 || !text) continue;
    const existing = byNumber.get(number);
    if (existing) existing.text = `${existing.text} ${text}`;
    else {
      const verse = { number, text };
      byNumber.set(number, verse);
      verses.push(verse);
    }
  }
  return verses;
}

/** Keep a part's verse range and renumber it for the chapter being served. */
export function applyPart(part: Part, verses: Verse[]): Verse[] {
  return verses
    .filter((v) => v.number >= (part.from ?? 1) && v.number <= (part.to ?? Infinity))
    .map((v) => ({ number: v.number + (part.shift ?? 0), text: v.text }));
}
