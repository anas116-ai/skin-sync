import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { AnalyzeSkinToneBodyGender } from "@workspace/api-client-react";

interface GenderStepProps {
  gender: AnalyzeSkinToneBodyGender | undefined;
  setGender: (g: AnalyzeSkinToneBodyGender) => void;
  onNext: () => void;
  onBack: () => void;
}

const GENDER_OPTIONS: {
  value: AnalyzeSkinToneBodyGender;
  label: string;
  emoji: string;
  desc: string;
  gradient: string;
  border: string;
}[] = [
  {
    value: "female",
    label: "Female",
    emoji: "👩",
    desc: "Makeup, hairstyle & fashion tips for women",
    gradient: "linear-gradient(135deg,rgba(236,72,153,0.08),rgba(244,114,182,0.04))",
    border: "rgba(236,72,153,0.25)",
  },
  {
    value: "male",
    label: "Male",
    emoji: "👨",
    desc: "Beard, hairstyle & outfit tips for men",
    gradient: "linear-gradient(135deg,rgba(99,102,241,0.08),rgba(79,70,229,0.04))",
    border: "rgba(99,102,241,0.25)",
  },
  {
    value: "other",
    label: "Non-binary",
    emoji: "🧑",
    desc: "Inclusive colour & style guidance for everyone",
    gradient: "linear-gradient(135deg,rgba(124,58,237,0.08),rgba(6,182,212,0.04))",
    border: "rgba(124,58,237,0.25)",
  },
];

export function GenderStep({ gender, setGender, onNext, onBack }: GenderStepProps) {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto w-full"
    >
      {/* Back */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
      >
        <ArrowLeft size={14} /> Back
      </motion.button>

      <div className="text-center mb-10">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-5xl mb-4 block"
        >
          🪞
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-2">{t.step_gender}</h2>
        <p className="text-muted-foreground text-sm">We tailor your style tips to your identity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {GENDER_OPTIONS.map((opt, i) => {
          const isSelected = gender === opt.value;
          return (
            <motion.div
              key={opt.value}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              onClick={() => setGender(opt.value)}
              data-testid={`gender-select-${opt.value}`}
              className="cursor-pointer rounded-2xl p-7 flex flex-col items-center justify-center gap-4 transition-all duration-300 relative overflow-hidden"
              style={{
                background: isSelected ? opt.gradient : "rgba(0,0,0,0.02)",
                border: `2px solid ${isSelected ? opt.border : "rgba(0,0,0,0.08)"}`,
                boxShadow: isSelected ? `0 8px 32px ${opt.border}` : "none",
              }}
            >
              {isSelected && (
                <motion.div
                  layoutId="selected-gender"
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: opt.gradient }}
                />
              )}
              <span className="text-5xl relative z-10">{opt.emoji}</span>
              <div className="relative z-10 text-center">
                <p className="text-lg font-semibold text-foreground mb-1">{opt.label}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{opt.desc}</p>
              </div>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center z-10"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" size="lg" onClick={onBack} data-testid="button-back-gender">
          {t.back_btn}
        </Button>
        <Button
          size="lg"
          onClick={onNext}
          disabled={!gender}
          className="px-8 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          data-testid="button-next-gender"
        >
          {t.continue_btn}
        </Button>
      </div>
    </motion.div>
  );
}
