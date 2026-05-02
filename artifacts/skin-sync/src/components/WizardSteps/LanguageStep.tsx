import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageCode } from "@/lib/translations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface LanguageStepProps {
  onNext: () => void;
}

const LANGUAGES: { code: LanguageCode; name: string; nativeName: string }[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "ur", name: "Urdu", nativeName: "اردو" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
];

export function LanguageStep({ onNext }: LanguageStepProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto w-full"
    >
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">{t.step_language}</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {LANGUAGES.map((lang) => (
          <Card
            key={lang.code}
            className={`p-6 cursor-pointer transition-all border-2 flex flex-col items-center justify-center gap-2 hover:shadow-md ${
              language === lang.code
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-transparent bg-card hover:border-primary/30"
            }`}
            onClick={() => setLanguage(lang.code)}
            data-testid={`lang-select-${lang.code}`}
          >
            <span className="text-2xl font-serif text-foreground">{lang.nativeName}</span>
            <span className="text-sm text-muted-foreground">{lang.name}</span>
          </Card>
        ))}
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
