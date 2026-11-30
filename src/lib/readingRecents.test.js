import { describe, expect, test } from 'bun:test';
import { mergeReadingRecents, groupReadingRecents, readReadingRecents, readingRecentsEnabled, recentsKey, recentsEnabledKey } from './readingRecents.ts';

const visit = (book, chapter, visitedAt, translationId = 'osb') => ({ book, chapter, visitedAt, translationId });

describe('reading recents', () => {
  test('visited chapters appear newest first, retaining the latest visit per day', () => {
    const items = mergeReadingRecents([
      visit('John', 1, '2026-11-29T12:00:00'),
      visit('Genesis', 1, '2026-11-30T12:00:00'),
      visit('John', 1, '2026-11-30T13:00:00'),
      visit('John', 1, '2026-11-30T14:00:00'),
    ]);
    expect(items.map(x => `${x.book} ${x.chapter}`)).toEqual(['John 1', 'Genesis 1', 'John 1']);
    expect(items[0].visitedAt).toBe('2026-11-30T14:00:00');
    expect(groupReadingRecents(items).map(x => x.items.length)).toEqual([2, 1]);
  });

  test('different chapters and translations remain available to reopen', () => {
    const items = mergeReadingRecents([
      { ...visit('John', 1, '2026-11-30T14:00:00'), verse: 3 },
      visit('John', 2, '2026-11-30T13:00:00'),
      visit('John', 1, '2026-11-30T12:00:00', 'web'),
    ]);
    expect(items.length).toBe(3);
    expect(items[0].verse).toBe(3);
    expect(items[2].translationId).toBe('web');
  });

  test('existing progress does not duplicate a recorded chapter on the same day', () => {
    const items = mergeReadingRecents([
      visit('John', 1, '2026-11-30T12:00:00'),
      { book: 'John', chapter: 1, visitedAt: '2026-11-30T14:00:00' },
    ]);
    expect(items).toHaveLength(1);
    expect(items[0].translationId).toBe('osb');
  });

  test('history persists privately per account and malformed storage is safe', () => {
    const data = new Map([[recentsKey('alice'), JSON.stringify([visit('Genesis', 1, '2026-11-30T12:00:00')])]]);
    const storage = { getItem: key => data.get(key) ?? null };
    expect(readReadingRecents(storage, 'alice')[0].book).toBe('Genesis');
    expect(readReadingRecents(storage, 'bob')).toEqual([]);
    data.set(recentsKey('alice'), 'broken');
    expect(readReadingRecents(storage, 'alice')).toEqual([]);
  });

  test('Settings can disable and re-enable recents without losing history', () => {
    const data = new Map([[recentsKey('alice'), JSON.stringify([visit('John', 1, '2026-11-30T12:00:00')])]]);
    const storage = { getItem: key => data.get(key) ?? null };
    expect(readingRecentsEnabled(storage, 'alice')).toBe(true);
    data.set(recentsEnabledKey('alice'), 'false');
    expect(readingRecentsEnabled(storage, 'alice')).toBe(false);
    expect(readingRecentsEnabled(storage, 'bob')).toBe(true);
    data.set(recentsEnabledKey('alice'), 'true');
    expect(readingRecentsEnabled(storage, 'alice')).toBe(true);
    expect(readReadingRecents(storage, 'alice')).toHaveLength(1);
  });
});
import { readingRecentsLabels } from './readingRecentsLabels.ts';

describe('reading recents labels', () => {
  test('every app language supplies all recents wording', () => {
    const languages = ['en', 'es', 'fr', 'pt', 'el', 'ru', 'uk', 'ro', 'sr', 'bg', 'ar', 'he', 'hy', 'ka', 'ml', 'am', 'ti'];
    for (const language of languages) {
      const labels = readingRecentsLabels(language);
      for (const key of ['recents', 'reading', 'show', 'empty', 'all']) {
        expect(typeof labels[key]).toBe('string');
        expect(labels[key].length).toBeGreaterThan(0);
      }
    }
    expect(readingRecentsLabels('zz').all).toBe(readingRecentsLabels('en').all);
  });
});
