import { useEffect } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export function ProcessingStep() {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-xl mx-auto w-full flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="relative w-32 h-32 mb-12 flex items-center justify-center">
        {/* Animated rings */}
        <motion.div 
          className="absolute inset-0 rounded-full border-[3px] border-primary/20"
          animate={{ scale: [1, 1.5, 2], opacity: [1, 0.5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.div 
          className="absolute inset-0 rounded-full border-[3px] border-primary/40"
          animate={{ scale: [1, 1.3, 1.8], opacity: [1, 0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
        />
        <motion.div 
          className="absolute inset-0 rounded-full border-[3px] border-primary/60"
          animate={{ scale: [1, 1.1, 1.5], opacity: [1, 0.8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 1 }}
        />
        
        {/* Core circle */}
        <div className="w-16 h-16 bg-gradient-to-tr from-primary to-accent rounded-full shadow-lg" />
      </div>

      <h2 className="text-2xl md:text-3xl font-serif text-foreground mb-4">
        {t.step_processing}
      </h2>
      <p className="text-muted-foreground max-w-md mx-auto text-lg">
        {t.analyzing_text}
      </p>
    </motion.div>
  );
}
