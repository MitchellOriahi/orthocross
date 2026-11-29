export {
  ADDITIONAL_BOOKS,
  CANONICAL_BOOKS,
  cleanBibleSearchText,
  extractSearchKeywords,
  normalizeSearchQuery,
  rankAndFilterVerses,
  resolveSearchSources,
  type BibleSearchMatch,
  type BibleSearchSource,
  type RawBibleSearchCandidate,
} from "../../supabase/functions/_shared/bibleSearch";