import { Shell } from "@/components/layout/Shell";
import { useLanguage } from "@/contexts/LanguageContext";
import { useListSkinSessions } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function History() {
  const { t } = useLanguage();
  const { data: sessions, isLoading, error } = useListSkinSessions();

  return (
    <Shell>
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <h1 className="text-3xl md:text-4xl font-serif mb-8">{t.history_title}</h1>

        {isLoading && (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        )}

        {error && (
          <div className="text-center py-20 text-destructive">
            {t.error_generic}
          </div>
        )}

        {!isLoading && !error && (!sessions || sessions.length === 0) && (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
            <p className="text-muted-foreground">{t.history_empty}</p>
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
              <Card className="p-6 flex flex-col h-full hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {format(new Date(session.createdAt), "MMMM d, yyyy")}
                    </p>
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-full border border-black/10 shadow-inner" 
                        style={{ backgroundColor: session.skinToneHex }}
                      />
                      <h3 className="text-xl font-serif">{session.skinToneName}</h3>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize">{session.undertone}</Badge>
                </div>
                
                <div className="mt-auto">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2 mt-4">Top Colors</p>
                  <div className="flex gap-2">
                    {session.bestColors.slice(0, 5).map(color => (
                      <div 
                        key={color.hex}
                        className="w-8 h-8 rounded-md border border-black/10 shadow-sm"
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                    {session.bestColors.length > 5 && (
                      <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center text-xs text-muted-foreground">
                        +{session.bestColors.length - 5}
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
