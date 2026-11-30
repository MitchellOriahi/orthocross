import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { getUserPreferredTranslation } from "@/data/bibleTranslations";
import {
  MIN_SEARCH_QUERY_LENGTH,
  getCodePointLength,
  normalizeSearchQuery,
  prepareUpstreamSearchQuery,
  type BibleSearchMatch,
} from "@/lib/bibleSearch";

const PAGE_SIZE = 25;
const STORAGE_KEY = "orthocross_bible_verse_search";

interface SearchPayload {
  results: BibleSearchMatch[];
  total: number;
  hasMore: boolean;
  searchedTranslation: string;
}

interface CachedSearch extends SearchPayload {
  query: string;
  translationId: string;
  page: number;
}

const memoryCache = new Map<string, SearchPayload>();

function readStoredSearch(translationId: string): CachedSearch | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSearch;
    if (
      parsed.translationId !== translationId ||
      !parsed.query ||
      getCodePointLength(prepareUpstreamSearchQuery(parsed.query)) < MIN_SEARCH_QUERY_LENGTH
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSearch(data: CachedSearch | null): void {
  try {
    if (!data) sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

interface BibleVerseSearchProps {
  onSelectVerse: (book: string, chapter: number, verse: number) => void;
  onActiveChange?: (active: boolean) => void;
}

export const BibleVerseSearch = ({ onSelectVerse, onActiveChange }: BibleVerseSearchProps) => {
  const { tr, language } = useLanguage();
  const translation = getUserPreferredTranslation();
  const translationId = translation.id;

  const initial = readStoredSearch(translationId);
  const [query, setQuery] = useState(initial?.query ?? "");
  const [results, setResults] = useState<BibleSearchMatch[]>(initial?.results ?? []);
  const [total, setTotal] = useState(initial?.total ?? 0);
  const [page, setPage] = useState(initial?.page ?? 1);
  const [hasMore, setHasMore] = useState(initial?.hasMore ?? false);
  const [searchedLabel, setSearchedLabel] = useState(initial?.searchedTranslation ?? translation.abbreviation);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchedKey, setSearchedKey] = useState(
    initial?.query ? `${translationId}::${prepareUpstreamSearchQuery(initial.query)}` : "",
  );

  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const normalized = normalizeSearchQuery(query);
  const effectiveQuery = prepareUpstreamSearchQuery(query);
  const isShortQuery = getCodePointLength(effectiveQuery) < MIN_SEARCH_QUERY_LENGTH;
  const currentKey = `${translationId}::${effectiveQuery}`;
  const isActive = normalized.length > 0;

  useEffect(() => {
    onActiveChange?.(isActive);
  }, [isActive, onActiveChange]);

  const runSearch = useCallback(
    async (searchText: string, nextPage: number, append: boolean) => {
      const clean = prepareUpstreamSearchQuery(searchText);
      if (getCodePointLength(clean) < MIN_SEARCH_QUERY_LENGTH) {
        requestIdRef.current += 1;
        setResults([]);
        setTotal(0);
        setHasMore(false);
        setError(null);
        setSearchedKey("");
        setLoading(false);
        setLoadingMore(false);
        if (normalizeSearchQuery(searchText).length === 0) writeStoredSearch(null);
        return;
      }

      const cacheKey = `${translationId}::${clean.toLowerCase()}`;
      const nextSearchedKey = `${translationId}::${clean}`;
      if (!append && nextPage === 1 && memoryCache.has(cacheKey)) {
        const hit = memoryCache.get(cacheKey)!;
        setResults(hit.results);
        setTotal(hit.total);
        setPage(1);
        setHasMore(hit.hasMore);
        setSearchedLabel(hit.searchedTranslation);
        setSearchedKey(nextSearchedKey);
        setError(null);
        setLoading(false);
        writeStoredSearch({ ...hit, query: clean, translationId, page: 1 });
        return;
      }

      const reqId = ++requestIdRef.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const { data, error: fnError } = await supabase.functions.invoke("search-bible-verses", {
          body: { query: clean, translation: translationId, page: nextPage, limit: PAGE_SIZE },
        });
        if (reqId !== requestIdRef.current) return;
        if (fnError) throw fnError;
        if (data?.error) throw new Error(data.error);

        const incoming: BibleSearchMatch[] = Array.isArray(data?.results) ? data.results : [];
        const nextTotal = typeof data?.total === "number" ? data.total : incoming.length;
        const nextHasMore = Boolean(data?.hasMore);
        const label = typeof data?.searchedTranslation === "string" ? data.searchedTranslation : translation.abbreviation;

        setResults((prev) => {
          const merged = append ? [...prev, ...incoming] : incoming;
          if (!append && nextPage === 1) {
            memoryCache.set(cacheKey, { results: merged, total: nextTotal, hasMore: nextHasMore, searchedTranslation: label });
          }
          writeStoredSearch({ results: merged, total: nextTotal, hasMore: nextHasMore, searchedTranslation: label, query: clean, translationId, page: nextPage });
          return merged;
        });
        setTotal(nextTotal);
        setPage(nextPage);
        setHasMore(nextHasMore);
        setSearchedLabel(label);
        setSearchedKey(nextSearchedKey);
      } catch (err) {
        if (reqId !== requestIdRef.current) return;
        const msg = err instanceof Error && err.message.includes("busy")
          ? tr("Search is momentarily busy. Please try again in a moment.")
          : tr("Could not search verses right now. Please try again.");
        setError(msg);
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [translationId, translation.abbreviation, tr],
  );

  useEffect(() => {
    if (isShortQuery) {
      requestIdRef.current += 1;
      setResults([]);
      setTotal(0);
      setHasMore(false);
      setError(null);
      setSearchedKey("");
      setLoading(false);
      setLoadingMore(false);
      if (normalized.length === 0) writeStoredSearch(null);
      return;
    }
    if (currentKey === searchedKey && !error) {
      return;
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      runSearch(effectiveQuery, 1, false);
    }, 450);
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [normalized, effectiveQuery, isShortQuery, currentKey, searchedKey, error, language, runSearch]);

  const handleClear = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    requestIdRef.current += 1;
    setQuery("");
    setResults([]);
    setTotal(0);
    setPage(1);
    setHasMore(false);
    setError(null);
    setSearchedKey("");
    setLoading(false);
    setLoadingMore(false);
    writeStoredSearch(null);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (!isShortQuery) runSearch(effectiveQuery, 1, false);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr("Search verses by keywords...")}
          aria-label={tr("Search verses by keywords")}
          className="h-11 rounded-xl border-border/80 bg-card/80 pl-10 pr-10 text-base shadow-sm"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={tr("Clear search")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {isActive && (
        <section aria-live="polite" className="space-y-4">
          {isShortQuery ? (
            <p className="px-1 text-sm text-muted-foreground">
              {tr("Type at least 3 characters to search verses.")}
            </p>
          ) : loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>{tr("Searching verses...")}</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-border bg-card/60 p-5 text-center space-y-3">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" onClick={() => runSearch(effectiveQuery, 1, false)}>
                {tr("Try Again")}
              </Button>
            </div>
          ) : results.length === 0 && searchedKey === currentKey ? (
            <div className="rounded-xl border border-border bg-card/60 p-6 text-center space-y-1">
              <p className="font-medium text-foreground">{tr("No verses found matching those keywords.")}</p>
              <p className="text-sm text-muted-foreground">{tr("Try different or fewer keywords.")}</p>
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="text-sm font-semibold text-foreground">
                  {total === 1
                    ? tr("1 verse found")
                    : `${total} ${tr("verses found")}`}
                </h3>
                <span className="text-xs font-medium text-muted-foreground" data-no-translate>
                  {searchedLabel}
                </span>
              </div>

              <div className="divide-y divide-border/60 rounded-xl border border-border/80 bg-card/70 overflow-hidden">
                {results.map((item) => (
                  <button
                    key={`${item.book}-${item.chapter}-${item.verse}`}
                    type="button"
                    onClick={() => onSelectVerse(item.book, item.chapter, item.verse)}
                    className="block w-full px-4 py-4 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                  >
                    <div className="text-base font-semibold text-foreground">
                      <span>{item.book}</span>{" "}
                      <span data-no-translate>{`${item.chapter}:${item.verse}`}</span>
                    </div>
                    <p className="mt-2 border-l-2 border-muted-foreground/35 pl-3.5 text-sm sm:text-base leading-relaxed text-foreground/90">
                      <sup className="mr-1.5 text-[0.72em] font-semibold text-muted-foreground" data-no-translate>
                        {item.verse}
                      </sup>
                      <span data-no-translate>{item.text}</span>
                    </p>
                  </button>
                ))}
              </div>

              {hasMore && (
                <div className="flex justify-center pt-1">
                  <Button
                    variant="outline"
                    onClick={() => runSearch(effectiveQuery, page + 1, true)}
                    disabled={loadingMore}
                    className="gap-2"
                  >
                    {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    {tr("Show more verses")}
                  </Button>
                </div>
              )}
            </>
          ) : null}
        </section>
      )}
    </div>
  );
};