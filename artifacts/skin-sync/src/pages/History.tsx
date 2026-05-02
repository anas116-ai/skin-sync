import { Shell } from "@/components/layout/Shell";
import { useLanguage } from "@/contexts/LanguageContext";
import { useListSkinSessions } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { Loader2, ArrowLeft, History as HistoryIcon, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function History() {
  const { t } = useLanguage();
  const { data: sessions, isLoading, error } = useListSkinSessions();

  return (
    <Shell>
      {/* Unique background — warm archival amber */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(180,140,90,0.10) 0%, transparent 65%), radial-gradient(ellipse 60% 40% at 90% 80%, rgba(124,58,237,0.05) 0%, transparent 55%), linear-gradient(180deg,#fdf9f4 0%,#faf6ee 50%,#f7f4ef 100%)",
        }}
      />
      {/* Faint ruled lines */}
      {[12, 27, 42, 57, 72, 87].map((pct) => (
        <div
          key={pct}
          className="absolute left-0 right-0 h-px pointer-events-none -z-10"
          style={{ top: `${pct}%`, background: "rgba(160,130,80,0.05)" }}
        />
      ))}

      <div className="container mx-auto px-4 py-10 max-w-5xl">

        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <Link href="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
            <ArrowLeft size={14} /> Home
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
                <HistoryIcon size={17} className="text-violet-600" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-serif text-foreground leading-tight">{t.history_title}</h1>
                <p className="text-xs text-muted-foreground mt-0.5">Your saved color analysis sessions</p>
              </div>
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex justify-center py-24">
            <Loader2 className="animate-spin text-primary" size={28} />
          </div>
        )}

        {error && (
          <div className="text-center py-20 text-destructive">{t.error_generic}</div>
        )}

        {!isLoading && !error && (!sessions || sessions.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 bg-card/60 rounded-3xl border border-dashed border-border/60 backdrop-blur-sm"
          >
            <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.12)" }}>
              <Clock size={28} className="text-muted-foreground/40" />
            </div>
            <p className="text-muted-foreground text-lg mb-2">{t.history_empty}</p>
            <p className="text-muted-foreground/50 text-sm mb-6">Your color analysis sessions will appear here</p>
            <Link href="/analyze">
              <motion.a
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
              >
                Start Your First Analysis
              </motion.a>
            </Link>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sessions?.map((session, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={session.id}
            >
              <Card className="p-5 flex flex-col h-full hover:shadow-lg transition-all duration-300 bg-card/90 backdrop-blur-sm border-border/60">
                {/* Top row */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-12 h-12 rounded-2xl border-2 border-white shadow-md flex-shrink-0"
                    style={{ backgroundColor: session.skinToneHex, boxShadow: `0 4px 16px ${session.skinToneHex}40` }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-serif truncate">{session.skinToneName}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] font-mono text-muted-foreground">{session.skinToneHex}</span>
                      <Badge variant="outline" className="capitalize text-[10px] px-1.5 py-0">{session.undertone}</Badge>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground flex-shrink-0">
                    {format(new Date(session.createdAt), "MMM d, yyyy")}
                  </p>
                </div>

                {/* Color dots */}
                <div className="mt-auto">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Best Colors</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {session.bestColors.slice(0, 10).map((color) => (
                      <div
                        key={color.hex}
                        className="w-7 h-7 rounded-lg border border-black/8 shadow-sm"
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                    {session.bestColors.length > 10 && (
                      <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-[10px] text-muted-foreground font-medium">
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
