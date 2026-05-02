import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";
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
  subtitle: string;
  emojis: string[];
  desc: string;
  accent: string;
  glow: string;
  gradient: string;
  border: string;
}[] = [
  {
    value: "female",
    label: "Female",
    subtitle: "She / Her",
    emojis: ["👩", "💄", "👠", "💅"],
    desc: "Makeup · Hairstyle · Women's fashion tips",
    accent: "#EC4899",
    glow: "rgba(236,72,153,0.35)",
    gradient: "linear-gradient(135deg,rgba(236,72,153,0.14),rgba(244,114,182,0.06),rgba(167,139,250,0.08))",
    border: "rgba(236,72,153,0.4)",
  },
  {
    value: "male",
    label: "Male",
    subtitle: "He / Him",
    emojis: ["👨", "🧔", "👔", "⌚"],
    desc: "Beard · Hairstyle · Men's outfit tips",
    accent: "#6366F1",
    glow: "rgba(99,102,241,0.35)",
    gradient: "linear-gradient(135deg,rgba(99,102,241,0.14),rgba(79,70,229,0.06),rgba(6,182,212,0.08))",
    border: "rgba(99,102,241,0.4)",
  },
  {
    value: "other",
    label: "Non-binary",
    subtitle: "They / Them",
    emojis: ["🧑", "🌈", "✨", "💫"],
    desc: "Inclusive colour & style for everyone",
    accent: "#8B5CF6",
    glow: "rgba(139,92,246,0.35)",
    gradient: "linear-gradient(135deg,rgba(139,92,246,0.14),rgba(6,182,212,0.06),rgba(236,72,153,0.08))",
    border: "rgba(139,92,246,0.4)",
  },
];

const ORBS = [
  { hex: "#EC4899", size: 350, x: 5,  y: 5,  dur: 14 },
  { hex: "#6366F1", size: 280, x: 75, y: 15, dur: 11 },
  { hex: "#8B5CF6", size: 300, x: 85, y: 72, dur: 13 },
  { hex: "#06B6D4", size: 200, x: 20, y: 80, dur: 10 },
  { hex: "#7C3AED", size: 250, x: 50, y: 45, dur: 15 },
];

