import { useEffect, useState } from "react";
import { ChevronRight, Info } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  AFRICA_AID_MESSAGE,
  AFRICA_CRISIS_COUNTRIES,
  qualifiesForAfricaAid,
  type AfricaCrisisCountry,
} from "@/data/africaChristianCrisis";

interface AfricaChristianCrisisNoticeProps {
  effectiveAmount: number;
  parentOpen: boolean;
}

export const AfricaChristianCrisisNotice = ({
  effectiveAmount,
  parentOpen,
}: AfricaChristianCrisisNoticeProps) => {
  const { tr } = useLanguage();
  const [listOpen, setListOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<AfricaCrisisCountry | null>(null);
  const highlighted = qualifiesForAfricaAid(effectiveAmount);

  useEffect(() => {
    if (!parentOpen) {
      setListOpen(false);
      setSelectedCountry(null);
    }
  }, [parentOpen]);

  return (
    <>
      <div
        className={`flex items-start justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs leading-relaxed transition-colors ${
          highlighted
            ? "border-primary/40 bg-primary/5 text-foreground"
            : "border-border bg-muted/30 text-muted-foreground"
        }`}
      >
        <p className="min-w-0 flex-1">{tr(AFRICA_AID_MESSAGE)}</p>
        <button
          type="button"
          onClick={() => setListOpen(true)}
          aria-label={tr("Learn where Christians face targeted violence in Africa")}
          className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/40 text-primary transition-colors hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <Dialog
        open={listOpen}
        onOpenChange={(next) => {
          setListOpen(next);
          if (!next) setSelectedCountry(null);
        }}
      >
        <DialogContent
          className="sm:max-w-md max-h-[78vh] flex flex-col p-6"
          onInteractOutside={(e) => {
            if (selectedCountry) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (selectedCountry) e.preventDefault();
          }}
        >
          <DialogHeader className="text-left space-y-1.5 pr-6">
            <DialogTitle className="text-lg font-semibold leading-snug">
              {tr("Targeted Violence Against Christians in Africa")}
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              {tr("Select a country to read what Christians are facing there.")}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain -mx-1 px-1 space-y-1.5">
            {AFRICA_CRISIS_COUNTRIES.map((country) => (
              <button
                key={country.id}
                type="button"
                onClick={() => setSelectedCountry(country)}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <span className="min-w-0 flex-1">{tr(country.name)}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            ))}
          </div>

          <p className="text-[11px] leading-snug text-muted-foreground">
            {tr("Based on reporting from Open Doors and Aid to the Church in Need.")}
          </p>

          <Dialog
            open={selectedCountry !== null}
            onOpenChange={(next) => {
              if (!next) setSelectedCountry(null);
            }}
          >
            <DialogContent className="sm:max-w-md max-h-[78vh] overflow-y-auto overscroll-contain p-6">
              <DialogHeader className="text-left space-y-1 pr-6">
                <DialogTitle className="text-xl font-semibold leading-snug">
                  {selectedCountry ? tr(selectedCountry.name) : ""}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  {tr("Situation facing Christians in this country")}
                </DialogDescription>
              </DialogHeader>
              {selectedCountry && (
                <p className="text-sm leading-relaxed text-foreground">
                  {tr(selectedCountry.summary)}
                </p>
              )}
            </DialogContent>
          </Dialog>
        </DialogContent>
      </Dialog>
    </>
  );
};