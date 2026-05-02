import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { motion } from "framer-motion";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col pt-16">
        {children}
      </main>

      {/* ── Anas Designs watermark ── */}
      <footer className="relative py-4 overflow-hidden select-none pointer-events-none">
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden -z-10">
          {["A", "N", "A", "S", " ", "D", "E", "S", "I", "G", "N", "S"].map((ch, i) => (
            <motion.span
              key={i}
              className="text-[clamp(3rem,8vw,7rem)] font-black text-muted-foreground/[0.04] tracking-widest"
              animate={{ opacity: [0.03, 0.07, 0.03] }}
              transition={{ duration: 4, delay: i * 0.25, repeat: Infinity, ease: "easeInOut" }}
            >
              {ch}
            </motion.span>
          ))}
        </div>
        <p className="text-center text-[10px] tracking-[0.35em] uppercase text-muted-foreground/30 font-light">
          Crafted by&nbsp;
          <span className="font-semibold tracking-[0.5em] text-muted-foreground/50">Anas Designs</span>
        </p>
      </footer>
    </div>
  );
}
