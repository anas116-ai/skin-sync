import { Shell } from "@/components/layout/Shell";
import { useLanguage } from "@/contexts/LanguageContext";
import { useListSkinSessions } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { Loader2, ArrowLeft, History as HistoryIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function History() {
  const { t } = useLanguage();
  const { data: sessions, isLoading, error } = useListSkinSessions();

  return (
    <Shell>
      <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden">

        {/* ── Unique background: archive/journal aesthetic ── */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(180,160,130,0.12) 0%, transparent 70%), linear-gradient(180deg, rgba(250,245,235,0.6) 0%, transparent 100%)",
            }}
          />
          {/* Decorative archival lines */}
          {[10, 25, 42, 58, 74, 90].map((pct) => (
            <div
              key={pct}
              className="absolute left-0 right-0 h-px"
              style={{ top: `${pct}%`, background: "rgba(160,140,110,0.07)" }}
            />
          ))}
          {/* Faint colour archive swatches */}
          {["#CF6432","#0057B8","#009F4D","#963CBD","#DA291C","#FCE300","#00A3E1","#A77BCA"].map((hex, i) => (
            <div
              key={hex}
              className="absolute rounded-full blur-3xl opacity-[0.05]"
              style={{
                backgroundColor: hex,
                width: 240, height: 240,
                left: `${(i * 13) % 95}%`,
                top: `${(i * 17 + 5) % 90}%`,
              }}
            />
          ))}
        </div>

        <div className="container mx-auto px-4 py-12 max-w-5xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link href="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft size={15} /> Home
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <HistoryIcon size={20} className="text-primary" />
                <h1 className="text-3xl md:text-4xl font-serif">{t.history_title}</h1>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Your saved color analysis sessions</p>
            </div>
          </div>

          {isLoading && (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          )}

          {error && (
            <div className="text-center py-20 text-destructive">{t.error_generic}</div>
          )}

          {!isLoading && !error && (!sessions || sessions.length === 0) && (
            <div className="text-center py-20 bg-card/50 rounded-2xl border border-dashed border-border backdrop-blur-sm">
              <HistoryIcon size={40} className="mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">{t.history_empty}</p>
              <Link href="/analyze" className="inline-block mt-4 px-6 py-2.5 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                Start Your First Analysis
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sessions?.map((session, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={session.id}
              >
                <Card className="p-6 flex flex-col h-full hover:shadow-md transition-shadow backdrop-blur-sm bg-card/90">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {format(new Date(session.createdAt), "MMMM d, yyyy")}
                      </p>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full border-2 border-white shadow-md"
                          style={{ backgroundColor: session.skinToneHex }}
                        />
                        <div>
                          <h3 className="text-xl font-serif">{session.skinToneName}</h3>
                          <p className="text-xs text-muted-foreground font-mono">{session.skinToneHex}</p>
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className="capitalize">{session.undertone}</Badge>
                  </div>

                  <div className="mt-auto">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2 mt-4">Top Colors</p>
                    <div className="flex gap-2 flex-wrap">
                      {session.bestColors.slice(0, 8).map(color => (
                        <div
                          key={color.hex}
                          className="w-8 h-8 rounded-lg border border-black/10 shadow-sm"
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        />
                      ))}
                      {session.bestColors.length > 8 && (
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground">
                          +{session.bestColors.length - 8}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
