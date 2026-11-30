import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { mergeReadingRecents, readReadingRecents, readingRecentsEnabled, recentsKey, recentsEnabledKey, type ReadingRecent } from '@/lib/readingRecents';

const EVENT = 'reading-recents-changed';

export function saveReadingRecents(accountId: string, items: ReadingRecent[]) {
  const next = mergeReadingRecents(items, readReadingRecents(localStorage, accountId));
  try { localStorage.setItem(recentsKey(accountId), JSON.stringify(next)); } catch { /* Storage can be unavailable. */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useReadingRecents() {
  const { user } = useAuth();
  const accountId = user?.id;
  const [snapshot, setSnapshot] = useState(() => ({
    accountId,
    items: accountId ? readReadingRecents(localStorage, accountId) : [],
    enabled: accountId ? readingRecentsEnabled(localStorage, accountId) : true,
  }));

  useEffect(() => {
    const refresh = () => setSnapshot({
      accountId,
      items: accountId ? readReadingRecents(localStorage, accountId) : [],
      enabled: accountId ? readingRecentsEnabled(localStorage, accountId) : true,
    });
    refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [accountId]);

  const setEnabled = useCallback((enabled: boolean) => {
    if (!accountId) return;
    try { localStorage.setItem(recentsEnabledKey(accountId), String(enabled)); } catch { /* Keep the current screen usable. */ }
    setSnapshot(previous => ({ ...previous, enabled }));
    window.dispatchEvent(new Event(EVENT));
  }, [accountId]);

  return {
    items: snapshot.accountId === accountId ? snapshot.items : [],
    enabled: snapshot.accountId === accountId ? snapshot.enabled : true,
    setEnabled,
  };
}