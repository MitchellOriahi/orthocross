import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import {
  CANONICAL_BOOKS,
  MIN_SEARCH_QUERY_LENGTH,
  cleanBibleSearchText,
  getCodePointLength,
  prepareUpstreamSearchQuery,
  rankAndFilterVerses,
  resolveSearchSources,
} from "./bibleSearch.ts";

describe("bibleSearch", () => {
  test("strips Strong's tags, HTML markup, and punctuation spacing", () => {
    const raw =
      "<mark>In the beginning</mark><S>7225</S> God<S>430</S> created<S>1254</S> the heaven , and the earth<S>776</S> .";
    expect(cleanBibleSearchText(raw)).toBe(
      "In the beginning God created the heaven, and the earth.",
    );
  });

  test("ranks exact 'in the beginning' verses first, includes related verses, and drops stopword-only noise", () => {
    const candidates = [
      { book: 77, chapter: 6, verse: 1, text: "In the beginning, when the earth was made" },
      { book: 1, chapter: 2, verse: 4, text: "These are the generations of the heavens and of the earth" },
      { book: 23, chapter: 46, verse: 10, text: "Declaring the end from the beginning, and from ancient times the things that are not yet done" },
      { book: 43, chapter: 1, verse: 2, text: "The same<S>3778</S> was <mark>in the beginning</mark> with God." },
      { book: 43, chapter: 1, verse: 1, text: "<mark>In the beginning</mark> was the Word, and the Word was with God, and the Word was God." },
      { book: 1, chapter: 1, verse: 1, text: "<mark>In the beginning</mark> God created the heaven and the earth." },
      { book: 1, chapter: 1, verse: 1, text: "In the beginning God created the heaven and the earth." },
    ];

    const results = rankAndFilterVerses(candidates, "in the beginning");
    expect(results.map((r) => `${r.book} ${r.chapter}:${r.verse}`)).toEqual([
      "Genesis 1:1",
      "John 1:1",
      "John 1:2",
      "Isaiah 46:10",
    ]);
    expect(results[0].exactPhrase).toBe(true);
    expect(results[3].exactPhrase).toBe(false);
  });

  test("matches non-adjacent keywords across a verse and excludes verses missing required words", () => {
    const candidates = [
      { book: 43, chapter: 3, verse: 16, text: "For God so loved the world, that he gave his only begotten Son." },
      { book: 43, chapter: 3, verse: 17, text: "For God sent not his Son into the world to condemn the world." },
      { book: 1, chapter: 1, verse: 1, text: "In the beginning God created the heaven and the earth." },
    ];

    const results = rankAndFilterVerses(candidates, "God loved world");
    expect(results.map((r) => `${r.book} ${r.chapter}:${r.verse}`)).toEqual(["John 3:16"]);
  });

  test("enforces 3-character minimum length and cleans quotes, smart apostrophes, and outer punctuation", () => {
    expect(MIN_SEARCH_QUERY_LENGTH).toBe(3);
    expect(getCodePointLength(prepareUpstreamSearchQuery("in"))).toBe(2);
    expect(getCodePointLength(prepareUpstreamSearchQuery("in "))).toBe(2);
    expect(getCodePointLength("😀😀")).toBe(2);
    expect(prepareUpstreamSearchQuery("😀😀")).toBe("");
    expect(prepareUpstreamSearchQuery("...")).toBe("");
    expect(prepareUpstreamSearchQuery('"in the beginning"')).toBe("in the beginning");
    expect(prepareUpstreamSearchQuery("“Lord’s”")).toBe("Lord's");
    expect(prepareUpstreamSearchQuery("Jesus wept.")).toBe("Jesus wept");

    const results = rankAndFilterVerses(
      [{ book: 43, chapter: 11, verse: 35, text: "Jesus wept." }],
      '"Jesus wept."',
    );
    expect(results).toHaveLength(1);
    expect(results[0].exactPhrase).toBe(true);
  });

  test("supports non-English scripts and split OT/NT translations", () => {
    expect(CANONICAL_BOOKS).toHaveLength(66);
    expect(resolveSearchSources("osb").label).toBe("KJV");
    expect(resolveSearchSources("el-lxx").sources).toEqual([
      { code: "LXX", minBook: 1, maxBook: 39 },
      { code: "TR", minBook: 40, maxBook: 66 },
    ]);
    expect(resolveSearchSources("es-rv1960").sources).toEqual([
      { code: "RV1960", minBook: 1, maxBook: 66 },
    ]);

    const esResults = rankAndFilterVerses(
      [
        { book: 1, chapter: 1, verse: 1, text: "En el principio creó Dios los cielos y la tierra." },
        { book: 43, chapter: 1, verse: 1, text: "En el principio era el Verbo, y el Verbo era con Dios." },
      ],
      "en el principio",
    );
    expect(esResults.map((r) => `${r.book} ${r.chapter}:${r.verse}`)).toEqual([
      "Genesis 1:1",
      "John 1:1",
    ]);
  });

  test("all 16 non-English locale files translate every Bible search UI label", () => {
    const keys = [
      "Search verses by keywords...",
      "Search verses by keywords",
      "Clear search",
      "Type at least 3 characters to search verses.",
      "Searching verses...",
      "Search is momentarily busy. Please try again in a moment.",
      "Could not search verses right now. Please try again.",
      "Try Again",
      "No verses found matching those keywords.",
      "Try different or fewer keywords.",
      "1 verse found",
      "verses found",
      "Show more verses",
    ];
    const i18nDir = path.resolve(import.meta.dir, "../../public/i18n");
    const files = fs.readdirSync(i18nDir).filter((f) => f.endsWith(".json")).sort();
    expect(files).toHaveLength(16);
    for (const file of files) {
      const dict = JSON.parse(fs.readFileSync(path.join(i18nDir, file), "utf8"));
      for (const key of keys) {
        expect(typeof dict[key]).toBe("string");
        expect(dict[key].trim().length).toBeGreaterThan(0);
      }
    }
  });
});