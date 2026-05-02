import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ALL_LANGUAGES } from "@/lib/languages";
import { Check, ChevronDown, Search, Globe } from "lucide-react";

interface LanguageStepProps {
  onNext: () => void;
}

export function LanguageStep({ onNext }: LanguageStepProps) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedLang = ALL_LANGUAGES.find((l) => l.code === language) ?? ALL_LANGUAGES[24]; // default English

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return ALL_LANGUAGES;
    return ALL_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [search]);

  const handleSelect = (code: string) => {
    setLanguage(code as any);
    setOpen(false);
    setSearch("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-lg mx-auto w-full"
    >
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <Globe className="text-primary" size={26} />
        </div>
        <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-3">{t.step_language}</h2>
        <p className="text-muted-foreground text-sm">Choose from 130+ world languages</p>
      </div>

      {/* Dropdown trigger */}
      <div className="relative mb-10">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border-2 border-primary/30 bg-card hover:border-primary/60 transition-all shadow-sm text-left"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl font-serif text-foreground">{selectedLang.nativeName}</span>
            <span className="text-sm text-muted-foreground">— {selectedLang.name}</span>
          </div>
          <ChevronDown
            size={18}
            className={`text-muted-foreground flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>

        {/* Dropdown panel */}
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-50 top-full mt-2 left-0 right-0 bg-card border border-border rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Search */}
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search languages..."
                  className="pl-8 h-9 text-sm bg-muted/40 border-0 focus-visible:ring-1"
                />
              </div>
            </div>

            {/* Language list */}
            <div className="max-h-72 overflow-y-auto overscroll-contain">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">No languages found</div>
              ) : (
                filtered.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelect(lang.code)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-primary/5 transition-colors ${
                      language === lang.code ? "bg-primary/8" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base font-serif text-foreground flex-shrink-0">{lang.nativeName}</span>
                      <span className="text-xs text-muted-foreground truncate">{lang.name}</span>
                    </div>
                    {language === lang.code && (
                      <Check size={14} className="text-primary flex-shrink-0" />
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={onNext}
          className="px-8 bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-next-language"
        >
          {t.continue_btn}
        </Button>
      </div>
    </motion.div>
  );
}
