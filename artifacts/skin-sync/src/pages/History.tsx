import { Shell } from "@/components/layout/Shell";
import { useLanguage } from "@/contexts/LanguageContext";
import { useListSkinSessions } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { Loader2, ArrowLeft, History as HistoryIcon, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

const ORBS = [
  { hex: "#7C3AED", size: 420, x: 5, y: 5, dur: 14 },
  { hex: "#4F46E5", size: 320, x: 70, y: 15, dur: 12 },
  { hex: "#EC4899", size: 240, x: 40, y: 78, dur: 15 },
  { hex: "#06B6D4", size: 260, x: 88, y: 64, dur: 11 },
];

export default function History() {
  const { t } = useLanguage();
  const { data: sessions, isLoading, error } = useListSkinSessions();

  return (
    <Shell>
      <div className="absolute inset-0 -z-10 pointer-events-none" style={{ background: "linear-gradient(135deg,#0f0720 0%,#0d1340 40%,#0a0f2e 70%,#130824 100%)" }} />
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        {ORBS.map((o, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: o.size,
              height: o.size,
              left: `${o.x}%`,
              top: `${o.y}%`,
              background: `radial-gradient(circle, ${o.hex}40 0%, transparent 70%)`,
              filter: "blur(80px)",
            }}
            animate={{ x: [0, 30, -15, 0], y: [0, -20, 14, 0] }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
          />
        ))}
        {Array.from({ length: 32 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{ width: 1, height: 1, left: `${(i * 23 + 7) % 100}%`, top: `${(i * 17 + 11) % 100}%` }}
            animate={{ opacity: [0.05, 0.55, 0.05] }}
            transition={{ duration: 2.2 + (i % 3), repeat: Infinity, delay: i * 0.1 }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 py-10 max-w-5xl relative z-10">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/" className="flex items-center gap-1.5 text-sm text-white/45 hover:text-white/80 transition-colors flex-shrink-0">
            <ArrowLeft size={14} /> Home
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.22)" }}>
                <HistoryIcon size={17} className="text-violet-400" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-serif text-white leading-tight">{t.history_title}</h1>
                <p className="text-xs text-white/40 mt-0.5">Your saved color analysis sessions</p>
              </div>
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex justify-center py-24">
            <Loader2 className="animate-spin text-violet-400" size={28} />
          </div>
        )}

        {error && <div className="text-center py-20 text-red-300">{t.error_generic}</div>}

        {!isLoading && !error && (!sessions || sessions.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md"
          >
            <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: "rgba(124,58,237,0.09)", border: "1px solid rgba(124,58,237,0.18)" }}>
              <Clock size={28} className="text-white/45" />
            </div>
            <p className="text-white/80 text-lg mb-2">{t.history_empty}</p>
            <p className="text-white/40 text-sm mb-6">Your color analysis sessions will appear here</p>
            <Link href="/analyze">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}>
                Start Your First Analysis
              </motion.div>
            </Link>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sessions?.map((session, i) => (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={session.id}>
              <Card className="p-5 flex flex-col h-full hover:shadow-lg transition-all duration-300 bg-white/5 backdrop-blur-md border-white/10 text-white">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl border-2 border-white shadow-md flex-shrink-0" style={{ backgroundColor: session.skinToneHex, boxShadow: `0 4px 16px ${session.skinToneHex}40` }} />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-serif truncate">{session.skinToneName}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] font-mono text-white/45">{session.skinToneHex}</span>
                      <Badge variant="outline" className="capitalize text-[10px] px-1.5 py-0 border-white/15 text-white/70">{session.undertone}</Badge>
                    </div>
                  </div>
                  <p className="text-[11px] text-white/40 flex-shrink-0">{format(new Date(session.createdAt), "MMM d, yyyy")}</p>
                </div>

                <div className="mt-auto">
                  <p className="text-[10px] uppercase tracking-wider text-white/45 mb-2">Best Colors</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {session.bestColors.slice(0, 10).map((color) => (
                      <div key={color.hex} className="w-7 h-7 rounded-lg border border-white/10 shadow-sm" style={{ backgroundColor: color.hex }} title={color.name} />
                    ))}
                    {session.bestColors.length > 10 && (
                      <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[10px] text-white/50 font-medium">
                        +{session.bestColors.length - 10}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
