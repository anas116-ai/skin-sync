import { Link } from "wouter";
import { motion } from "framer-motion";

const FLOATING_COLORS = [
  "#FF8200", "#DA291C", "#FCE300", "#009F4D", "#00A3E1", "#963CBD",
  "#F395C7", "#6DCDB8", "#FDAA63", "#A77BCA", "#D0DF00", "#0057B8",
];

export default function Home() {
  return (
    <div className="flex-1 relative flex items-center justify-center overflow-hidden min-h-[calc(100vh-4rem)]">

      {/* ── Hero background image ── */}
      <div className="absolute inset-0 z-0">
        <img
          src="/hero-bg.png"
          alt="Color analysis background"
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/55 to-background" />
        {/* Color season gradient band */}
        <div
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{ background: "linear-gradient(90deg,#FF8200,#FCE300,#009F4D,#00A3E1,#963CBD,#DA291C)" }}
        />
      </div>

      {/* ── Floating colour orbs ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {FLOATING_COLORS.map((hex, i) => (
          <motion.div
            key={hex}
            className="absolute rounded-full opacity-[0.07] blur-3xl"
            style={{
              backgroundColor: hex,
              width: `${140 + (i % 4) * 40}px`,
              height: `${140 + (i % 4) * 40}px`,
              left: `${(i * 17 + 5) % 90}%`,
              top: `${(i * 13 + 10) % 80}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, i % 2 === 0 ? 20 : -20, 0],
            }}
            transition={{
              duration: 7 + i * 0.8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.4,
            }}
          />
        ))}
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 container mx-auto px-4 py-24 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="max-w-3xl"
        >
          {/* Eyebrow */}
          <motion.span
            initial={{ opacity: 0, letterSpacing: "0.1em" }}
            animate={{ opacity: 1, letterSpacing: "0.35em" }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-xs font-bold tracking-[0.35em] uppercase text-primary mb-6 block"
          >
            AI · 12-Season Color Science · 500+ Palettes
          </motion.span>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-5xl md:text-7xl font-serif text-foreground mb-6 leading-tight"
          >
            Discover the Colors<br />
            <span className="text-primary italic">That Were Made for You.</span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.7 }}
            className="text-lg md:text-xl text-muted-foreground mb-4 max-w-2xl mx-auto leading-relaxed"
          >
            Upload one photo. Instantly receive your full personal color palette, seasonal type, live try-on studio, and smart outfit pairing — all powered by deep AI.
          </motion.p>

          {/* Season preview chips */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="flex flex-wrap justify-center gap-2 mb-10"
          >
            {["🌸 Spring", "☁️ Summer", "🍂 Autumn", "❄️ Winter"].map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-card border border-border/60 text-xs font-medium text-muted-foreground shadow-sm">
                {s}
              </span>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9, type: "spring", stiffness: 200 }}
          >
            <Link href="/analyze">
              <motion.button
                whileHover={{ scale: 1.06, boxShadow: "0 20px 40px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.97 }}
                className="px-10 py-4 bg-primary text-primary-foreground rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-shadow"
                data-testid="button-get-started"
              >
                Discover My Colors — Free
              </motion.button>
            </Link>
            <p className="mt-3 text-xs text-muted-foreground">No signup required · Results in 30 seconds</p>
          </motion.div>
        </motion.div>

        {/* ── Feature strip ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl w-full"
        >
          {[
            { emoji: "🎨", label: "500+ Curated Colors", sub: "Authentic seasonal palettes" },
            { emoji: "🔬", label: "Deep AI Analysis", sub: "Skin tone · undertone · face shape" },
            { emoji: "👗", label: "Live Try-On Studio", sub: "Clothing · hair · lip · beard" },
            { emoji: "📄", label: "Full Report Export", sub: "PDF · PNG · JPEG download" },
          ].map((item) => (
            <div key={item.label} className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-4 text-center shadow-sm">
              <span className="text-2xl block mb-1">{item.emoji}</span>
              <p className="font-semibold text-sm text-foreground">{item.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{item.sub}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
