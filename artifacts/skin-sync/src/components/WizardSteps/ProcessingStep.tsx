import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Sparkles } from "lucide-react";

const SCAN_MESSAGES = [
  "Detecting skin tone & undertone…",
  "Reading face shape & features…",
  "Mapping your 12-season type…",
  "Calculating best & worst colors…",
  "Building your personal palette…",
  "Curating style recommendations…",
];

const SHIMMER_COLORS = [
  "#7C3AED","#4F46E5","#06B6D4","#EC4899","#F59E0B","#10B981",
  "#8B5CF6","#3B82F6","#EF4444","#14B8A6","#F97316","#6366F1",
];

function ShimmerBlock({ w = "100%", h = 14, rounded = 8, delay = 0 }: { w?: string | number; h?: number; rounded?: number; delay?: number }) {
  return (
    <motion.div
      className="relative overflow-hidden flex-shrink-0"
      style={{ width: w, height: h, borderRadius: rounded, background: "rgba(255,255,255,0.06)" }}
      animate={{}}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)" }}
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear", delay }}
      />
    </motion.div>
  );
}

function SkeletonColorCard({ delay }: { delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="rounded-xl overflow-hidden"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <ShimmerBlock h={60} rounded={0} delay={delay} />
      <div className="p-2.5 space-y-2">
        <ShimmerBlock w="70%" h={10} delay={delay + 0.1} />
        <ShimmerBlock w="45%" h={8} delay={delay + 0.2} />
        <ShimmerBlock w="100%" h={3} rounded={4} delay={delay + 0.3} />
      </div>
    </motion.div>
  );
}

function SkeletonSeasonCard({ delay }: { delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="rounded-2xl p-4"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="flex items-center gap-3 mb-3">
        <ShimmerBlock w={40} h={40} rounded={20} delay={delay} />
        <div className="flex-1 space-y-2">
          <ShimmerBlock w="60%" h={12} delay={delay + 0.1} />
          <ShimmerBlock w="40%" h={9} delay={delay + 0.2} />
        </div>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {SHIMMER_COLORS.map((hex, i) => (
          <motion.div
            key={hex}
            className="w-7 h-7 rounded-md"
            style={{ backgroundColor: hex, opacity: 0.25 + (i % 3) * 0.15 }}
            animate={{ opacity: [0.2, 0.55, 0.2] }}
            transition={{ duration: 2, repeat: Infinity, delay: delay + i * 0.07 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export function ProcessingStep() {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-4xl mx-auto flex flex-col items-center py-8"
    >
      {/* ── AI scanner header ── */}
      <div className="flex flex-col items-center text-center mb-10">
        {/* Orbital scanner */}
        <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
          {/* Pulsing rings */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{ inset: 0, border: `${1.5 - i * 0.4}px solid rgba(124,58,237,${0.55 - i * 0.15})` }}
              animate={{ scale: [1, 1.5 + i * 0.25, 2.2 + i * 0.2], opacity: [0.9, 0.3, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.55, ease: "easeOut" }}
            />
          ))}
          {/* Orbiting color dots */}
          {SHIMMER_COLORS.slice(0, 6).map((hex, i) => {
            const angle = (i / 6) * Math.PI * 2;
            const radius = 46;
            return (
              <motion.div
                key={hex}
                className="absolute w-4 h-4 rounded-full shadow-lg"
                style={{
                  backgroundColor: hex,
                  left: `calc(50% + ${Math.cos(angle) * radius}px - 8px)`,
                  top: `calc(50% + ${Math.sin(angle) * radius}px - 8px)`,
                  boxShadow: `0 0 8px ${hex}80`,
                }}
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 5 + i * 0.4, repeat: Infinity, ease: "linear" }}
              />
            );
          })}
          {/* Core */}
          <motion.div
            className="relative w-16 h-16 rounded-full z-10 flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5,#06b6d4)", boxShadow: "0 0 32px rgba(124,58,237,0.5)" }}
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute left-0 right-0 h-0.5 rounded-full mx-2"
              style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.9),transparent)" }}
              animate={{ top: ["15%", "85%", "15%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <Sparkles size={18} className="text-white relative z-10" />
          </motion.div>
        </div>

        {/* Title */}
        <motion.h2
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="text-2xl md:text-3xl font-serif text-white mb-3"
        >
          {t.step_processing}
        </motion.h2>

        {/* Rotating messages */}
        <div className="h-6 overflow-hidden mb-5">
          {SCAN_MESSAGES.map((msg, i) => (
            <motion.p
              key={msg}
              className="text-sm text-white/50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
              transition={{
                duration: 2.5, delay: i * 2.5,
                repeat: Infinity, repeatDelay: SCAN_MESSAGES.length * 2.5 - 2.5,
              }}
            >
              {msg}
            </motion.p>
          ))}
        </div>

        {/* Progress bar */}
        <div className="w-72 h-1 rounded-full overflow-hidden mb-1" style={{ background: "rgba(255,255,255,0.08)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg,#7c3aed,#4f46e5,#06b6d4)" }}
            animate={{ width: ["0%", "92%"] }}
            transition={{ duration: SCAN_MESSAGES.length * 2.5, ease: "easeInOut" }}
          />
        </div>
        <p className="text-xs text-white/30">{t.analyzing_text}</p>
      </div>

      {/* ── Shimmer skeleton preview ── */}
      <div className="w-full space-y-5">
        {/* Season palette card skeleton */}
        <SkeletonSeasonCard delay={0.3} />

        {/* Color grid label */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center gap-2"
        >
          <div className="w-2 h-2 rounded-full bg-green-500/40" />
          <ShimmerBlock w={120} h={10} delay={0.5} />
        </motion.div>

        {/* Best-color card skeletons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonColorCard key={i} delay={0.55 + i * 0.07} />
          ))}
        </div>

        {/* Avoid colors label + swatches */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex items-center gap-2 mt-2"
        >
          <div className="w-2 h-2 rounded-full bg-red-500/40" />
          <ShimmerBlock w={100} h={10} delay={0.9} />
        </motion.div>
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.95 + i * 0.06 }}
              className="rounded-xl overflow-hidden opacity-60"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <ShimmerBlock h={44} rounded={0} delay={0.95 + i * 0.06} />
              <div className="p-2 space-y-1.5">
                <ShimmerBlock w="75%" h={8} delay={1 + i * 0.06} />
                <ShimmerBlock w="55%" h={7} delay={1.05 + i * 0.06} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Style recs skeleton */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
          className="rounded-2xl p-4 space-y-3"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <ShimmerBlock w={160} h={11} delay={1.1} />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3 items-start">
              <ShimmerBlock w={44} h={44} rounded={10} delay={1.15 + i * 0.08} />
              <div className="flex-1 space-y-2 pt-1">
                <ShimmerBlock w="60%" h={10} delay={1.2 + i * 0.08} />
                <ShimmerBlock w="85%" h={8} delay={1.25 + i * 0.08} />
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
