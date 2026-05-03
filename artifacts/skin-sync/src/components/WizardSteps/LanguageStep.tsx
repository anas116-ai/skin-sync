import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { ALL_LANGUAGES } from "@/lib/languages";
import { Check, ChevronDown, Search, Globe, ArrowLeft } from "lucide-react";

interface LanguageStepProps {
  onNext: () => void;
  onBack: () => void;
}

export function LanguageStep({ onNext, onBack }: LanguageStepProps) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedLang = ALL_LANGUAGES.find((l) => l.code === language) ?? ALL_LANGUAGES[24];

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
      {/* Back */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-white/45 hover:text-white/80 mb-8 transition-colors"
      >
        <ArrowLeft size={14} /> Back
      </motion.button>

      <div className="text-center mb-10">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{
            background: "rgba(124,58,237,0.18)",
            border: "1px solid rgba(124,58,237,0.35)",
            boxShadow: "0 0 24px rgba(124,58,237,0.2)",
          }}
        >
          <Globe className="text-violet-400" size={28} />
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-serif text-white mb-2">{t.step_language}</h2>
        <p className="text-white/45 text-sm">Choose from 130+ world languages</p>
      </div>

      {/* Dropdown trigger */}
      <div className="relative mb-10">
        <motion.button
          whileHover={{ borderColor: "rgba(124,58,237,0.7)" }}
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border-2 text-left transition-all"
          style={{
            background: "rgba(255,255,255,0.05)",
            borderColor: "rgba(124,58,237,0.35)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl font-serif text-white">{selectedLang.nativeName}</span>
            <span className="text-sm text-white/45">— {selectedLang.name}</span>
          </div>
          <ChevronDown
            size={18}
            className={`text-white/45 flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </motion.button>

        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-50 top-full mt-2 left-0 right-0 rounded-2xl shadow-2xl overflow-hidden"
            style={{
              background: "rgba(15,7,32,0.97)",
              border: "1px solid rgba(124,58,237,0.25)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div className="p-3 border-b border-white/8">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search languages..."
                  className="w-full pl-8 pr-4 h-9 text-sm rounded-xl outline-none text-white placeholder-white/30"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
                />
              </div>
            </div>
            <div className="max-h-72 overflow-y-auto overscroll-contain">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-white/40">No languages found</div>
              ) : (
                filtered.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelect(lang.code)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors"
                    style={{
                      background: language === lang.code ? "rgba(124,58,237,0.15)" : "transparent",
                    }}
                    onMouseEnter={(e) => { if (language !== lang.code) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
                    onMouseLeave={(e) => { if (language !== lang.code) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base font-serif text-white flex-shrink-0">{lang.nativeName}</span>
                      <span className="text-xs text-white/40 truncate">{lang.name}</span>
                    </div>
                    {language === lang.code && <Check size={14} className="text-violet-400 flex-shrink-0" />}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Nav buttons */}
      <div className="flex justify-between">
        <motion.button
          onClick={onBack}
          className="px-6 py-2.5 rounded-full text-sm font-medium text-white/60 hover:text-white/90 border border-white/15 hover:border-white/30 transition-all"
        >
          {t.back_btn}
        </motion.button>
        <motion.button
          onClick={onNext}
          whileHover={{ scale: 1.04, boxShadow: "0 0 32px rgba(124,58,237,0.45)" }}
          whileTap={{ scale: 0.97 }}
          className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all"
          style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
          data-testid="button-next-language"
        >
          {t.continue_btn} →
        </motion.button>
      </div>
    </motion.div>
  );
}
