import { motion } from "framer-motion";
import { Camera, Palette, Sparkles, Shirt, Zap, Download, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface WelcomeStepProps {
  onNext: () => void;
}

const STEPS = [
  { num: "01", emoji: "📸", title: "Upload your photo",  desc: "A clear selfie — that's all it takes" },
  { num: "02", emoji: "🔬", title: "AI reads your skin",  desc: "Tone, undertone & face shape in seconds" },
  { num: "03", emoji: "🎨", title: "Get your palette",   desc: "500+ colors ranked best-to-worst for you" },
  { num: "04", emoji: "👗", title: "Try it on live",     desc: "Clothing, hair, lip & beard overlay" },
];

const FEATURES = [
  { icon: Camera,   label: "12-Season Analysis" },
  { icon: Palette,  label: "500+ Color Palette" },
  { icon: Shirt,    label: "Live Try-On Studio" },
  { icon: Zap,      label: "Smart Outfit Pairs" },
  { icon: Download, label: "PDF / PNG / JPEG" },
  { icon: Sparkles, label: "130+ Languages" },
];

const ORBS = [
  { hex: "#7C3AED", size: 500, x: -5, y: -5, dur: 14 },
  { hex: "#4F46E5", size: 380, x: 65, y: 5,  dur: 11 },
  { hex: "#9333EA", size: 300, x: 80, y: 65, dur: 13 },
  { hex: "#06B6D4", size: 250, x: 15, y: 75, dur: 10 },
  { hex: "#EC4899", size: 200, x: 48, y: 45, dur: 15 },
  { hex: "#6366F1", size: 350, x: 30, y: 20, dur: 12 },
];

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative w-full min-h-[calc(100vh-7rem)] flex flex-col overflow-hidden rounded-3xl"
      style={{
        background: "linear-gradient(135deg,#0f0720 0%,#0d1340 40%,#0a0f2e 70%,#130824 100%)",
        boxShadow: "0 40px 120px rgba(124,58,237,0.25), 0 0 0 1px rgba(255,255,255,0.04)",
      }}
    >
      {/* ── Galaxy orbs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        {ORBS.map((o, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: o.size, height: o.size,
              left: `${o.x}%`, top: `${o.y}%`,
              background: `radial-gradient(circle, ${o.hex}55 0%, transparent 70%)`,
              filter: "blur(80px)",
            }}
            animate={{ x: [0, 35, -18, 0], y: [0, -25, 18, 0], scale: [1, 1.08, 0.96, 1] }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.9 }}
          />
        ))}
        {/* Stars */}
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div
            key={`s${i}`}
            className="absolute rounded-full bg-white"
            style={{
              width: i % 7 === 0 ? 2 : 1, height: i % 7 === 0 ? 2 : 1,
              left: `${(i * 23 + 5) % 100}%`, top: `${(i * 17 + 3) % 100}%`,
            }}
            animate={{ opacity: [0.05, 0.7, 0.05] }}
            transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.09 }}
          />
        ))}
        {/* Grid overlay for 3D depth */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            transform: "perspective(800px) rotateX(20deg)",
            transformOrigin: "center bottom",
          }}
        />
      </div>

      {/* ── Back to Home ── */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
        className="relative z-10 p-6 pb-0"
      >
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/45 hover:text-white/80 transition-colors">
          <ArrowLeft size={13} /> Back to Home
        </Link>
      </motion.div>

      {/* ── Main two-column layout ── */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center gap-10 px-6 lg:px-10 py-6 max-w-6xl mx-auto w-full">

        {/* ══ LEFT: Brand + Hero ══ */}
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">

          {/* ── Brand logo — prominent at top ── */}
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
            className="flex items-center gap-3 mb-7"
          >
            {/* Animated logo mark */}
            <motion.div
              animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.06, 0.97, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "linear-gradient(135deg,#7c3aed,#4f46e5,#06b6d4)",
                boxShadow: "0 0 24px rgba(124,58,237,0.5), 0 0 60px rgba(124,58,237,0.15)",
              }}
            >
              <Sparkles size={20} className="text-white" />
              {/* Glow pulse */}
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{ background: "linear-gradient(135deg,#9333ea,#7c3aed)" }}
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
            </motion.div>
            <div>
              <motion.p
                className="text-2xl font-serif font-bold text-white leading-none tracking-tight"
                animate={{ opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                Skin Sync
              </motion.p>
              <p className="text-[10px] text-white/35 uppercase tracking-[0.22em] mt-0.5">AI Color Intelligence</p>
            </div>
          </motion.div>

          {/* Eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-[11px] font-semibold tracking-[0.2em] uppercase text-violet-300 mb-5"
          >
            <Sparkles size={10} /> Deep AI · 12-Season Color Science
          </motion.div>

          {/* Precision headline */}
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg sm:text-xl font-semibold tracking-wide mb-3"
            style={{
              background: "linear-gradient(90deg,#c4b5fd,#a5b4fc,#f9a8d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Precision Colour Intelligence
          </motion.h2>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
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
            transition={{ delay: 0.48 }}
            className="text-white/50 text-base md:text-lg leading-relaxed mb-7 max-w-lg"
          >
            Discover the colors that elevate your natural presence — powered by precision skin analysis.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.52 }}
            className="flex flex-wrap gap-2 mb-8 justify-center lg:justify-start"
          >
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/70"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}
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
            transition={{ delay: 0.68, type: "spring", stiffness: 200 }}
            className="flex flex-col items-center lg:items-start gap-2"
          >
            <motion.button
              onClick={onNext}
              whileHover={{ scale: 1.04, boxShadow: "0 0 50px rgba(139,92,246,0.55)" }}
              whileTap={{ scale: 0.97 }}
              className="px-10 py-4 rounded-full text-base font-semibold text-white relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5,#6366f1)" }}
              data-testid="button-next-welcome"
            >
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: "linear-gradient(135deg,#9333ea,#7c3aed)" }}
                animate={{ opacity: [0, 0.55, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
              <span className="relative z-10">✦ Start My Color Analysis</span>
            </motion.button>
            <p className="text-white/30 text-xs">Free · No account · 30 seconds</p>
          </motion.div>
        </div>

        {/* ══ RIGHT: 3D-depth How It Works card ══ */}
        <motion.div
          initial={{ opacity: 0, x: 24, rotateY: -8 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ delay: 0.45, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 w-full max-w-sm"
          style={{ perspective: "1000px" }}
        >
          {/* How it works — glass card with 3D tilt */}
          <motion.div
            whileHover={{ rotateY: 3, rotateX: -2, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="rounded-2xl p-5 mb-4"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.09)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04) inset",
              transformStyle: "preserve-3d",
            }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40 mb-4 flex items-center gap-2">
              <Sparkles size={10} className="text-violet-400" /> How It Works
            </p>
            <div className="space-y-4">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s.num}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 3, delay: i * 0.7, repeat: Infinity }}
                    className="w-10 h-10 rounded-xl flex flex-col items-center justify-center flex-shrink-0 relative"
                    style={{
                      background: "rgba(124,58,237,0.15)",
                      border: "1px solid rgba(124,58,237,0.35)",
                      boxShadow: "0 4px 16px rgba(124,58,237,0.2)",
                    }}
                  >
                    <span className="text-base leading-none">{s.emoji}</span>
                  </motion.div>
                  <div>
                    <p className="text-sm font-semibold text-white/85 leading-tight">{s.title}</p>
                    <p className="text-[11px] text-white/40 mt-0.5">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Stats row — 3D floating cards */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95 }}
            className="grid grid-cols-3 gap-2"
          >
            {[
              { val: "500+", sub: "Colors",    glow: "rgba(124,58,237,0.25)" },
              { val: "12",   sub: "Seasons",   glow: "rgba(99,102,241,0.25)" },
              { val: "130+", sub: "Languages", glow: "rgba(6,182,212,0.25)" },
            ].map((s) => (
              <motion.div
                key={s.sub}
                whileHover={{ y: -4, boxShadow: `0 16px 40px ${s.glow}` }}
                className="rounded-xl p-3 text-center cursor-default"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: `0 8px 24px ${s.glow}`,
                }}
              >
                <p className="text-xl font-bold text-white">{s.val}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">{s.sub}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
