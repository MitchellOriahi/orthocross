import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import {
  CANONICAL_BOOK_NAMES,
  applyPart,
  parseVerses,
  planChapter,
} from "../../supabase/functions/fetch-bible-chapter/sources.ts";

const read = (file) => fs.readFileSync(path.join(import.meta.dir, "..", file), "utf8");
const catalog = [...read("data/bibleContent.ts").matchAll(/bookName: "([^"]+)", totalChapters: (\d+), category: "[^"]+", testament: "(OT|NT|Additional)"/g)]
  .map(([, name, chapters, testament]) => ({ name, chapters: Number(chapters), testament }));
const translationIds = [...read("data/bibleTranslations.ts").matchAll(/\bid: '([^']+)'|other\('([^']+)'/g)].map((m) => m[1] ?? m[2]);

describe("Bible chapter sources", () => {
  test("every book of every offered version has a source for its first and last chapter", () => {
    const canonical = catalog.filter((b) => b.testament !== "Additional");
    expect(canonical.map((b) => b.name)).toEqual(CANONICAL_BOOK_NAMES);
    expect(translationIds.length).toBe(19);
    for (const id of translationIds) {
      for (const book of canonical) {
        for (const chapter of [1, book.chapters]) {
          const plan = planChapter(book.name, chapter, id);
          expect(plan?.attempts.length).toBeGreaterThan(0);
          for (const parts of plan.attempts) expect(parts.length).toBeGreaterThan(0);
        }
      }
    }
  });

  test("numbered books and Song of Songs are requested with their proper spaced names", () => {
    expect(planChapter("1 Corinthians", 13, "osb").attempts[0][0].url)
      .toBe("https://bible-api.com/1%20Corinthians%2013?translation=kjv");
    expect(planChapter("Song of Songs", 1, "web").attempts[0][0].url)
      .toBe("https://bible-api.com/Song%20of%20Solomon%201?translation=web");
  });

  test("Young's Literal Translation comes from a source that carries it", () => {
    const [first] = planChapter("Genesis", 1, "ylt").attempts[0];
    expect(first.provider).toBe("bolls");
    expect(first.url).toContain("/YLT/1/1/");
  });

  test("the Greek Bible reads the Septuagint, with Nehemiah inside 2 Esdras", () => {
    expect(planChapter("Genesis", 1, "el-lxx").attempts[0][0].url).toContain("/grc_bre/GEN/1.json");
    expect(planChapter("Nehemiah", 1, "el-lxx").attempts[0][0].url).toContain("/grc_bre/EZR/11.json");
    expect(planChapter("Nehemiah", 13, "el-lxx").attempts[0][0].url).toContain("/grc_bre/EZR/23.json");
    expect(planChapter("Daniel", 12, "el-lxx").attempts[0][0].url).toContain("/grc_bre/DAG/12.json");
    expect(planChapter("John", 1, "el-lxx").attempts[0][0].url).toContain("/grc_byz/JHN/1.json");
  });

  test("Joel and Malachi keep every verse in the Hebrew and Greek Bibles", () => {
    for (const id of ["el-lxx", "he-wlc"]) {
      const joel2 = planChapter("Joel", 2, id).attempts[0];
      expect(joel2.length).toBe(2);
      expect(joel2[1].shift).toBe(27);
      expect(planChapter("Joel", 3, id).attempts[0][0].url).toMatch(/\/(JOL\/4\.json|29\/4\/)$/);
      expect(planChapter("Malachi", 3, id).attempts[0][0].to).toBe(18);
      const malachi4 = planChapter("Malachi", 4, id).attempts[0][0];
      const source = Array.from({ length: 24 }, (_, i) => ({ number: i + 1, text: `v${i + 1}` }));
      expect(applyPart(malachi4, source)).toEqual([19, 20, 21, 22, 23, 24].map((n, i) => ({ number: i + 1, text: `v${n}` })));
    }
  });

  test("verse text is cleaned and repeated verse numbers are merged", () => {
    expect(parseVerses("bolls", [
      { verse: 1, text: "La<sup>ⓐ</sup> început<S>123</S> <i>Dumnezeu</i>" },
      { verse: 1, text: "a făcut" },
      { verse: 2, text: "   " },
    ])).toEqual([{ number: 1, text: "La început Dumnezeu a făcut" }]);
    expect(parseVerses("helloao", { chapter: { content: [
      { type: "heading", content: ["Title"] },
      { type: "verse", number: 1, content: [{ text: "Ψαλμὸς", descriptive: true }, { lineBreak: true }, "Τοῦ Κυρίου", { noteId: 3 }] },
    ] } })).toEqual([{ number: 1, text: "Ψαλμὸς Τοῦ Κυρίου" }]);
    expect(parseVerses("bible-api", { verses: [{ verse: 1, text: "become\nas\nsounding brass\n" }] }))
      .toEqual([{ number: 1, text: "become as sounding brass" }]);
  });

  test("unknown books have no plan", () => {
    expect(planChapter("1 Enoch", 1, "osb")).toBeNull();
  });
});

describe("Bundled Additional Readings", () => {
  test("1 Enoch and Jubilees have text for every listed chapter", () => {
    for (const [name, file] of [["1 Enoch", "enoch.json"], ["Jubilees", "jubilees.json"]]) {
      const chapters = JSON.parse(read(`data/additionalScripture/${file}`));
      const listed = catalog.find((b) => b.name === name).chapters;
      expect(Object.keys(chapters).length).toBe(listed);
      for (let chapter = 1; chapter <= listed; chapter++) {
        const verses = chapters[String(chapter)];
        expect(verses.length).toBeGreaterThan(0);
        for (const verse of verses) expect(verse.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
