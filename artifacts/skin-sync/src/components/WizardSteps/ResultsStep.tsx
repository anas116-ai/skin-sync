import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Save, Check, RefreshCw } from "lucide-react";
import type { SkinAnalysisResult, ColorRecommendation } from "@workspace/api-client-react";
import { useCreateSkinSession } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface ResultsStepProps {
  result: SkinAnalysisResult;
  photoBase64: string;
  gender: string;
  onReset: () => void;
}

export function ResultsStep({ result, photoBase64, gender, onReset }: ResultsStepProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [selectedColor, setSelectedColor] = useState<ColorRecommendation | null>(null);
  
  const createSession = useCreateSkinSession();

  const handleSave = () => {
    createSession.mutate({
      data: {
        imageBase64: photoBase64,
        gender,
        language,
        result
      }
    }, {
      onSuccess: () => {
        toast({
          title: t.saved,
          description: "Session saved to history."
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: t.error_generic,
          variant: "destructive"
        });
      }
    });
  };

  const handleDownload = () => {
    // Generate simple HTML report
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Skin Sync Report</title>
        <style>
          body { font-family: system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #333; }
          .swatch { width: 100px; height: 100px; border-radius: 8px; margin-bottom: 10px; }
          .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
          .card { border: 1px solid #eee; padding: 15px; border-radius: 8px; }
        </style>
      </head>
      <body>
        <h1>Skin Sync Report</h1>
        <h2>Your Skin Tone: ${result.skinTone.name} (${result.undertone} undertone)</h2>
        <div class="swatch" style="background-color: ${result.skinTone.hex}"></div>
        <p>${result.description}</p>
        
        <h3>Best Colors</h3>
        <div class="grid">
          ${result.bestColors.map(c => `
            <div class="card">
              <div class="swatch" style="background-color: ${c.hex}"></div>
              <h4>${c.name} (${c.hex})</h4>
              <p>${c.reason}</p>
            </div>
          `).join('')}
        </div>
      </body>
      </html>
    `;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skin-sync-report.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto w-full"
    >
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Column: Analysis & Try-on */}
        <div className="w-full md:w-1/3 space-y-6">
          <Card className="p-6 overflow-hidden relative">
            <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-4">{t.detected_tone}</h3>
            <div className="flex items-center gap-4 mb-4">
              <div 
                className="w-16 h-16 rounded-full shadow-inner border border-black/10" 
                style={{ backgroundColor: result.skinTone.hex }}
              />
              <div>
                <h4 className="text-xl font-serif">{result.skinTone.name}</h4>
                <Badge variant="outline" className="mt-1 capitalize">{result.undertone} {t.undertone}</Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {result.description}
            </p>
          </Card>

          {/* Live Try-On Panel */}
          <Card className="overflow-hidden bg-black relative aspect-[3/4]">
            <img 
              src={`data:image/jpeg;base64,${photoBase64}`} 
              alt="User" 
              className="w-full h-full object-cover"
            />
            {selectedColor && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 pointer-events-none mix-blend-multiply transition-colors duration-500"
                style={{ backgroundColor: selectedColor.hex, opacity: 0.65 }}
              />
            )}
            
            <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white pointer-events-none">
              {selectedColor ? (
                <>
                  <p className="text-xs uppercase tracking-wider mb-1 opacity-80">{t.live_try_on}</p>
                  <p className="text-lg font-serif">{selectedColor.name}</p>
                  <p className="text-xs opacity-70 font-mono">{selectedColor.hex}</p>
                </>
              ) : (
                <p className="text-sm italic opacity-80">{t.try_on_desc}</p>
              )}
            </div>
          </Card>
          
          <div className="flex flex-col gap-3">
            <Button className="w-full" size="lg" onClick={handleSave} disabled={createSession.isPending}>
              {createSession.isPending ? <RefreshCw className="mr-2 animate-spin" size={18} /> : <Save className="mr-2" size={18} />}
              {createSession.isPending ? t.saving : t.save_session}
            </Button>
            <Button variant="outline" className="w-full" size="lg" onClick={handleDownload}>
              <Download className="mr-2" size={18} />
              {t.download_report}
            </Button>
            <Button variant="ghost" className="w-full mt-4" onClick={onReset}>
              Start Over
            </Button>
          </div>
        </div>

        {/* Right Column: Colors */}
        <div className="w-full md:w-2/3 space-y-10">
          
          {/* Best Colors */}
          <div>
            <h3 className="text-2xl font-serif mb-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              {t.best_colors}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {result.bestColors.map((color, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={color.hex}
                  onClick={() => setSelectedColor(color)}
                  className={`group cursor-pointer rounded-xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-lg ${
                    selectedColor?.hex === color.hex ? 'ring-2 ring-primary border-primary' : 'border-border/50'
                  }`}
                >
                  <div className="h-24 w-full" style={{ backgroundColor: color.hex }} />
                  <div className="p-4 bg-card">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-medium leading-tight">{color.name}</p>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono mb-3">{color.hex}</p>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-2">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${color.score}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
                      {color.reason}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Avoid Colors */}
          <div>
            <h3 className="text-2xl font-serif mb-6 flex items-center gap-2 text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-destructive/60" />
              {t.avoid_colors}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {result.avoidColors.map((color, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (result.bestColors.length + i) * 0.1 }}
                  key={color.hex}
                  onClick={() => setSelectedColor(color)}
                  className={`group cursor-pointer rounded-xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-md opacity-80 hover:opacity-100 ${
                    selectedColor?.hex === color.hex ? 'ring-2 ring-destructive/50 border-destructive/50' : 'border-border/50 bg-muted/30'
                  }`}
                >
                  <div className="h-16 w-full" style={{ backgroundColor: color.hex }} />
                  <div className="p-3">
                    <p className="font-medium text-sm leading-tight mb-1">{color.name}</p>
                    <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
                      {color.reason}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </motion.div>
  );
}
