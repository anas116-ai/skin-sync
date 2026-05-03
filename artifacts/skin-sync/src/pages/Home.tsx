import { Link } from "wouter";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";

// Gradient Galaxy theme — deep indigo/purple to midnight blue
const ORBS = [
  { hex: "#7C3AED", size: 500, x: 10, y: 5,  dur: 12 },
  { hex: "#4F46E5", size: 400, x: 60, y: 20, dur: 15 },
  { hex: "#9333EA", size: 350, x: 80, y: 60, dur: 10 },
  { hex: "#06B6D4", size: 300, x: 30, y: 70, dur: 14 },
  { hex: "#EC4899", size: 250, x: 50, y: 40, dur: 11 },
  { hex: "#6366F1", size: 450, x: 5,  y: 50, dur: 16 },
  { hex: "#8B5CF6", size: 200, x: 90, y: 10, dur: 9  },
];

const PALETTE_COLORS = [
  "#FF8200","#DA291C","#FCE300","#009F4D","#00A3E1",
  "#963CBD","#F395C7","#6DCDB8","#FDAA63","#A77BCA","#D0DF00","#FF6B6B",
];

function AnimatedNumber({ to }: { to: number }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.floor(v));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(count, to, { duration: 2, ease: "easeOut" });
    const unsubscribe = rounded.on("change", (v) => {
      if (ref.current) ref.current.textContent = String(v);
    });
    return () => { controls.stop(); unsubscribe(); };
  }, [to, count, rounded]);

  return <span ref={ref}>0</span>;
}

export default function Home() {
  return (
    <div
      className="flex-1 relative flex flex-col overflow-hidden min-h-[calc(100vh-4rem)]"
      style={{ background: "linear-gradient(135deg,#0f0720 0%,#0d1340 35%,#0a0f2e 60%,#130824 100%)" }}
    >
      {/* ── Floating galaxy orbs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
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
            animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.1, 0.95, 1] }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.7 }}
          />
        ))}
        {/* Star field */}
        {Array.from({ length: 60 }).map((_, i) => (
          <motion.div
            key={`star-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              width: i % 5 === 0 ? 2 : 1,
              height: i % 5 === 0 ? 2 : 1,
              left: `${(i * 17 + 3) % 100}%`,
              top: `${(i * 13 + 7) % 100}%`,
            }}
            animate={{ opacity: [0.1, 0.8, 0.1] }}
            transition={{ duration: 2 + (i % 4), repeat: Infinity, delay: i * 0.12 }}
          />
        ))}
      </div>

      {/* ── Spinning colour ring ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
        <motion.div
          className="w-[700px] h-[700px] rounded-full"
          style={{
            background: `conic-gradient(${PALETTE_COLORS.join(",")})`,
            filter: "blur(2px)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* ── Hero content ── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 py-20">

        {/* Eyebrow badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs font-semibold tracking-[0.25em] uppercase text-white/70 mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          AI · 12-Season Color Science · 500+ Palettes
        </motion.div>

        {/* Precision sub-headline */}
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="text-xl sm:text-2xl font-semibold tracking-wide mb-3"
          style={{
            background: "linear-gradient(90deg,#c4b5fd,#a5b4fc,#f9a8d4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Precision Colour Intelligence
        </motion.h2>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl sm:text-7xl md:text-8xl font-serif text-white leading-[0.95] mb-6 max-w-5xl"
        >
          Wear Colors That
          <br />
          <span
            className="inline-block"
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
          transition={{ delay: 0.52 }}
          className="text-white/55 text-lg md:text-xl max-w-xl mx-auto leading-relaxed mb-4"
        >
          Discover the colors that elevate your natural presence — powered by precision skin analysis.
        </motion.p>

        {/* Season chips */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          {[
            { label: "🌸 Spring", bg: "rgba(251,191,36,0.15)", border: "rgba(251,191,36,0.3)" },
            { label: "☁️ Summer", bg: "rgba(96,165,250,0.15)", border: "rgba(96,165,250,0.3)" },
            { label: "🍂 Autumn", bg: "rgba(251,146,60,0.15)", border: "rgba(251,146,60,0.3)" },
            { label: "❄️ Winter", bg: "rgba(167,139,250,0.15)", border: "rgba(167,139,250,0.3)" },
          ].map((s) => (
            <span
              key={s.label}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-white/80"
              style={{ background: s.bg, border: `1px solid ${s.border}` }}
            >
              {s.label}
            </span>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.85, type: "spring", stiffness: 180 }}
          className="flex flex-col items-center gap-3"
        >
          <Link href="/analyze">
            <motion.div whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(139,92,246,0.5)" }} whileTap={{ scale: 0.97 }}>
              <motion.button
                className="px-10 py-4 rounded-full text-lg font-semibold text-white relative overflow-hidden"
                style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5,#6366f1)" }}
                data-testid="button-get-started"
              >
                <motion.span
                  className="absolute inset-0 rounded-full"
                  style={{ background: "linear-gradient(135deg,#9333ea,#7c3aed)" }}
                  animate={{ opacity: [0, 0.6, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                />
                <span className="relative z-10">✦ Discover My Colors — Free</span>
              </motion.button>
            </motion.div>
          </Link>
          <p className="text-white/35 text-xs">No signup required · Results in 30 seconds</p>
        </motion.div>

        {/* ── Stats row ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05 }}
          className="flex gap-10 mt-14 mb-4"
        >
          {[
            { num: 500, suffix: "+", label: "Curated Colors" },
            { num: 12, suffix: "", label: "Color Seasons" },
            { num: 130, suffix: "+", label: "Languages" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-white">
                <AnimatedNumber to={s.num} />{s.suffix}
              </p>
              <p className="text-[11px] text-white/40 mt-0.5 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Feature strip ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl w-full"
        >
          {[
            { emoji: "🎨", label: "500+ Curated Colors", sub: "Authentic seasonal palettes" },
            { emoji: "🔬", label: "Deep AI Analysis",   sub: "Skin tone · undertone · face shape" },
            { emoji: "👗", label: "Live Try-On Studio", sub: "Clothing · hair · lip · beard" },
            { emoji: "📄", label: "Report Export",      sub: "PDF · PNG · JPEG" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl p-4 text-center border"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)", backdropFilter: "blur(12px)" }}
            >
              <span className="text-2xl block mb-1">{item.emoji}</span>
              <p className="font-semibold text-sm text-white/80">{item.label}</p>
              <p className="text-[11px] text-white/40 mt-0.5">{item.sub}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Colour palette strip at bottom */}
      <div className="relative z-10 flex h-1.5 w-full flex-shrink-0">
        {PALETTE_COLORS.map((hex) => (
          <div key={hex} className="flex-1" style={{ backgroundColor: hex }} />
        ))}
      </div>
    </div>
  );
}
