import { useLanguage } from "@/contexts/LanguageContext";
import { saveReadingRecents } from "@/hooks/useReadingRecents";
import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from "react";
import { useScriptureSpeech } from "@/hooks/useScriptureSpeech";
import { SpeakableText, tokenize, type Token } from "@/components/reading/SpeakableText";
import { SpeechControls } from "@/components/reading/SpeechControls";
import { useNavigate, useLocation } from "react-router-dom";
import { Settings as SettingsIcon, Scroll, Type, ChevronLeft, ChevronRight, BookMarked, Highlighter, BookOpen, Bookmark, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useMusic } from "@/contexts/MusicContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DonateButton } from "@/components/DonateButton";
import { LanguageButton } from "@/components/LanguageButton";
import { ChapterSelector } from "@/components/ChapterSelector";
import { TranslationSelector } from "@/components/TranslationSelector";
import { bibleContent, BIBLE_BOOKS } from "@/data/bibleContent";
import { 
  BibleTranslation, 
  getUserPreferredTranslation,
  getTranslationById,
} from "@/data/bibleTranslations";
import { useTheme } from "next-themes";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import orthodoxCross from "@/assets/orthodox-cross.jpg";
import orthodoxCrossLight from "@/assets/orthodox-cross-light.png";
import { VerseNoteDialog } from "@/components/VerseNoteDialog";
import { BottomNavigation } from "@/components/BottomNavigation";
import { startReaderGesture, moveReaderGesture, readerPageTurn, readerScrollDirection, type ReaderGesture } from "@/lib/readerGesture";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

interface VerseHighlight {
  id: string;
  verse_number: number;
  highlight_color: string;
}

interface VerseBookmark {
  id: string;
  verse_number: number;
}

const HIGHLIGHT_COLORS = [
  { name: 'Yellow', value: 'yellow', bg: 'bg-yellow-200/30 dark:bg-yellow-400/20' },
  { name: 'Green', value: 'green', bg: 'bg-green-200/30 dark:bg-green-400/20' },
  { name: 'Blue', value: 'blue', bg: 'bg-blue-200/30 dark:bg-blue-400/20' },
  { name: 'Pink', value: 'pink', bg: 'bg-pink-200/30 dark:bg-pink-400/20' },
  { name: 'Purple', value: 'purple', bg: 'bg-purple-200/30 dark:bg-purple-400/20' },
];

