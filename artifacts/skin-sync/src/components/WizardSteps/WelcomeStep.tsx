import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Camera, Palette, Sparkles, Shirt, Star } from "lucide-react";

interface WelcomeStepProps {
  onNext: () => void;
}

const features = [
  {
    icon: <Camera size={22} />,
    title: "Upload Your Photo",
    desc: "Selfie or portrait — we detect your exact skin tone instantly",
    color: "bg-amber-50 text-amber-700",
  },
  {
    icon: <Sparkles size={22} />,
    title: "AI Skin Analysis",
    desc: "Skin tone, undertone, face shape — 100% accurate, 100% personal",
    color: "bg-rose-50 text-rose-700",
  },
  {
    icon: <Palette size={22} />,
    title: "200+ Color Palette",
    desc: "Best & worst clothing colors matched to your unique complexion",
    color: "bg-violet-50 text-violet-700",
  },
  {
    icon: <Shirt size={22} />,
    title: "Live Color Try-On",
    desc: "See any color on your actual photo — side-by-side comparison",
    color: "bg-sky-50 text-sky-700",
  },
  {
    icon: <Star size={22} />,
    title: "Style Guide",
    desc: "Hairstyles, beard, makeup & skincare — with reference images",
    color: "bg-emerald-50 text-emerald-700",
  },
];

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center text-center max-w-3xl mx-auto w-full px-4 py-8"
    >
      {/* Badge */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-widest uppercase mb-6"
      >
        <Sparkles size={12} /> AI-Powered Color Intelligence
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-5xl md:text-6xl font-serif text-foreground leading-tight mb-4"
      >
        Your Colors.<br />
        <span className="text-primary">Your Identity.</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-muted-foreground text-lg mb-10 max-w-xl leading-relaxed"
      >
        Upload one photo. Get your complete personal color palette, style guide,
        and live clothing try-on — all in under 30 seconds.
      </motion.p>

      {/* Feature grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full mb-10"
      >
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.07 }}
            className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border/60 text-left shadow-sm"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${f.color}`}>
              {f.icon}
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground mb-0.5">{f.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8 }}
        className="flex flex-col items-center gap-3"
      >
        <Button
          size="lg"
          onClick={onNext}
          className="px-10 py-6 text-base rounded-full shadow-lg hover:shadow-xl transition-shadow"
        >
          <Sparkles size={16} className="mr-2" />
          Begin My Analysis
        </Button>
        <p className="text-xs text-muted-foreground">Free · No signup · Takes ~30 seconds</p>
      </motion.div>
    </motion.div>
  );
}
