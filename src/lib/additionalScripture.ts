import type { Verse } from "@/data/bibleContent";

/** Additional Readings whose complete public-domain text ships with the app
 *  (R. H. Charles's translations), loaded only when one of them is opened. */
const LOADERS: Record<string, () => Promise<{ default: Record<string, string[]> }>> = {
  "1 Enoch": () => import("@/data/additionalScripture/enoch.json"),
  "Jubilees": () => import("@/data/additionalScripture/jubilees.json"),
};

export const hasBundledScripture = (book: string): boolean => book in LOADERS;

export async function loadBundledChapter(book: string, chapter: number): Promise<Verse[]> {
  const load = LOADERS[book];
  if (!load) return [];
  const chapters = (await load()).default;
  return (chapters[String(chapter)] ?? []).map((text, index) => ({ number: index + 1, text }));
}