const Reading = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const { theme } = useTheme();
  const { playSound } = useMusic();
  const contentRef = useRef<HTMLDivElement>(null);
  const [showBottomNav, setShowBottomNav] = useState(false);
  
  const state = location.state || {};
  const book = state.book || "John";
  const bookName = state.bookName || "Gospel of John";
  const initialChapter = state.chapter || 1;
  const totalChapters = state.totalChapters || 21;
  const initialVerse = typeof state.verse === "number" && state.verse >= 1 ? state.verse : null;

  const [fontSize, setFontSize] = useState([18]);
  const [chapter, setChapter] = useState(initialChapter);
  const [readingMode, setReadingMode] = useState<"scroll" | "page">(() => {
    const saved = localStorage.getItem('readingMode');
    return (saved === 'scroll' || saved === 'page') ? saved : 'scroll';
  });
  const [currentTranslation, setCurrentTranslation] = useState<BibleTranslation>(() => 
    getTranslationById(state.translationId) ?? getUserPreferredTranslation()
  );
  const { language: appLanguage } = useLanguage();
  const previousAppLanguage = useRef(appLanguage);
  useEffect(() => {
    if (previousAppLanguage.current === appLanguage) return;
    previousAppLanguage.current = appLanguage;
    setCurrentTranslation(getUserPreferredTranslation());
  }, [appLanguage]);
  useEffect(() => {
    const bookInfo = BIBLE_BOOKS.find(item => item.title === book);
    if (!user?.id || !bookInfo || chapter < 1 || chapter > bookInfo.totalChapters) return;
    saveReadingRecents(user.id, [{
      book, chapter, translationId: currentTranslation.id,
      verse: chapter === initialChapter ? initialVerse ?? undefined : undefined,
      visitedAt: new Date().toISOString(),
    }]);
  }, [user?.id, book, chapter, currentTranslation.id, initialChapter, initialVerse]);
  const [highlights, setHighlights] = useState<VerseHighlight[]>([]);
  const [bookmarks, setBookmarks] = useState<VerseBookmark[]>([]);
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState('yellow');
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const pendingTargetVerseRef = useRef<number | null>(initialVerse);
  const versesCacheKey = `cached_verses_${book}_${chapter}_${currentTranslation.id}`;
  const [verses, setVerses] = useState<Array<{number: number; text: string}>>(() => {
    try {
      const cached = sessionStorage.getItem(versesCacheKey);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [loadingVerses, setLoadingVerses] = useState(() => {
    return !sessionStorage.getItem(versesCacheKey);
  });
  const [noteVerse, setNoteVerse] = useState<{ number: number; text: string } | null>(null);
  const [showLongPressHint, setShowLongPressHint] = useState(false);
  const [hintCountdown, setHintCountdown] = useState(3);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);

  // Opening a chapter always begins at its top. An in-app route change keeps
  // the window's previous scroll position, which would otherwise drop the
  // reader partway down the chapter they tapped "Continue Reading" for.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.scrollingElement?.scrollTo(0, 0);
    document.querySelectorAll<HTMLElement>("[data-radix-scroll-area-viewport]").forEach((el) => {
      el.scrollTop = 0;
    });
  }, []);

  useEffect(() => {
    const targetVerse = pendingTargetVerseRef.current;
    if (!targetVerse || loadingVerses || verses.length === 0 || chapter !== initialChapter) return;
    const idx = verses.findIndex((v) => v.number === targetVerse);
    if (idx < 0) return;
    pendingTargetVerseRef.current = null;
    setSelectedVerse(verses[idx].number);
    if (readingMode === "page") {
      setCurrentVerseIndex(idx);
    } else {
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(`[data-verse-number="${verses[idx].number}"]`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }, [verses, loadingVerses, chapter, initialChapter, readingMode]);



  useEffect(() => {
    if (localStorage.getItem('seenLongPressHint_v2')) return;
    setShowLongPressHint(true);
    setHintCountdown(3);
    const interval = setInterval(() => {
      setHintCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showLongPressHint && hintCountdown === 0) {
      localStorage.setItem('seenLongPressHint_v2', '1');
    }
  }, [showLongPressHint, hintCountdown]);

  const startLongPress = (verse: { number: number; text: string }) => {
    longPressTriggeredRef.current = false;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setNoteVerse(verse);
    }, 500);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const openVerseNote = (verse: { number: number; text: string }) => {
    setNoteVerse(verse);
  };

  // Load verses from database first, then API, then fallback to hardcoded content
  useEffect(() => {
    const loadVerses = async () => {
      const translationId = currentTranslation.id;
      const cacheKey = `cached_verses_${book}_${chapter}_${translationId}`;

      // Use cached verses for instant display; only show loader if no cache
      let hasCache = false;
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setVerses(parsed);
            hasCache = true;
          }
        }
      } catch {}

      if (!hasCache) {
        setLoadingVerses(true);
      }

      const cacheVerses = (v: Array<{number: number; text: string}>) => {
        try { sessionStorage.setItem(cacheKey, JSON.stringify(v)); } catch {}
      };

      try {
        // First, try to load from database with specific translation
        const { data: dbVerses, error: dbError } = await supabase
          .from('bible_verses')
          .select('verse_number, verse_text')
          .eq('book', book)
          .eq('chapter', chapter)
          .eq('translation', translationId)
          .order('verse_number');

        if (!dbError && dbVerses && dbVerses.length > 0) {
          const formattedVerses = dbVerses.map(v => ({
            number: v.verse_number,
            text: v.verse_text
          }));
          setVerses(formattedVerses);
          cacheVerses(formattedVerses);
          setLoadingVerses(false);
          return;
        }

        // If not in database, check hardcoded content (only for OSB/default translation)
        if (translationId === 'osb') {
          const hardcodedVerses = bibleContent[book]?.[chapter];
          if (hardcodedVerses && hardcodedVerses.length > 0) {
            setVerses(hardcodedVerses);
            cacheVerses(hardcodedVerses);

            // Save hardcoded verses to database for future use
            const versesToInsert = hardcodedVerses.map(v => ({
              book,
              chapter,
              verse_number: v.number,
              verse_text: v.text,
              translation: translationId
            }));

            await supabase
              .from('bible_verses')
              .upsert(versesToInsert, {
                onConflict: 'book,chapter,verse_number,translation'
              });

            setLoadingVerses(false);
            return;
          }
        }

        // Try fetching from Bible API with translation
        const { data, error } = await supabase.functions.invoke('fetch-bible-chapter', {
          body: { book, chapter, translation: translationId }
        });

        if (error) throw error;

        if (data?.verses && data.verses.length > 0) {
          setVerses(data.verses);
          cacheVerses(data.verses);

          // Save API verses to database for future use
          const versesToInsert = data.verses.map((v: {number: number, text: string}) => ({
            book,
            chapter,
            verse_number: v.number,
            verse_text: v.text,
            translation: translationId
          }));

          await supabase
            .from('bible_verses')
            .upsert(versesToInsert, {
              onConflict: 'book,chapter,verse_number,translation'
            });
        } else if (!hasCache) {
          setVerses([]);
        }
      } catch (error) {
        console.error('Error loading verses:', error);
        if (!hasCache) setVerses([]);
      } finally {
        setLoadingVerses(false);
      }
    };

    loadVerses();
  }, [book, chapter, currentTranslation.id]);


  useEffect(() => {
    if (user) {
      loadHighlights();
      loadBookmarks();
      loadProgress();
    }
  }, [user, book, chapter]);

  // Persist reading mode preference
  useEffect(() => {
    localStorage.setItem('readingMode', readingMode);
  }, [readingMode]);

  const loadHighlights = async () => {
    try {
      const { data, error } = await supabase
        .from('verse_highlights')
        .select('*')
        .eq('user_id', user?.id)
        .eq('scripture_title', book)
        .eq('chapter', chapter);

      if (error) throw error;
      setHighlights(data || []);
    } catch (error) {
      console.error('Error loading highlights:', error);
    }
  };

  const loadBookmarks = async () => {
    try {
      const { data, error } = await supabase
        .from('verse_bookmarks')
        .select('*')
        .eq('user_id', user?.id)
        .eq('scripture_title', book)
        .eq('chapter', chapter);

      if (error) throw error;
      setBookmarks(data || []);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  };

  const loadProgress = async () => {
    try {
      const { data, error } = await supabase
        .from('reading_progress')
        .select('progress')
        .eq('user_id', user?.id)
        .eq('scripture_title', book)
        .eq('scripture_passage', `${book} ${chapter}`)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setProgress(data.progress);
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  };

  const saveProgress = async (newProgress: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('reading_progress')
        .upsert({
          user_id: user.id,
          scripture_title: book,
          scripture_passage: `${book} ${chapter}`,
          progress: newProgress,
          completed: newProgress === 100,
          current_chapter: chapter,
          current_verse: 1,
          book_key: book,
          last_read_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,scripture_title,scripture_passage'
        });

      if (error) throw error;
      setProgress(newProgress);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  // Auto-save reading position when chapter changes
  useEffect(() => {
    if (user && verses.length > 0) {
      const timer = setTimeout(() => {
        saveProgress(progress);
      }, 2000); // Save 2 seconds after chapter loads
      
      return () => clearTimeout(timer);
    }
  }, [chapter, user]);

  const toggleHighlight = async (verseNumber: number, color: string) => {
    if (!user) return;

    const existingHighlight = highlights.find(h => h.verse_number === verseNumber);

    try {
      if (existingHighlight) {
        // Update the color if it's different, otherwise remove
        if (existingHighlight.highlight_color !== color) {
          const { error } = await supabase
            .from('verse_highlights')
            .update({ highlight_color: color })
            .eq('id', existingHighlight.id);

          if (error) throw error;
          setHighlights(highlights.map(h => 
            h.verse_number === verseNumber ? { ...h, highlight_color: color } : h
          ));
          toast({ description: "Highlight color updated" });
        } else {
          const { error } = await supabase
            .from('verse_highlights')
            .delete()
            .eq('id', existingHighlight.id);

          if (error) throw error;
          setHighlights(highlights.filter(h => h.verse_number !== verseNumber));
          toast({ description: "Highlight removed" });
        }
      } else {
        const { data, error } = await supabase
          .from('verse_highlights')
          .insert({
            user_id: user.id,
            scripture_title: book,
            chapter: chapter,
            verse_number: verseNumber,
            highlight_color: color,
          })
          .select()
          .single();

        if (error) throw error;
        setHighlights([...highlights, data]);
        toast({ description: "Verse highlighted" });
      }
    } catch (error) {
      console.error('Error toggling highlight:', error);
      toast({ 
        description: "Failed to update highlight", 
        variant: "destructive" 
      });
    }
  };

  const handleVerseClick = (verseNumber: number) => {
    setSelectedVerse(verseNumber === selectedVerse ? null : verseNumber);
  };

  const handleChapterChange = async (newChapter: number) => {
    setChapter(newChapter);
    setSelectedVerse(null);
    setCurrentVerseIndex(0);
    setProgress(0);
    
    // Save progress when changing chapters
    if (user) {
      await saveProgress(0);
    }
  };

  const handleTranslationChange = (translation: BibleTranslation) => {
    setCurrentTranslation(translation);
    setSelectedVerse(null);
    setCurrentVerseIndex(0);
    toast({
      description: `Switched to ${translation.fullName}`,
      duration: 2000,
    });
  };

  // Page flips always land at the top of the new page.
  const scrollToPageTop = () => {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      document.scrollingElement?.scrollTo({ top: 0, behavior: "auto" });
      document.querySelectorAll<HTMLElement>("[data-radix-scroll-area-viewport]").forEach((el) => {
        el.scrollTop = 0;
      });
    });
  };

  const handleNextVerse = () => {
    if (currentVerseIndex < verses.length - 1) {
      setCurrentVerseIndex(currentVerseIndex + 1);
      setSelectedVerse(null);
      scrollToPageTop();
    } else if (chapter < totalChapters) {
      handleNextChapter();
    }
  };

  const handlePrevVerse = () => {
    if (currentVerseIndex > 0) {
      setCurrentVerseIndex(currentVerseIndex - 1);
      setSelectedVerse(null);
      scrollToPageTop();
    } else if (chapter > 1) {
      handlePrevChapter();
    }
  };

  const handleNextChapter = () => {
    if (chapter < totalChapters) {
      handleChapterChange(chapter + 1);
      scrollToPageTop();
    }
  };

  const handlePrevChapter = () => {
    if (chapter > 1) {
      handleChapterChange(chapter - 1);
      scrollToPageTop();
    }
  };

  const markChapterComplete = async () => {
    if (!user) return;

    // Celebrate instantly; saving continues in the background.
    toast({ description: "Chapter completed! 🎉", duration: 1000 });
    playSound('chapter');
    if (chapter < totalChapters) {
      setTimeout(() => handleChapterChange(chapter + 1), 300);
    }

    try {
      await Promise.all([
        saveProgress(100),
        supabase.from('completed_chapters').upsert(
          { user_id: user.id, book_key: book, chapter: chapter },
          { onConflict: 'user_id,book_key,chapter' }
        ),
      ]);

      import('@/utils/streakManager').then(m => m.updateUserStreak(user.id));
      import('@/lib/promptScheduler').then(m => m.trackMeaningfulCompletion(user.id, `bible:${book}:${chapter}`));
      supabase.rpc('award_leaderboard_point', { p_activity: 'chapter' }).then(() => {});

      const today = new Date().toISOString().slice(0, 10);
      const { data: existingActivity } = await supabase
        .from('friend_activities')
        .select('id')
        .eq('user_id', user.id)
        .eq('activity_type', 'chapter_completed')
        .gte('created_at', today)
        .contains('activity_data', { book_key: book, chapter: chapter })
        .maybeSingle();

      if (!existingActivity) {
        await supabase.rpc('log_friend_activity', {
          p_activity_type: 'chapter_completed',
          p_activity_data: { book_key: book, chapter: chapter },
        });
      }


      // Check if book is now complete
      const { data: completedInBook } = await supabase
        .from('completed_chapters')
        .select('chapter')
        .eq('user_id', user.id)
        .eq('book_key', book);

      const bookInfo = BIBLE_BOOKS.find((b) => b.title === book);
      if (bookInfo && completedInBook && completedInBook.length === bookInfo.totalChapters) {
        // Book just completed! Create friend activity and play sound
        playSound('book');

        await supabase.rpc('log_friend_activity', {
          p_activity_type: 'book_completed',
          p_activity_data: { book_key: book, book_name: bookInfo.bookName },
        });


        // Check if entire Bible is completed
        const { data: allCompleted } = await supabase
          .from('completed_chapters')
          .select('book_key, chapter')
          .eq('user_id', user.id);

        if (allCompleted) {
          const booksCompleted = new Map();
          allCompleted.forEach(c => {
            if (!booksCompleted.has(c.book_key)) {
              booksCompleted.set(c.book_key, new Set());
            }
            booksCompleted.get(c.book_key).add(c.chapter);
          });

          const allBooksComplete = BIBLE_BOOKS.every((book) => {
            const completedChaptersInBook = booksCompleted.get(book.title);
            return completedChaptersInBook && completedChaptersInBook.size === book.totalChapters;
          });

          if (allBooksComplete) {
            await supabase.rpc('log_friend_activity', {
              p_activity_type: 'bible_completed',
              p_activity_data: {
                total_chapters: BIBLE_BOOKS.reduce((sum: number, book: any) => sum + book.totalChapters, 0),
              },
            });
          }

        }
      }
    } catch (error) {
      console.error('Error saving completed chapter:', error);
    }
  };

  const toggleBookmark = async (verseNumber: number) => {
    if (!user) return;

    const existingBookmark = bookmarks.find(b => b.verse_number === verseNumber);

    try {
      if (existingBookmark) {
        const { error } = await supabase
          .from('verse_bookmarks')
          .delete()
          .eq('id', existingBookmark.id);

        if (error) throw error;
        setBookmarks(bookmarks.filter(b => b.verse_number !== verseNumber));
        toast({ description: "Bookmark removed" });
      } else {
        const { data, error } = await supabase
          .from('verse_bookmarks')
          .insert({
            user_id: user.id,
            scripture_title: book,
            chapter: chapter,
            verse_number: verseNumber,
          })
          .select()
          .single();

        if (error) throw error;
        setBookmarks([...bookmarks, data]);
        toast({ description: "Verse bookmarked" });
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast({ 
        description: "Failed to update bookmark", 
        variant: "destructive" 
      });
    }
  };

  const getHighlightColor = (verseNumber: number) => {
    const highlight = highlights.find(h => h.verse_number === verseNumber);
    return highlight ? HIGHLIGHT_COLORS.find(c => c.value === highlight.highlight_color) : null;
  };

  const isBookmarked = (verseNumber: number) => {
    return bookmarks.some(b => b.verse_number === verseNumber);
  };

  // Refs so the window-level swipe listener always calls the latest
  // navigation handlers without re-registering on every render.
  const swipeNavRef = useRef<{ next: () => void; prev: () => void; canNext: boolean; canPrev: boolean }>({ next: () => {}, prev: () => {}, canNext: false, canPrev: false });
  // Live horizontal drag distance; drives the incoming chapter/verse number badge.
  const [swipeDx, setSwipeDx] = useState(0);
  const swipeHandledAtRef = useRef(0);
  // Keep the swipe listener's handlers current: page mode flips verses,
  // scroll mode flips chapters.
  swipeNavRef.current = readingMode === "page"
    ? { next: handleNextVerse, prev: handlePrevVerse,
        canNext: !(currentVerseIndex === verses.length - 1 && chapter === totalChapters),
        canPrev: !(currentVerseIndex === 0 && chapter === 1) }
    : { next: handleNextChapter, prev: handlePrevChapter,
        canNext: chapter < totalChapters, canPrev: chapter > 1 };
  const nextSwipeLabel = readingMode === "page"
    ? (currentVerseIndex < verses.length - 1 ? `${verses[currentVerseIndex + 1]?.number ?? ""}` : `${chapter + 1}`)
    : `${chapter + 1}`;
  const prevSwipeLabel = readingMode === "page"
    ? (currentVerseIndex > 0 ? `${verses[currentVerseIndex - 1]?.number ?? ""}` : `${chapter - 1}`)
    : `${chapter - 1}`;

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!contentRef.current) return;
    // A horizontal swipe across the text also produces a click — ignore it
    // so a page flip doesn't immediately trigger a second navigation.
    if (Date.now() - swipeHandledAtRef.current < 400) return;
    
    const rect = contentRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const halfWidth = rect.width / 2;

    if (readingMode === "page") {
      // In page mode, navigate verses
      if (clickX < halfWidth) {
        handlePrevVerse();
      } else {
        handleNextVerse();
      }
    } else {
      // In scroll mode, navigate chapters
      if (clickX < halfWidth) {
        if (chapter > 1) {
          handlePrevChapter();
        }
      } else {
        if (chapter < totalChapters) {
          handleNextChapter();
        }
      }
    }
  };

  // Touch owns intent; scroll events supplement it when a WebView throttles moves.
  useEffect(() => {
    const inOverlay = (target: EventTarget | null) =>
      target instanceof Element &&
      !!(target.closest("[data-radix-popper-content-wrapper]") || target.closest('[role="dialog"]'));
    let ignoring = false;
    let onControl = false;
    let hidDuringGesture = false;
    let gesture: ReaderGesture | null = null;
    let directionY = 0;
    let userScrollUntil = 0;
    let scrollAnchor = window.scrollY;
    const start = (x: number, y: number, target: EventTarget | null) => {
      ignoring = inOverlay(target);
      onControl = target instanceof Element && !!target.closest('button, a, input, [role="slider"], [role="combobox"], nav');
      gesture = startReaderGesture(x, y);
      directionY = y;
      hidDuringGesture = false;
      userScrollUntil = 0;
      scrollAnchor = window.scrollY;
    };
    const move = (x: number, y: number) => {
      if (ignoring || !gesture) return;
      gesture = moveReaderGesture(gesture, x, y);
      const dx = x - gesture.x;
      if (gesture.axis === "horizontal" && !onControl) {
        const nav = swipeNavRef.current;
        const vertical = gesture.maxY - gesture.minY;
        setSwipeDx(Math.abs(dx) > 12 && Math.abs(dx) > vertical * 2.5 && (dx < 0 ? nav.canNext : nav.canPrev) ? dx : 0);
        return;
      }
      setSwipeDx(0);
      if (gesture.axis === "pending" && Math.abs(dx) > Math.abs(y - gesture.y)) return;
      const movement = y - directionY;
      if (movement <= -6) {
        hidDuringGesture = true;
        directionY = y;
        setShowBottomNav(false);
      } else if (movement >= 4) {
        directionY = y;
        if (!hidDuringGesture) setShowBottomNav(true);
      }
    };
    const end = (cancelled = false) => {
      const turn = !cancelled && !ignoring && !onControl && gesture ? readerPageTurn(gesture) : null;
      userScrollUntil = !ignoring && gesture?.axis !== "horizontal" ? performance.now() + 800 : 0;
      if (turn) {
        swipeHandledAtRef.current = Date.now();
        userScrollUntil = 0;
        if (turn === "next" && swipeNavRef.current.canNext) swipeNavRef.current.next();
        else if (turn === "prev" && swipeNavRef.current.canPrev) swipeNavRef.current.prev();
      }
      gesture = null;
      setSwipeDx(0);
    };
    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (e.touches.length !== 1 || !touch) { end(true); ignoring = true; return; }
      start(touch.clientX, touch.clientY, e.target);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) { end(true); ignoring = true; return; }
      const touch = e.touches[0];
      if (touch) move(touch.clientX, touch.clientY);
    };
    const onTouchEnd = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      if (touch) move(touch.clientX, touch.clientY);
      end();
    };
    const onCancel = () => end(true);
    // Touch events survive native scrolling's pointercancel; do not process both streams.
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && e.isPrimary && e.button === 0) start(e.clientX, e.clientY, e.target);
    };
    const onPointerMove = (e: PointerEvent) => { if (e.pointerType !== "touch") move(e.clientX, e.clientY); };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") { move(e.clientX, e.clientY); end(); }
    };
    const onPointerCancel = (e: PointerEvent) => { if (e.pointerType !== "touch") end(true); };
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const overlayOpen = !!document.querySelector('[role="dialog"], [data-radix-popper-content-wrapper]');
      if (ignoring || onControl || overlayOpen || gesture?.axis === "horizontal" || (!gesture && performance.now() > userScrollUntil)) {
        scrollAnchor = y;
        return;
      }
      const direction = readerScrollDirection(scrollAnchor, y, max);
      if (direction || y < 0 || y > max || scrollAnchor < 0 || scrollAnchor > max) scrollAnchor = y;
      // Momentum from the preceding stroke must not overrule the new finger direction.
      if (gesture?.axis === "vertical" && ((gesture.lastY > gesture.y && direction === "hide") || (gesture.lastY < gesture.y && direction === "show"))) return;
      if (direction === "hide") {
        setShowBottomNav(false);
      } else if (direction === "show" && !hidDuringGesture) setShowBottomNav(true);
    };
    const onWheel = (e: WheelEvent) => {
      if (inOverlay(e.target) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      ignoring = false;
      onControl = false;
      hidDuringGesture = e.deltaY > 5;
      userScrollUntil = performance.now() + 800;
      scrollAnchor = window.scrollY;
      if (e.deltaY < -5) setShowBottomNav(true);
      else if (e.deltaY > 5) setShowBottomNav(false);
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener("touchstart", onTouchStart, opts);
    window.addEventListener("touchmove", onTouchMove, opts);
    window.addEventListener("touchend", onTouchEnd, opts);
    window.addEventListener("touchcancel", onCancel, opts);
    window.addEventListener("pointerdown", onPointerDown, opts);
    window.addEventListener("pointermove", onPointerMove, opts);
    window.addEventListener("pointerup", onPointerUp, opts);
    window.addEventListener("pointercancel", onPointerCancel, opts);
    window.addEventListener("scroll", onScroll, opts);
    window.addEventListener("wheel", onWheel, opts);
    return () => {
      window.removeEventListener("touchstart", onTouchStart, opts);
      window.removeEventListener("touchmove", onTouchMove, opts);
      window.removeEventListener("touchend", onTouchEnd, opts);
      window.removeEventListener("touchcancel", onCancel, opts);
      window.removeEventListener("pointerdown", onPointerDown, opts);
      window.removeEventListener("pointermove", onPointerMove, opts);
      window.removeEventListener("pointerup", onPointerUp, opts);
      window.removeEventListener("pointercancel", onPointerCancel, opts);
      window.removeEventListener("scroll", onScroll, opts);
      window.removeEventListener("wheel", onWheel, opts);
    };
  }, []);

  const speechData = useMemo(() => {
    const words: string[] = [];
    const verseTokens: Token[][] = [];
    const wordVerse: number[] = [];
    const ranges: Array<[number, number]> = [];
    verses.forEach((v, vi) => {
      const { tokens, words: w } = tokenize(v.text, words.length);
      ranges.push([words.length, words.length + w.length - 1]);
      w.forEach(() => wordVerse.push(vi));
      words.push(...w);
      verseTokens.push(tokens);
    });
    return { words, verseTokens, wordVerse, ranges };
  }, [verses]);
  // Continuous listening: finished chapter is marked complete and the next one plays.
  const autoNextRef = useRef<string[] | null>(null);
  const handleSpeechChapterEnd = async () => {
    await markChapterComplete();
    if (chapter < totalChapters) {
      autoNextRef.current = speechData.words;
      handleNextChapter();
    }
  };
  const speech = useScriptureSpeech(speechData.words, `${book}|${chapter}|${currentTranslation.id}`, handleSpeechChapterEnd);
  useEffect(() => {
    const prev = autoNextRef.current;
    if (!prev || loadingVerses || speechData.words.length === 0 || speechData.words === prev) return;
    autoNextRef.current = null;
    setCurrentVerseIndex(0);
    speech.play();
  }, [speechData.words, loadingVerses, speech.play]);
  const spokenUpToFor = (vi: number) => {
    if (!speech.active || speech.current < 0) return -1;
    const [a, b] = speechData.ranges[vi] ?? [0, -1];
    return speech.current < a ? -1 : Math.min(speech.current, b);
  };
  const handleWordTap = useCallback((i: number) => speech.seek(i), [speech.seek]);
  const wordsInteractive = speech.status === "playing" || speech.status === "paused";

  // Page mode follows the voice from verse to verse.
  useEffect(() => {
    if (readingMode !== "page" || speech.status !== "playing" || speech.current < 0) return;
    const vi = speechData.wordVerse[speech.current];
    if (vi !== undefined && vi !== currentVerseIndex) setCurrentVerseIndex(vi);
  }, [speech.current, speech.status, readingMode]);

  // Slowly and continuously glide the page so the spoken word stays in the reading zone.
  const ttsCurrentRef = useRef(-1);
  ttsCurrentRef.current = speech.current;
  useEffect(() => {
    if (speech.status !== "playing" || !speech.autoScroll) return;
    let raf = 0;
    const tick = () => {
      const el = contentRef.current?.querySelector(`[data-word="${ttsCurrentRef.current}"]`);
      if (el) {
        const r = el.getBoundingClientRect();
        const diff = r.top - window.innerHeight * 0.4;
        if (Math.abs(diff) > 6) window.scrollBy(0, Math.sign(diff) * Math.min(Math.abs(diff) * 0.03, 6));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speech.status, speech.autoScroll]);

  useEffect(() => {
    if (speech.error) toast({ description: speech.error });
  }, [speech.error]);

  return (
    <div
      className="min-h-screen gradient-peaceful"
      style={{ paddingBottom: showBottomNav ? "calc(var(--bottom-nav-height, 4.5rem) + 2.5rem)" : undefined }}
    >
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-md sticky top-0 z-50 shadow-sm safe-top">
        <div className="container mx-auto px-4 lg:px-2 py-4">
          {/* min-h-12 matches the Scripture dashboard header, whose 3rem logo sets the row height, so the back button and the icon row sit at the same vertical position on both screens. */}
          <div className="flex items-center justify-between min-h-12">
            <div className="header-title-group flex items-center gap-3">
              <Button variant="ghost" onClick={() => navigate('/index')}>
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </Button>
            </div>
            <nav className="header-icon-nav flex items-center">
              <DonateButton />
              <LanguageButton />
              <ThemeToggle />
              <Button variant="ghost" size="icon" onClick={() => navigate('/settings')}>
                <SettingsIcon className="w-5 h-5" />
              </Button>
            </nav>
          </div>
        </div>
        <div className="container mx-auto px-4 py-4">

          <ChapterSelector
            book={bookName}
            totalChapters={totalChapters}
            currentChapter={chapter}
            onChapterChange={handleChapterChange}
          />

          {/* Controls */}
          <div className="flex items-center justify-between mt-4 gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-2 sm:gap-3">
              <Type className="w-4 h-4 flex-shrink-0" />
              <Slider
                value={fontSize}
                onValueChange={setFontSize}
                min={14}
                max={24}
                step={2}
                className="w-20 sm:w-28"
              />
              <div className="border-l border-border/50 pl-2 sm:pl-3">
                <TranslationSelector
                  currentTranslation={currentTranslation}
                  onTranslationChange={handleTranslationChange}
                />
              </div>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              <SpeechControls speech={speech} disabled={loadingVerses || verses.length === 0} />
              <Button
                variant={readingMode === "scroll" ? "default" : "outline"}
                size="sm"
                onClick={() => setReadingMode("scroll")}
                className="text-xs sm:text-sm"
              >
                <Scroll className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Scroll</span>
              </Button>
              <Button
                variant={readingMode === "page" ? "default" : "outline"}
                size="sm"
                onClick={() => setReadingMode("page")}
                className="text-xs sm:text-sm"
              >
                <BookOpen className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Page</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Reading Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 shadow-sacred">
            <div className={`space-y-6 ${speech.status === "fading" ? "tts-fade-out" : ""}`} ref={contentRef}>
              <div className="text-center border-b pb-4">
                <h1 className="text-3xl font-bold">{bookName}</h1>
                <p className="text-muted-foreground mt-2">Chapter {chapter}</p>
              </div>

              {/* Verses */}
              {readingMode === "scroll" ? (
                <div 
                  className="space-y-4" 
                  style={{ fontSize: `${fontSize[0]}px`, lineHeight: '1.8' }}
                  onClick={handleContentClick}
                >
                  {loadingVerses ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading verses...</p>
                      </div>
                    </div>
                  ) : verses.length > 0 ? (
                    verses.map((verse, verseIdx) => {
                      const highlightColor = getHighlightColor(verse.number);
                      const bookmarked = isBookmarked(verse.number);
                      return (
                        <div
                          key={verse.number}
                          data-verse-number={verse.number}
                          className={`
                            group relative p-3 rounded-lg transition-all cursor-pointer
                            ${highlightColor ? highlightColor.bg : 'hover:bg-muted/50'}
                            ${selectedVerse === verse.number ? 'ring-2 ring-primary' : ''}
                          `}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (longPressTriggeredRef.current) {
                              longPressTriggeredRef.current = false;
                              return;
                            }
                            if (wordsInteractive) {
                              speech.seek(speechData.ranges[verseIdx]?.[0] ?? 0);
                              return;
                            }
                            handleVerseClick(verse.number);
                          }}


                          onTouchStart={() => startLongPress(verse)}
                          onTouchEnd={cancelLongPress}
                          onTouchMove={cancelLongPress}
                          onMouseDown={() => startLongPress(verse)}
                          onMouseUp={cancelLongPress}
                          onMouseLeave={cancelLongPress}
                        >
                          <span className="font-bold text-primary mr-2">{verse.number}</span>
                          {bookmarked && <Bookmark className="w-3 h-3 inline-block mr-1 fill-primary text-primary" />}
                          <span data-no-translate><SpeakableText tokens={speechData.verseTokens[verseIdx] ?? []} spokenUpTo={spokenUpToFor(verseIdx)} currentIndex={speech.current} interactive={wordsInteractive} onWordTap={handleWordTap} /></span>
                          
                          {selectedVerse === verse.number && (
                            <div className="absolute right-2 top-2 flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(verse.number);
                                }}
                              >
                                <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                              </Button>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Highlighter className="w-4 h-4" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-48 p-2" onClick={(e) => e.stopPropagation()}>
                                  <div className="space-y-2">
                                    {HIGHLIGHT_COLORS.map((color) => (
                                      <Button
                                        key={color.value}
                                        variant="ghost"
                                        className="w-full justify-start"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleHighlight(verse.number, color.value);
                                        }}
                                      >
                                        <div className={`w-4 h-4 rounded mr-2 ${color.bg}`}></div>
                                        {color.name}
                                      </Button>
                                    ))}
                                    {highlightColor && (
                                      <>
                                        <div className="border-t my-2"></div>
                                        <Button
                                          variant="ghost"
                                          className="w-full justify-start text-destructive"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleHighlight(verse.number, highlightColor.value);
                                          }}
                                        >
                                          Remove Highlight
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <BookMarked className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Chapter content not yet available</p>
                      <p className="text-sm mt-2">This chapter will be added soon</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="min-h-[400px] flex flex-col justify-between">
                  {loadingVerses ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading verses...</p>
                      </div>
                    </div>
                  ) : verses.length > 0 ? (
                    <>
                      <div
                        className={`
                          flex-1 p-6 rounded-lg transition-all cursor-pointer
                          ${getHighlightColor(verses[currentVerseIndex].number) ? getHighlightColor(verses[currentVerseIndex].number)!.bg : 'hover:bg-muted/30'}
                          ${selectedVerse === verses[currentVerseIndex].number ? 'ring-2 ring-primary' : ''}
                        `}
                        style={{ fontSize: `${fontSize[0]}px`, lineHeight: '1.8' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (longPressTriggeredRef.current) {
                            longPressTriggeredRef.current = false;
                            return;
                          }
                          if (wordsInteractive) {
                            speech.seek(speechData.ranges[currentVerseIndex]?.[0] ?? 0);
                            return;
                          }
                          handleVerseClick(verses[currentVerseIndex].number);
                        }}


                        onTouchStart={() => startLongPress(verses[currentVerseIndex])}
                        onTouchEnd={cancelLongPress}
                        onTouchMove={cancelLongPress}
                        onMouseDown={() => startLongPress(verses[currentVerseIndex])}
                        onMouseUp={cancelLongPress}
                        onMouseLeave={cancelLongPress}
                      >
                        <div className="text-center space-y-4">
                          <div>
                            <sup className="font-bold text-primary text-xl mr-2">{verses[currentVerseIndex].number}</sup>
                            {isBookmarked(verses[currentVerseIndex].number) && (
                              <Bookmark className="w-4 h-4 inline-block mr-2 fill-primary text-primary" />
                            )}
                          </div>
                          <p data-no-translate className="leading-relaxed"><SpeakableText tokens={speechData.verseTokens[currentVerseIndex] ?? []} spokenUpTo={spokenUpToFor(currentVerseIndex)} currentIndex={speech.current} interactive={wordsInteractive} onWordTap={handleWordTap} /></p>
                          
                          {selectedVerse === verses[currentVerseIndex].number && (
                            <div className="flex justify-center gap-2 mt-4">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(verses[currentVerseIndex].number);
                                }}
                              >
                                <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked(verses[currentVerseIndex].number) ? 'fill-current' : ''}`} />
                                {isBookmarked(verses[currentVerseIndex].number) ? 'Remove Bookmark' : 'Bookmark'}
                              </Button>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Highlighter className="w-4 h-4 mr-2" />
                                    Highlight
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-48 p-2" onClick={(e) => e.stopPropagation()}>
                                  <div className="space-y-2">
                                    {HIGHLIGHT_COLORS.map((color) => (
                                      <Button
                                        key={color.value}
                                        variant="ghost"
                                        className="w-full justify-start"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleHighlight(verses[currentVerseIndex].number, color.value);
                                        }}
                                      >
                                        <div className={`w-4 h-4 rounded mr-2 ${color.bg}`}></div>
                                        {color.name}
                                      </Button>
                                    ))}
                                    {getHighlightColor(verses[currentVerseIndex].number) && (
                                      <>
                                        <div className="border-t my-2"></div>
                                        <Button
                                          variant="ghost"
                                          className="w-full justify-start text-destructive"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleHighlight(verses[currentVerseIndex].number, getHighlightColor(verses[currentVerseIndex].number)!.value);
                                          }}
                                        >
                                          Remove Highlight
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <BookMarked className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Chapter content not yet available</p>
                      <p className="text-sm mt-2">This chapter will be added soon</p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between pt-6 border-t gap-2 flex-wrap sm:flex-nowrap">
                {readingMode === "page" && verses.length > 0 && (
                  <div
                    className="h-1.5 flex-1 min-w-[3rem] rounded-full bg-muted overflow-hidden"
                    aria-label="Chapter progress"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${((currentVerseIndex + 1) / verses.length) * 100}%` }}
                    />
                  </div>
                )}
                {verses.length > 0 && (readingMode === "scroll" || currentVerseIndex === verses.length - 1) && (
                  <Button
                    variant="sacred"
                    onClick={markChapterComplete}
                    className={`reading-complete-button mx-auto h-12 px-6 text-sm sm:text-base ${readingMode === "scroll" ? "w-full" : "min-w-[12rem]"}`}
                  >
                    <BookMarked className="!h-5 !w-5 sm:mr-2" />
                    <span className="hidden xs:inline">Mark </span>Complete
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </main>

      {noteVerse && (
        <VerseNoteDialog
          open={!!noteVerse}
          onOpenChange={(o) => { if (!o) setNoteVerse(null); }}
          book={book}
          bookName={bookName}
          chapter={chapter}
          verseNumber={noteVerse.number}
          verseText={noteVerse.text}
        />
      )}
      <Dialog
        open={showLongPressHint}
        onOpenChange={(o) => {
          if (!o && hintCountdown === 0) setShowLongPressHint(false);
        }}
      >
        <DialogContent
          className={`sm:max-w-md ${hintCountdown > 0 ? '[&>button]:hidden' : ''}`}
          onPointerDownOutside={(e) => { if (hintCountdown > 0) e.preventDefault(); }}
          onEscapeKeyDown={(e) => { if (hintCountdown > 0) e.preventDefault(); }}
          onInteractOutside={(e) => { if (hintCountdown > 0) e.preventDefault(); }}
        >

          <DialogHeader className="sm:text-center">
            <DialogTitle>Tip: Take notes on any verse</DialogTitle>
            <DialogDescription>
              Long press any verse to save a note, voice recording, or drawing about it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              disabled={hintCountdown > 0}
              onClick={() => setShowLongPressHint(false)}
              className="w-full"
            >
              {hintCountdown > 0 ? `Got it (${hintCountdown})` : "Got it"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Incoming chapter/verse number slides in from the side being swiped toward. */}
      {swipeDx !== 0 && (
        <div
          aria-hidden
          className={`fixed top-1/2 z-40 -translate-y-1/2 rounded-lg bg-muted px-3 py-2 text-xl font-semibold text-foreground shadow-md pointer-events-none ${swipeDx < 0 ? "right-3" : "left-3"}`}
          style={{
            opacity: Math.min(1, Math.abs(swipeDx) / 60),
            transform: `translateY(-50%) translateX(${swipeDx < 0 ? Math.max(0, 40 - Math.abs(swipeDx) / 1.5) : -Math.max(0, 40 - Math.abs(swipeDx) / 1.5)}px)`,
          }}
        >
          {swipeDx < 0 ? nextSwipeLabel : prevSwipeLabel}
        </div>
      )}

      {/* Floating page arrows ride with the bottom bar. */}
      <div
        className={`fixed left-0 right-0 z-40 flex justify-between px-3 pointer-events-none transition-all duration-150 ${showBottomNav ? "opacity-100" : "opacity-0 translate-y-6"}`}
        style={{ bottom: showBottomNav ? "calc(var(--bottom-nav-height, 72px) + 0.5rem)" : "calc(env(safe-area-inset-bottom) + 0.75rem)" }}
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous"
          onClick={readingMode === "page" ? handlePrevVerse : handlePrevChapter}
          disabled={!swipeNavRef.current.canPrev}
          className={`h-12 w-12 rounded-xl border border-border bg-card/95 text-muted-foreground backdrop-blur-sm shadow-md hover:bg-card hover:text-primary active:scale-95 ${showBottomNav ? "pointer-events-auto" : ""} ${swipeNavRef.current.canPrev ? "" : "invisible"}`}
        >
          <ChevronLeft className="!h-6 !w-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next"
          onClick={readingMode === "page" ? handleNextVerse : handleNextChapter}
          disabled={!swipeNavRef.current.canNext}
          className={`h-12 w-12 rounded-xl border border-border bg-card/95 text-muted-foreground backdrop-blur-sm shadow-md hover:bg-card hover:text-primary active:scale-95 ${showBottomNav ? "pointer-events-auto" : ""} ${swipeNavRef.current.canNext ? "" : "invisible"}`}
        >
          <ChevronRight className="!h-6 !w-6" />
        </Button>
      </div>

      {/* Transform applies to the fixed nav itself; a transformed wrapper would become its containing block and keep it on screen. */}
      <div
        aria-hidden={!showBottomNav}
        className={`[&>nav]:transition-transform [&>nav]:duration-150 ${
          showBottomNav
            ? "[&>nav]:translate-y-0"
            : "[&>nav]:translate-y-full [&>nav]:pointer-events-none"
        }`}
      >
        <BottomNavigation />
      </div>
    </div>
  );
};

export default Reading;
