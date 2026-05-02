import { motion } from "framer-motion";
import { Camera, Palette, Sparkles, Shirt, Zap, Download, ArrowLeft, Check } from "lucide-react";
import { Link } from "wouter";

interface WelcomeStepProps {
  onNext: () => void;
}

const STEPS = [
  { num: "01", title: "Upload your photo", desc: "A clear selfie — that's all it takes" },
  { num: "02", title: "AI reads your skin",  desc: "Tone, undertone, face shape — detected instantly" },
  { num: "03", title: "Get your palette",    desc: "500+ colors ranked best-to-worst for you" },
  { num: "04", title: "Try it on live",      desc: "Clothing, hair, lip & beard color overlay" },
];

const FEATURES = [
  { icon: Camera,  label: "12-Season Analysis" },
  { icon: Palette, label: "500+ Color Palette" },
  { icon: Shirt,   label: "Live Try-On Studio" },
  { icon: Zap,     label: "Smart Outfit Pairs" },
  { icon: Download,label: "PDF / PNG / JPEG" },
  { icon: Sparkles,label: "130+ Languages" },
];

// Floating orbs for the galaxy background
const ORBS = [
  { hex: "#7C3AED", size: 400, x: 0,  y: 0,  dur: 14 },
  { hex: "#4F46E5", size: 300, x: 70, y: 10, dur: 11 },
  { hex: "#9333EA", size: 250, x: 85, y: 70, dur: 13 },
  { hex: "#06B6D4", size: 200, x: 20, y: 80, dur: 10 },
  { hex: "#EC4899", size: 180, x: 50, y: 50, dur: 15 },
];

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative w-full min-h-[calc(100vh-8rem)] flex flex-col overflow-hidden rounded-3xl"
      style={{ background: "linear-gradient(135deg,#0f0720 0%,#0d1340 40%,#0a0f2e 70%,#130824 100%)" }}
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
              background: `radial-gradient(circle, ${o.hex}50 0%, transparent 70%)`,
              filter: "blur(70px)",
            }}
            animate={{ x: [0, 30, -15, 0], y: [0, -20, 15, 0] }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
          />
        ))}
        {/* Stars */}
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={`s${i}`}
            className="absolute rounded-full bg-white"
            style={{ width: 1, height: 1, left: `${(i * 23 + 5) % 100}%`, top: `${(i * 17 + 3) % 100}%` }}
            animate={{ opacity: [0.05, 0.6, 0.05] }}
            transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.1 }}
          />
        ))}
      </div>

      {/* Back to Home */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="relative z-10 p-6 pb-0"
      >
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white/90 transition-colors">
          <ArrowLeft size={14} /> Back to Home
        </Link>
      </motion.div>

      {/* Main content — two column on large screens */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center gap-10 px-6 py-8 max-w-6xl mx-auto w-full">

        {/* ── LEFT: Hero text ── */}
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-[11px] font-semibold tracking-[0.2em] uppercase text-violet-300 mb-6"
          >
            <Sparkles size={10} /> Deep AI · Color Science
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif text-white leading-[1.05] mb-5"
          >
            Wear Colors That
            <br />
            <span
              style={{
                background: "linear-gradient(90deg,#a78bfa,#818cf8,#c084fc,#f472b6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Light You Up.
            </span>
          </motion.h1>

          {/* Caption */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="text-white/50 text-base md:text-lg leading-relaxed mb-8 max-w-lg"
          >
            Your skin holds a secret palette. One selfie — AI unlocks your color season, 
            perfect wardrobe colors &amp; live try-on studio in under 30 seconds.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-wrap gap-2 mb-8 justify-center lg:justify-start"
          >
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/70"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <Icon size={11} className="text-violet-400" />
                  {f.label}
                </div>
              );
            })}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
            className="flex flex-col items-center lg:items-start gap-2"
          >
            <motion.button
              onClick={onNext}
              whileHover={{ scale: 1.04, boxShadow: "0 0 40px rgba(139,92,246,0.5)" }}
              whileTap={{ scale: 0.97 }}
              className="px-10 py-4 rounded-full text-base font-semibold text-white relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5,#6366f1)" }}
              data-testid="button-next-welcome"
            >
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: "linear-gradient(135deg,#9333ea,#7c3aed)" }}
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
              <span className="relative z-10">✦ Start My Color Analysis</span>
            </motion.button>
            <p className="text-white/30 text-xs">Free · No account needed · 30 seconds</p>
          </motion.div>
        </div>

        {/* ── RIGHT: Step-by-step + feature list ── */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="flex-1 w-full max-w-sm"
        >
          {/* How it works */}
          <div
            className="rounded-2xl p-5 mb-4"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(16px)" }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40 mb-4">How It Works</p>
            <div className="space-y-4">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s.num}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 text-violet-300"
                    style={{ background: "rgba(124,58,237,0.2)", border: "1px solid rgba(124,58,237,0.4)" }}
                  >
                    {s.num}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/85">{s.title}</p>
                    <p className="text-[12px] text-white/40">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Trust bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            className="grid grid-cols-3 gap-2"
          >
            {[
              { val: "500+", sub: "Colors" },
              { val: "12",   sub: "Seasons" },
              { val: "130+", sub: "Languages" },
            ].map((s) => (
              <div
                key={s.sub}
                className="rounded-xl p-3 text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
              >
                <p className="text-xl font-bold text-white">{s.val}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">{s.sub}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
