import { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Save, RefreshCw, ShoppingBag, Scissors, Sparkles, Heart, Leaf, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import type { SkinAnalysisResult, ColorRecommendation, StyleRecommendation } from "@workspace/api-client-react";
import { useCreateSkinSession } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface ResultsStepProps {
  result: SkinAnalysisResult;
  photoBase64: string;
  gender: string;
  onReset: () => void;
}

const FACE_SHAPE_ICONS: Record<string, string> = {
  oval: "⬭",
  round: "○",
  square: "□",
  heart: "♡",
  diamond: "◇",
  oblong: "▭",
};

function ShoppingLinks({ color, gender }: { color: ColorRecommendation; gender: string }) {
  const [open, setOpen] = useState(false);

  const platformColors: Record<string, string> = {
    Amazon: "bg-orange-50 text-orange-700 border-orange-200",
    Flipkart: "bg-blue-50 text-blue-700 border-blue-200",
    "Nykaa Fashion": "bg-pink-50 text-pink-700 border-pink-200",
    Ajio: "bg-purple-50 text-purple-700 border-purple-200",
  };

  return (
    <div className="mt-2">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors w-full"
      >
        <ShoppingBag size={10} />
        <span>Shop this color</span>
        {open ? <ChevronUp size={10} className="ml-auto" /> : <ChevronDown size={10} className="ml-auto" />}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-2 space-y-1"
          onClick={(e) => e.stopPropagation()}
        >
          {color.shoppingLinks.map((link) => (
            <a
              key={link.platform}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between gap-1 text-[10px] px-2 py-1 rounded border ${platformColors[link.platform] ?? "bg-muted text-muted-foreground border-border"}`}
            >
              <span className="font-medium">{link.platform}</span>
              <ExternalLink size={9} />
            </a>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function StyleCard({ rec, icon }: { rec: StyleRecommendation; icon: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-4 rounded-xl bg-muted/40 border border-border/50">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
        {icon}
      </div>
      <div>
        <p className="font-medium text-sm leading-tight mb-1">{rec.title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{rec.description}</p>
      </div>
    </div>
  );
}

function StyleSection({
  title,
  icon,
  items,
}: {
  title: string;
  icon: React.ReactNode;
  items: StyleRecommendation[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
        {icon}
        {title}
      </h4>
      <div className="space-y-2">
        {items.map((rec, i) => (
          <StyleCard key={i} rec={rec} icon={icon} />
        ))}
      </div>
    </div>
  );
}

export function ResultsStep({ result, photoBase64, gender, onReset }: ResultsStepProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [selectedColor, setSelectedColor] = useState<ColorRecommendation | null>(null);

  const createSession = useCreateSkinSession();

  const handleSave = () => {
    createSession.mutate(
      { data: { imageBase64: photoBase64, gender, language, result } },
      {
        onSuccess: () => toast({ title: t.saved, description: "Session saved to history." }),
        onError: () => toast({ title: "Error", description: t.error_generic, variant: "destructive" }),
      }
    );
  };

  const handleDownload = () => {
    const styles = result.styleRecommendations;
    const allStyles = [
      ...(styles.hairstyles ?? []),
      ...(styles.beardStyles ?? []),
      ...(styles.makeupTips ?? []),
      ...(styles.lipstickShades ?? []),
      ...(styles.eyebrowTips ?? []),
      ...(styles.skincareTips ?? []),
    ];

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Skin Sync Report</title>
  <style>
    body { font-family: Georgia, serif; max-width: 860px; margin: 0 auto; padding: 48px 32px; color: #2d1e14; background: #fdf8f3; }
    h1 { font-size: 2.4rem; margin-bottom: 4px; } h2 { font-size: 1.4rem; margin-top: 36px; border-bottom: 1px solid #e4d5c3; padding-bottom: 8px; }
    .swatch { width: 80px; height: 80px; border-radius: 50%; display: inline-block; border: 2px solid rgba(0,0,0,.08); }
    .tone-row { display: flex; align-items: center; gap: 20px; margin: 16px 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; margin-top: 16px; }
    .card { border: 1px solid #e4d5c3; border-radius: 10px; overflow: hidden; background: white; }
    .card-swatch { height: 80px; width: 100%; }
    .card-body { padding: 12px; font-size: 13px; }
    .card-body strong { display: block; margin-bottom: 4px; }
    .score-bar { height: 4px; border-radius: 2px; margin: 6px 0; }
    .style-item { background: #fff8f3; border: 1px solid #e4d5c3; border-radius: 8px; padding: 12px 14px; margin: 8px 0; }
    .style-item strong { display: block; margin-bottom: 4px; }
    .shop-links { margin-top: 8px; font-size: 11px; }
    .shop-links a { display: inline-block; margin-right: 8px; color: #a05c3b; }
    .tag { display: inline-block; background: #f0e8de; padding: 2px 10px; border-radius: 20px; font-size: 12px; margin-right: 6px; }
  </style>
</head>
<body>
  <h1>Skin Sync Report</h1>
  <p style="color:#888; font-size:13px">Generated by Skin Sync AI</p>

  <h2>Your Skin Profile</h2>
  <div class="tone-row">
    <div class="swatch" style="background:${result.skinTone.hex}"></div>
    <div>
      <strong style="font-size:1.3rem">${result.skinTone.name}</strong>
      <div style="margin-top:6px">
        <span class="tag">${result.undertone} undertone</span>
        <span class="tag">${result.faceShape} face</span>
      </div>
      <p style="font-size:13px; margin-top:8px; color:#555">${result.description}</p>
    </div>
  </div>

  <h2>Colors to Embrace</h2>
  <div class="grid">
    ${result.bestColors.map(c => `
    <div class="card">
      <div class="card-swatch" style="background:${c.hex}"></div>
      <div class="card-body">
        <strong>${c.name}</strong>
        <span style="font-size:11px; color:#888">${c.hex} &nbsp;·&nbsp; Score: ${c.score}%</span>
        <div class="score-bar" style="background:#22c55e; width:${c.score}%"></div>
        <p style="font-size:12px; color:#666; margin:4px 0">${c.reason}</p>
        <div class="shop-links">Shop: ${c.shoppingLinks.map(l => `<a href="${l.url}" target="_blank">${l.platform}</a>`).join("")}</div>
      </div>
    </div>`).join("")}
  </div>

  <h2>Colors to Avoid</h2>
  <div class="grid">
    ${result.avoidColors.map(c => `
    <div class="card">
      <div class="card-swatch" style="background:${c.hex}"></div>
      <div class="card-body">
        <strong>${c.name}</strong>
        <p style="font-size:12px; color:#666; margin:4px 0">${c.reason}</p>
      </div>
    </div>`).join("")}
  </div>

  ${allStyles.length > 0 ? `
  <h2>Style Recommendations</h2>
  ${allStyles.map(s => `<div class="style-item"><strong>${s.title}</strong><p style="font-size:13px; color:#555; margin:0">${s.description}</p></div>`).join("")}
  ` : ""}
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skin-sync-report.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  const styles = result.styleRecommendations;
  const hasStyles =
    (styles.hairstyles?.length ?? 0) > 0 ||
    (styles.beardStyles?.length ?? 0) > 0 ||
    (styles.makeupTips?.length ?? 0) > 0 ||
    (styles.lipstickShades?.length ?? 0) > 0 ||
    (styles.eyebrowTips?.length ?? 0) > 0 ||
    (styles.skincareTips?.length ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto w-full"
    >
      <div className="flex flex-col lg:flex-row gap-8">

        {/* Left Column: Analysis + Try-On + Actions */}
        <div className="w-full lg:w-1/3 space-y-5">

          {/* Skin Tone Card */}
          <Card className="p-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">{t.detected_tone}</h3>
            <div className="flex items-center gap-4 mb-3">
              <div
                className="w-16 h-16 rounded-full shadow-inner border border-black/10 flex-shrink-0"
                style={{ backgroundColor: result.skinTone.hex }}
              />
              <div>
                <h4 className="text-xl font-serif leading-tight">{result.skinTone.name}</h4>
                <div className="flex flex-wrap gap-1 mt-2">
                  <Badge variant="outline" className="capitalize text-[10px]">{result.undertone} undertone</Badge>
                  <Badge variant="outline" className="capitalize text-[10px]">
                    {FACE_SHAPE_ICONS[result.faceShape] ?? ""} {result.faceShape} face
                  </Badge>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{result.description}</p>
          </Card>

          {/* Live Try-On */}
          <Card className="overflow-hidden bg-black relative aspect-[3/4]">
            <img
              src={`data:image/jpeg;base64,${photoBase64}`}
              alt="You"
              className="w-full h-full object-cover"
            />
            {selectedColor && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 pointer-events-none mix-blend-multiply"
                style={{ backgroundColor: selectedColor.hex, opacity: 0.55 }}
              />
            )}
            <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white pointer-events-none">
              {selectedColor ? (
                <>
                  <p className="text-[10px] uppercase tracking-widest mb-1 opacity-70">{t.live_try_on}</p>
                  <p className="text-base font-serif">{selectedColor.name}</p>
                  <p className="text-[10px] font-mono opacity-60">{selectedColor.hex}</p>
                </>
              ) : (
                <p className="text-xs italic opacity-70">{t.try_on_desc}</p>
              )}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <Button className="w-full" size="lg" onClick={handleSave} disabled={createSession.isPending}>
              {createSession.isPending ? <RefreshCw className="mr-2 animate-spin" size={16} /> : <Save className="mr-2" size={16} />}
              {createSession.isPending ? t.saving : t.save_session}
            </Button>
            <Button variant="outline" className="w-full" size="lg" onClick={handleDownload}>
              <Download className="mr-2" size={16} />
              {t.download_report}
            </Button>
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={onReset}>
              Start Over
            </Button>
          </div>
        </div>

        {/* Right Column: Colors + Style Recommendations */}
        <div className="w-full lg:w-2/3 space-y-10">

          {/* Best Colors */}
          <div>
            <h3 className="text-2xl font-serif mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              {t.best_colors}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {result.bestColors.map((color, i) => (
                <motion.div
                  key={color.hex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => setSelectedColor(color)}
                  className={`group cursor-pointer rounded-xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-lg ${
                    selectedColor?.hex === color.hex
                      ? "ring-2 ring-primary border-primary"
                      : "border-border/50"
                  }`}
                >
                  <div className="h-20 w-full" style={{ backgroundColor: color.hex }} />
                  <div className="p-3 bg-card">
                    <p className="font-medium text-sm leading-tight">{color.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mb-2">{color.hex}</p>
                    <div className="w-full h-1 bg-muted rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${color.score}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight mb-1">{color.reason}</p>
                    {color.shoppingLinks?.length > 0 && (
                      <ShoppingLinks color={color} gender={gender} />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Avoid Colors */}
          <div>
            <h3 className="text-2xl font-serif mb-5 flex items-center gap-2 text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-destructive/60" />
              {t.avoid_colors}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {result.avoidColors.map((color, i) => (
                <motion.div
                  key={color.hex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (result.bestColors.length + i) * 0.06 }}
                  onClick={() => setSelectedColor(color)}
                  className={`cursor-pointer rounded-xl overflow-hidden border transition-all hover:shadow-md opacity-75 hover:opacity-100 ${
                    selectedColor?.hex === color.hex
                      ? "ring-2 ring-destructive/50 border-destructive/50"
                      : "border-border/50 bg-muted/20"
                  }`}
                >
                  <div className="h-14 w-full" style={{ backgroundColor: color.hex }} />
                  <div className="p-3">
                    <p className="font-medium text-xs leading-tight">{color.name}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight mt-1">{color.reason}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Style Recommendations */}
          {hasStyles && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="text-2xl font-serif mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-primary" />
                Style Recommendations
              </h3>

              <div className="space-y-6">
                {/* Hairstyles */}
                <StyleSection
                  title="Hairstyles for Your Face Shape"
                  icon={<Scissors size={14} />}
                  items={styles.hairstyles ?? []}
                />

                {/* Beard Styles — male only */}
                {gender === "male" && (
                  <StyleSection
                    title="Beard Styles"
                    icon={<span className="text-xs">✦</span>}
                    items={styles.beardStyles ?? []}
                  />
                )}

                {/* Makeup Tips — female only */}
                {gender === "female" && (
                  <StyleSection
                    title="Makeup Tips"
                    icon={<Sparkles size={14} />}
                    items={styles.makeupTips ?? []}
                  />
                )}

                {/* Lipstick Shades — female only */}
                {gender === "female" && (
                  <StyleSection
                    title="Lipstick Shades"
                    icon={<Heart size={14} />}
                    items={styles.lipstickShades ?? []}
                  />
                )}

                {/* Eyebrow Tips — female only */}
                {gender === "female" && (
                  <StyleSection
                    title="Eyebrow Shaping"
                    icon={<span className="text-xs">⌒</span>}
                    items={styles.eyebrowTips ?? []}
                  />
                )}

                {/* Skincare — everyone */}
                <StyleSection
                  title="Skincare for Your Tone"
                  icon={<Leaf size={14} />}
                  items={styles.skincareTips ?? []}
                />
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </motion.div>
  );
}
