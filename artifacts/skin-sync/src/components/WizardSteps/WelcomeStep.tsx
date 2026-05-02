import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Camera, Palette, Sparkles, Shirt, Star, ArrowLeft, Zap, Download } from "lucide-react";
import { Link } from "wouter";

interface WelcomeStepProps {
  onNext: () => void;
}

const features = [
  {
    icon: <Camera size={22} />,
    title: "Upload Your Photo",
    desc: "Selfie or portrait — we detect your exact skin tone, undertone & face shape instantly",
    color: "bg-amber-50 text-amber-700",
  },
  {
    icon: <Sparkles size={22} />,
    title: "Deep AI Analysis",
    desc: "12-season color analysis system — 100% personalised to your unique complexion",
    color: "bg-rose-50 text-rose-700",
  },
  {
    icon: <Palette size={22} />,
    title: "500+ Color Palette",
    desc: "Best & worst clothing colors matched precisely to your seasonal color type",
    color: "bg-violet-50 text-violet-700",
  },
  {
    icon: <Shirt size={22} />,
    title: "Live Color Try-On",
    desc: "Try clothing, hair, lip & beard colors live on your actual photo",
    color: "bg-sky-50 text-sky-700",
  },
  {
    icon: <Zap size={22} />,
    title: "Smart Outfit Pairing",
    desc: "Select a shirt color and get instant matching pants & bottoms suggestions",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: <Download size={22} />,
    title: "Download Your Report",
    desc: "Export your full color report as PDF, PNG or JPEG — high quality, forever yours",
    color: "bg-orange-50 text-orange-700",
  },
];

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center text-center max-w-3xl mx-auto w-full px-4 py-8 relative"
    >
      {/* Back to Home */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="absolute left-0 top-0"
      >
        <Link href="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={15} /> Home
        </Link>
      </motion.div>

      {/* Badge */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-widest uppercase mb-6 mt-6 sm:mt-0"
      >
        <Sparkles size={12} /> Deep AI · 12-Season Color Science
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-5xl md:text-6xl font-serif text-foreground leading-tight mb-4"
      >
        Wear Colors That<br />
        <span className="text-primary">Light You Up.</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-muted-foreground text-lg mb-10 max-w-xl leading-relaxed"
      >
        One photo. Your complete personal color palette, season type, live try-on studio &amp; outfit pairing — powered by deep AI in under 30 seconds.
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
        transition={{ delay: 0.9 }}
        className="flex flex-col items-center gap-3"
      >
        <Button
          size="lg"
          onClick={onNext}
          className="px-10 py-6 text-base rounded-full shadow-lg hover:shadow-xl transition-shadow"
        >
          <Sparkles size={16} className="mr-2" />
          Discover My Colors
        </Button>
        <p className="text-xs text-muted-foreground">Free · No signup · Takes ~30 seconds</p>
      </motion.div>
    </motion.div>
  );
}
