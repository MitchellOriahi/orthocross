export interface ReadingRecent {
  book: string;
  chapter: number;
  verse?: number;
  translationId?: string;
  visitedAt: string;
}

export const READING_RECENTS_LIMIT = 200;
export const recentsKey = (accountId: string) => `reading_recents_v1_${accountId}`;
export const recentsEnabledKey = (accountId: string) => `reading_recents_enabled_${accountId}`;

export function localReadingDate(value: string): string {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function mergeReadingRecents(...lists: ReadingRecent[][]): ReadingRecent[] {
  const seen = new Set<string>();
  const valid = lists.flat().filter(item => typeof item.book === 'string' && item.book.length > 0
    && Number.isInteger(item.chapter) && item.chapter > 0 && Number.isFinite(Date.parse(item.visitedAt)))
    .sort((a, b) => Date.parse(b.visitedAt) - Date.parse(a.visitedAt));
  const translated = new Set(valid.filter(item => item.translationId)
    .map(item => `${localReadingDate(item.visitedAt)}|${item.book}|${item.chapter}`));
  return valid.filter(item => item.translationId || !translated.has(`${localReadingDate(item.visitedAt)}|${item.book}|${item.chapter}`))
    .filter(item => {
      const key = `${localReadingDate(item.visitedAt)}|${item.book}|${item.chapter}|${item.translationId ?? ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, READING_RECENTS_LIMIT);
}

export function readReadingRecents(storage: Pick<Storage, 'getItem'>, accountId: string): ReadingRecent[] {
  try {
    const items = JSON.parse(storage.getItem(recentsKey(accountId)) ?? '[]');
    return Array.isArray(items) ? mergeReadingRecents(items.filter(item => item && typeof item === 'object')) : [];
  } catch { return []; }
}

export function readingRecentsEnabled(storage: Pick<Storage, 'getItem'>, accountId: string): boolean {
  try { return storage.getItem(recentsEnabledKey(accountId)) !== 'false'; } catch { return true; }
}

export function groupReadingRecents(items: ReadingRecent[]): { date: string; items: ReadingRecent[] }[] {
  const groups = new Map<string, ReadingRecent[]>();
  for (const item of mergeReadingRecents(items)) {
    const date = localReadingDate(item.visitedAt);
    const group = groups.get(date) ?? [];
    group.push(item);
    groups.set(date, group);
  }
  return Array.from(groups, ([date, items]) => ({ date, items }));
}