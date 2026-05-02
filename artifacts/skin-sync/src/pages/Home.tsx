import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="flex-1 relative flex items-center justify-center overflow-hidden">
      {/* Background Image / Decoration */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/hero-bg.png" 
          alt="Warm beauty background" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/60 to-background" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-20 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-primary mb-6 block">
            {t.tagline}
          </span>
          <h1 className="text-5xl md:text-7xl font-serif text-foreground mb-8 leading-tight">
            {t.home_headline}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            {t.home_description}
          </p>
          <Link href="/analyze">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-primary text-primary-foreground rounded-full text-lg font-medium shadow-lg hover:shadow-xl transition-shadow"
              data-testid="button-get-started"
            >
              {t.get_started}
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
