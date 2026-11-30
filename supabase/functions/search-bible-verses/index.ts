import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  ADDITIONAL_BOOKS,
  MIN_SEARCH_QUERY_LENGTH,
  extractSearchKeywords,
  getCodePointLength,
  normalizeSearchQuery,
  prepareUpstreamSearchQuery,
  rankAndFilterVerses,
  resolveSearchSources,
  type BibleSearchMatch,
  type BibleSearchSource,
  type RawBibleSearchCandidate,
} from "../_shared/bibleSearch.ts";

const CACHE_TTL_MS = 15 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;
const UPSTREAM_TIMEOUT_MS = 12_000;

interface CacheEntry {
  expiresAt: number;
  searchedTranslation: string;
  matches: BibleSearchMatch[];
}

const searchCache = new Map<string, CacheEntry>();

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function getCached(key: string): CacheEntry | null {
  const entry = searchCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    searchCache.delete(key);
    return null;
  }
  return entry;
}

function setCached(key: string, value: CacheEntry): void {
  if (searchCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  searchCache.set(key, value);
}

async function fetchBolls(
  source: BibleSearchSource,
  query: string,
  matchWhole: boolean,
): Promise<{ candidates: RawBibleSearchCandidate[]; rateLimited: boolean }> {
  if (getCodePointLength(query) < MIN_SEARCH_QUERY_LENGTH) {
    return { candidates: [], rateLimited: false };
  }

  const params = new URLSearchParams({
    search: query,
    match_case: "false",
    match_whole: matchWhole ? "true" : "false",
    limit: "100",
    page: "1",
  });
  const url = `https://bolls.life/v2/find/${encodeURIComponent(source.code)}?${params.toString()}`;

  const fetchOnce = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
    try {
      return await fetch(url, {
        headers: { "User-Agent": "OrthoCross/1.0" },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  let response = await fetchOnce();
  if (response.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    response = await fetchOnce();
  }
  if (response.status === 429) {
    return { candidates: [], rateLimited: true };
  }
  if (response.status === 400) {
    const detail = (await response.text().catch(() => "")).slice(0, 200);
    console.warn(`Bible search upstream rejected query (${source.code}):`, detail);
    return { candidates: [], rateLimited: false };
  }
  if (!response.ok) {
    throw new Error(`Bible search service error: ${response.status}`);
  }

  const data = await response.json();
  const rows = Array.isArray(data?.results) ? data.results : [];
  const candidates: RawBibleSearchCandidate[] = [];
  for (const row of rows) {
    const bookNum = Number(row?.book);
    if (bookNum < source.minBook || bookNum > source.maxBook) continue;
    candidates.push({
      book: bookNum,
      chapter: Number(row?.chapter),
      verse: Number(row?.verse),
      text: String(row?.text ?? ""),
    });
  }
  return { candidates, rateLimited: false };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed", results: [] }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const bearer = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!bearer) {
    return json({ error: "Missing authorization", results: [] }, 401);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: auth, error: authError } = await authClient.auth.getUser(bearer);
  if (authError || !auth.user) {
    return json({ error: "Unauthorized", results: [] }, 401);
  }

  try {
    const body = await req.json().catch(() => null);
    const query = normalizeSearchQuery(typeof body?.query === "string" ? body.query : "");
    const upstreamQuery = prepareUpstreamSearchQuery(query);
    const translation = typeof body?.translation === "string" ? body.translation.toLowerCase() : "osb";
    const page = Number.isInteger(body?.page) && body.page >= 1 ? body.page : 1;
    const limit = Number.isInteger(body?.limit) && body.limit >= 1 && body.limit <= 50 ? body.limit : 25;

    if (getCodePointLength(upstreamQuery) < MIN_SEARCH_QUERY_LENGTH) {
      return json({
        results: [],
        total: 0,
        page,
        limit,
        hasMore: false,
        translation,
        searchedTranslation: resolveSearchSources(translation).label,
      });
    }

    const { label: searchedTranslation, sources } = resolveSearchSources(translation);
    const cacheKey = `${searchedTranslation}::${upstreamQuery.toLowerCase()}`;
    let cached = getCached(cacheKey);

    if (!cached) {
      const candidates: RawBibleSearchCandidate[] = [];
      let sawRateLimit = false;
      let succeededSources = 0;
      let lastError: unknown = null;

      for (const source of sources) {
        try {
          const exact = await fetchBolls(source, upstreamQuery, true);
          if (exact.rateLimited) sawRateLimit = true;
          else succeededSources += 1;
          candidates.push(...exact.candidates);
        } catch (err) {
          lastError = err;
        }
      }

      if (succeededSources === 0 && !sawRateLimit && lastError) {
        throw lastError;
      }

      const exactCount = candidates.length;
      if (!sawRateLimit && exactCount < 40) {
        for (const source of sources) {
          try {
            const broad = await fetchBolls(source, upstreamQuery, false);
            if (!broad.rateLimited) candidates.push(...broad.candidates);
          } catch {
            // Keep exact matches if supplemental broad query fails.
          }
        }
      }

      if (sawRateLimit && candidates.length === 0) {
        return json({ error: "Search is momentarily busy. Please try again in a moment.", results: [] }, 429);
      }

      // Also search imported Orthodox Additional Readings in bible_verses if present.
      const { significant } = extractSearchKeywords(upstreamQuery);
      const primaryKeyword = significant[0];
      if (primaryKeyword && primaryKeyword.length >= 2) {
        try {
          const { data: extraRows } = await authClient
            .from("bible_verses")
            .select("book, chapter, verse_number, verse_text")
            .in("book", [...ADDITIONAL_BOOKS])
            .ilike("verse_text", `%${primaryKeyword.replace(/[%_\\]/g, "\\$&")}%`)
            .limit(40);

          if (Array.isArray(extraRows)) {
            for (const row of extraRows) {
              candidates.push({
                book: row.book,
                chapter: row.chapter,
                verse: row.verse_number,
                text: row.verse_text,
              });
            }
          }
        } catch {
          // Non-fatal: canonical results still return.
        }
      }

      const matches = rankAndFilterVerses(candidates, upstreamQuery);
      cached = {
        expiresAt: Date.now() + CACHE_TTL_MS,
        searchedTranslation,
        matches,
      };
      setCached(cacheKey, cached);
    }

    const start = (page - 1) * limit;
    const results = cached.matches.slice(start, start + limit);
    const total = cached.matches.length;

    return json({
      results,
      total,
      page,
      limit,
      hasMore: start + results.length < total,
      translation,
      searchedTranslation: cached.searchedTranslation,
    });
  } catch (error) {
    console.error("Error searching Bible verses:", error);
    return json(
      { error: error instanceof Error ? error.message : "Failed to search verses", results: [] },
      500,
    );
  }
});