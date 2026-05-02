import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg,#0f0720 0%,#0d1340 40%,#0a0f2e 70%,#130824 100%)" }}
    >
      {/* Galaxy orbs */}
      {[
        { hex: "#7C3AED", size: 400, x: 5,  y: 5  },
        { hex: "#4F46E5", size: 300, x: 70, y: 60 },
        { hex: "#EC4899", size: 200, x: 40, y: 80 },
      ].map((o, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: o.size, height: o.size,
            left: `${o.x}%`, top: `${o.y}%`,
            background: `radial-gradient(circle, ${o.hex}40 0%, transparent 70%)`,
            filter: "blur(80px)",
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 text-center px-6"
      >
        <motion.p
          className="text-[120px] sm:text-[180px] font-black leading-none select-none"
          style={{
            background: "linear-gradient(135deg,rgba(124,58,237,0.3),rgba(99,102,241,0.2))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          404
        </motion.p>

        <div className="flex items-center justify-center gap-3 mb-4 -mt-6">
          <Search size={24} className="text-violet-400" />
          <h1 className="text-2xl font-serif text-white">Page not found</h1>
        </div>
        <p className="text-white/40 mb-8 max-w-sm mx-auto text-sm leading-relaxed">
          This page doesn't exist — but your perfect color palette does. Let's find it.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
        >
          <ArrowLeft size={15} /> Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
