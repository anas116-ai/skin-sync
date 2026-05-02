import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { motion } from "framer-motion";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans relative">
      <Navbar />
      <main className="flex-1 flex flex-col pt-16 relative">
        {children}
      </main>

      {/* ── Anas Designs animated watermark footer ── */}
      <footer className="relative py-5 overflow-hidden select-none pointer-events-none">
        {/* Giant watermark text behind */}
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden -z-10">
          {"ANAS DESIGNS".split("").map((ch, i) => (
            <motion.span
              key={i}
              className="text-[clamp(2.5rem,7vw,6rem)] font-black text-muted-foreground tracking-widest"
              style={{ opacity: 0.03 }}
              animate={{ opacity: [0.02, 0.06, 0.02] }}
              transition={{ duration: 5, delay: i * 0.3, repeat: Infinity, ease: "easeInOut" }}
            >
              {ch}
            </motion.span>
          ))}
        </div>

        {/* Subtle gradient bar at very top of footer */}
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(124,58,237,0.2),transparent)" }} />

        {/* Footer text */}
        <p className="text-center text-[10px] tracking-[0.4em] uppercase text-muted-foreground/25 font-light">
          Crafted by&nbsp;
          <motion.span
            className="font-bold tracking-[0.5em] text-muted-foreground/40"
            animate={{ opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            Anas Designs
          </motion.span>
        </p>
      </footer>
    </div>
  );
}