export function GenderStep({ gender, setGender, onNext, onBack }: GenderStepProps) {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative w-full min-h-[calc(100vh-9rem)] flex flex-col overflow-hidden rounded-3xl"
      style={{
        background: "linear-gradient(145deg,#120524 0%,#0e0e30 40%,#160a28 70%,#0d1020 100%)",
        boxShadow: "0 40px 120px rgba(139,92,246,0.2), 0 0 0 1px rgba(255,255,255,0.04)",
      }}
    >
      {/* Galaxy orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        {ORBS.map((o, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: o.size, height: o.size,
              left: `${o.x}%`, top: `${o.y}%`,
              background: `radial-gradient(circle, ${o.hex}45 0%, transparent 70%)`,
              filter: "blur(70px)",
            }}
            animate={{ x: [0, 30, -15, 0], y: [0, -22, 14, 0] }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
          />
        ))}
        {/* Stars */}
        {Array.from({ length: 45 }).map((_, i) => (
          <motion.div
            key={`s${i}`}
            className="absolute rounded-full bg-white"
            style={{ width: 1, height: 1, left: `${(i * 21 + 7) % 100}%`, top: `${(i * 19 + 4) % 100}%` }}
            animate={{ opacity: [0.04, 0.55, 0.04] }}
            transition={{ duration: 2.5 + (i % 3), repeat: Infinity, delay: i * 0.12 }}
          />
        ))}
        {/* Perspective grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            transform: "perspective(600px) rotateX(25deg)",
            transformOrigin: "center bottom",
          }}
        />
      </div>

      {/* Back */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="relative z-10 p-6 pb-0"
      >
        <motion.button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-white/45 hover:text-white/80 transition-colors"
        >
          <ArrowLeft size={13} /> Back
        </motion.button>
      </motion.div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center px-5 py-6 max-w-4xl mx-auto w-full">

        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 220 }}
            className="flex items-center justify-center gap-2 mb-5"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg,#7c3aed,#ec4899,#06b6d4,#7c3aed)",
                backgroundSize: "300% 300%",
                boxShadow: "0 0 30px rgba(124,58,237,0.5)",
              }}
            >
              <Sparkles size={20} className="text-white" />
            </motion.div>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="text-3xl md:text-4xl font-serif text-white mb-2"
          >
            {t.step_gender}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="text-white/40 text-sm"
          >
            We tailor your style tips, makeup & outfit recommendations to your identity
          </motion.p>
        </div>

        {/* 3D Gender Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10 w-full" style={{ perspective: "1200px" }}>
          {GENDER_OPTIONS.map((opt, i) => {
            const isSelected = gender === opt.value;
            return (
              <motion.div
                key={opt.value}
                initial={{ opacity: 0, y: 30, rotateX: -15 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{
                  y: -8,
                  rotateY: isSelected ? 0 : 4,
                  rotateX: isSelected ? 0 : -3,
                  boxShadow: `0 32px 80px ${opt.glow}, 0 0 0 1px ${opt.border}`,
                  scale: 1.02,
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setGender(opt.value)}
                data-testid={`gender-select-${opt.value}`}
                className="cursor-pointer rounded-2xl p-6 flex flex-col items-center gap-4 relative overflow-hidden"
                style={{
                  background: isSelected ? opt.gradient : "rgba(255,255,255,0.03)",
                  border: `2px solid ${isSelected ? opt.border : "rgba(255,255,255,0.07)"}`,
                  boxShadow: isSelected
                    ? `0 20px 60px ${opt.glow}, 0 0 0 1px ${opt.border} inset`
                    : "0 8px 32px rgba(0,0,0,0.3)",
                  transformStyle: "preserve-3d",
                  transition: "border-color 0.3s, box-shadow 0.3s, background 0.3s",
                }}
              >
                {/* Selected ring glow */}
                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, ${opt.accent}18 0%, transparent 70%)`,
                    }}
                  />
                )}

                {/* Floating emoji cluster */}
                <div className="relative h-20 w-full flex items-center justify-center">
                  {/* Central big emoji */}
                  <motion.span
                    className="text-5xl relative z-10"
                    animate={isSelected ? { scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] } : { scale: 1 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    {opt.emojis[0]}
                  </motion.span>

                  {/* Orbiting tiny emojis */}
                  {opt.emojis.slice(1).map((emoji, j) => (
                    <motion.span
                      key={j}
                      className="absolute text-xl"
                      style={{
                        left: `${28 + j * 20}%`,
                        top: `${10 + (j % 2) * 55}%`,
                      }}
                      animate={{
                        y: [0, -8, 0, 8, 0],
                        rotate: [0, 10, -10, 0],
                        opacity: isSelected ? [0.6, 1, 0.6] : [0.25, 0.45, 0.25],
                      }}
                      transition={{ duration: 3 + j * 0.5, repeat: Infinity, delay: j * 0.4 }}
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </div>

                {/* Label */}
                <div className="text-center relative z-10">
                  <p className="text-xl font-bold text-white mb-0.5">{opt.label}</p>
                  <p className="text-[11px] font-medium mb-2" style={{ color: opt.accent }}>{opt.subtitle}</p>
                  <p className="text-[11px] text-white/45 leading-relaxed">{opt.desc}</p>
                </div>

                {/* Selected checkmark */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center z-20"
                    style={{ background: opt.accent, boxShadow: `0 4px 16px ${opt.glow}` }}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </motion.div>
                )}

                {/* Bottom colour bar */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl opacity-60"
                  style={{ background: isSelected ? opt.accent : "transparent", transition: "background 0.3s" }}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Nav buttons */}
        <div className="flex justify-between w-full max-w-md">
          <motion.button
            onClick={onBack}
            data-testid="button-back-gender"
            className="px-6 py-2.5 rounded-full text-sm font-medium text-white/60 hover:text-white/90 border border-white/15 hover:border-white/30 transition-all"
          >
            ← {t.back_btn}
          </motion.button>
          <motion.button
            onClick={onNext}
            disabled={!gender}
            data-testid="button-next-gender"
            whileHover={gender ? { scale: 1.04, boxShadow: "0 0 40px rgba(124,58,237,0.5)" } : {}}
            whileTap={gender ? { scale: 0.97 } : {}}
            className="px-8 py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-35 disabled:cursor-not-allowed transition-all"
            style={{
              background: gender ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.1)",
            }}
          >
            {t.continue_btn} →
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
