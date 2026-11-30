import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Content as DialogSurface } from '@radix-ui/react-dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { BIBLE_BOOKS } from '@/data/bibleContent';
import { getTranslationById } from '@/data/bibleTranslations';
import { useReadingRecents, saveReadingRecents } from '@/hooks/useReadingRecents';
import { groupReadingRecents, type ReadingRecent } from '@/lib/readingRecents';
import { readingRecentsLabels } from '@/lib/readingRecentsLabels';
import { Button } from '@/components/ui/button';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle } from '@/components/ui/dialog';

export function ReadingRecents() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language, tr } = useLanguage();
  const { items, enabled } = useReadingRecents();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const labels = readingRecentsLabels(language);

  useEffect(() => {
    const accountId = user?.id;
    if (!accountId) return;
    let active = true;
    // Existing reading progress seeds history without inventing a translation.
    supabase.from('reading_progress')
      .select('book_key, current_chapter, last_read_at')
      .eq('user_id', accountId).order('last_read_at', { ascending: false }).limit(200)
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        const previous: ReadingRecent[] = data.flatMap(row => {
          const book = BIBLE_BOOKS.find(book => book.title === row.book_key);
          if (!book || !row.current_chapter || row.current_chapter > book.totalChapters || !row.last_read_at) return [];
          return [{ book: book.title, chapter: row.current_chapter, visitedAt: row.last_read_at }];
        });
        saveReadingRecents(accountId, previous);
      });
    return () => { active = false; };
  }, [user?.id]);

  const reference = (item: ReadingRecent) => `${tr(item.book)} ${item.chapter}${item.verse ? `:${item.verse}` : ''}`;
  const translation = (item: ReadingRecent) => item.translationId ? getTranslationById(item.translationId)?.fullName : undefined;
  const openReading = (item: ReadingRecent) => {
    const book = BIBLE_BOOKS.find(book => book.title === item.book);
    if (!book) return;
    setExpanded(false);
    navigate('/reading', { state: {
      book: book.title, bookName: book.bookName, chapter: item.chapter,
      totalChapters: book.totalChapters, verse: item.verse, translationId: item.translationId,
    } });
  };

  if (!enabled) return null;

  const dateHeading = (visitedAt: string) =>
    new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(visitedAt));

  const row = (item: ReadingRecent, wide: boolean) => (
    <Button key={`${item.visitedAt}-${item.book}-${item.translationId ?? ''}`} variant="ghost"
      onClick={() => openReading(item)}
      className={`h-auto min-h-11 w-full flex-col items-start gap-0 rounded-md bg-transparent px-2 py-1.5 text-start font-normal text-muted-foreground hover:bg-transparent hover:text-foreground ${wide ? '' : 'min-h-10'}`}>
      <span className="w-full whitespace-normal break-normal text-sm">{reference(item)}</span>
      {translation(item) && <span className="w-full whitespace-normal break-normal text-[11px] leading-tight opacity-70">{translation(item)}</span>}
    </Button>
  );

  return (
    <div className="min-w-0 border-t border-border/30 pt-2" data-testid="reading-recents">
      <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(value => !value)}
        className="h-auto min-h-8 gap-1 rounded-md px-1 py-0.5 text-xs font-normal text-muted-foreground/80 hover:bg-transparent hover:text-muted-foreground">
        <span data-no-translate>{labels.recents}</span>
        <ChevronDown className={`h-3 w-3 shrink-0 opacity-70 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </Button>
      {items.length === 0 ? (
        <p className="pb-1 text-xs text-muted-foreground/70" data-no-translate>{labels.empty}</p>
      ) : open ? (
        <div className="-mx-1 pt-0.5">
          <div className="max-h-72 space-y-4 overflow-y-auto overscroll-contain px-1">
            {groupReadingRecents(items).map(group => (
              <section key={group.date} className="space-y-0.5">
                <h3 className="px-2 pb-1 text-xs font-normal tracking-wide text-muted-foreground/70" data-no-translate>
                  {dateHeading(group.items[0].visitedAt)}
                </h3>
                {group.items.map(item => row(item, true))}
              </section>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setExpanded(true)}
            className="mt-1 h-auto min-h-8 rounded-md px-2 py-0.5 text-xs font-normal text-muted-foreground/80 hover:bg-transparent hover:text-muted-foreground">
            <span data-no-translate>{labels.all}</span>
          </Button>
        </div>
      ) : (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto overscroll-x-contain px-1 py-1">
          {items.slice(0, 8).map(item => (
            <Button key={`${item.visitedAt}-${item.book}-${item.translationId ?? ''}`} variant="ghost"
              onClick={() => openReading(item)}
              className="h-auto min-h-10 w-auto shrink-0 flex-col items-start justify-center gap-0 rounded-md border border-border/30 bg-transparent px-2.5 py-1 text-start font-normal text-muted-foreground hover:bg-transparent hover:text-foreground">
              <span className="max-w-44 truncate text-sm">{reference(item)}</span>
              {translation(item) && <span className="max-w-44 truncate text-[11px] leading-tight opacity-70">{translation(item)}</span>}
            </Button>
          ))}
        </div>
      )}
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogPortal>
          <DialogOverlay className="data-[state=open]:animate-none data-[state=closed]:animate-none" />
          <DialogSurface aria-describedby={undefined}
            className="fixed inset-0 z-[100] flex h-dvh max-h-none max-w-none flex-col gap-0 overflow-hidden rounded-none border-0 bg-background p-0 shadow-lg sm:inset-auto sm:left-1/2 sm:top-1/2 sm:h-[80dvh] sm:max-h-[48rem] sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg">
            <div className="safe-top shrink-0 border-b border-border/30">
              <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center gap-2 px-4 py-3">
                <Button variant="ghost" size="icon" aria-label={tr('Back')} onClick={() => setExpanded(false)}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <DialogTitle className="text-center text-sm font-normal leading-normal tracking-wide text-muted-foreground" data-no-translate>{labels.recents}</DialogTitle>
              </div>
            </div>
            <div className="safe-bottom min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
              {items.length === 0 ? <p className="text-center text-sm text-muted-foreground/70" data-no-translate>{labels.empty}</p>
                : groupReadingRecents(items).map(group => (
                  <section key={group.date} className="mb-5 space-y-1">
                    <h3 className="px-2 pb-1 text-xs font-normal tracking-wide text-muted-foreground/70" data-no-translate>
                      {dateHeading(group.items[0].visitedAt)}
                    </h3>
                    <div className="space-y-0.5">
                      {group.items.map(item => row(item, true))}
                    </div>
                  </section>
                ))}
            </div>
          </DialogSurface>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
