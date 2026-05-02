import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const SCAN_MESSAGES = [
  "Detecting skin tone & undertone…",
  "Reading face shape & features…",
  "Mapping your 12-season type…",
  "Calculating best & worst colors…",
  "Building your personal palette…",
  "Curating style recommendations…",
];

export function ProcessingStep() {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-xl mx-auto w-full flex flex-col items-center justify-center py-16 text-center"
    >
      {/* Animated scanner */}
      <div className="relative w-40 h-40 mb-10 flex items-center justify-center">
        {/* Outer glow rings */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full"
            style={{
              border: `${2 - i * 0.5}px solid`,
              borderColor: `rgba(124,58,237,${0.5 - i * 0.12})`,
            }}
            animate={{ scale: [1, 1.4 + i * 0.2, 2 + i * 0.2], opacity: [1, 0.4, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.5, ease: "easeOut" }}
          />
        ))}

        {/* Color swatches orbit */}
        {["#7C3AED","#4F46E5","#06B6D4","#EC4899","#F59E0B","#10B981"].map((hex, i) => (
          <motion.div
            key={hex}
            className="absolute w-5 h-5 rounded-full shadow-lg"
            style={{
              backgroundColor: hex,
              transformOrigin: "center",
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 4 + i * 0.3, repeat: Infinity, ease: "linear", delay: i * -0.6 }}
          >
            <motion.div
              className="absolute w-5 h-5 rounded-full"
              style={{
                backgroundColor: hex,
                left: `${52 + Math.cos((i / 6) * Math.PI * 2) * 52}px`,
                top: `${52 + Math.sin((i / 6) * Math.PI * 2) * 52}px`,
                transform: "translate(-50%,-50%)",
              }}
            />
          </motion.div>
        ))}

        {/* Core gradient circle */}
        <motion.div
          className="relative w-20 h-20 rounded-full shadow-2xl z-10"
          style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5,#06b6d4)" }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Scanner line */}
          <motion.div
            className="absolute left-0 right-0 h-0.5 rounded-full"
            style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.9),transparent)" }}
            animate={{ top: ["10%", "90%", "10%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </div>

      {/* Headline */}
      <motion.h2
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-2xl md:text-3xl font-serif text-foreground mb-4"
      >
        {t.step_processing}
      </motion.h2>

      {/* Rotating scan messages */}
      <div className="h-6 overflow-hidden mb-8">
        {SCAN_MESSAGES.map((msg, i) => (
          <motion.p
            key={msg}
            className="text-sm text-muted-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
            transition={{
              duration: 2.5,
              delay: i * 2.5,
              repeat: Infinity,
              repeatDelay: SCAN_MESSAGES.length * 2.5 - 2.5,
            }}
          >
            {msg}
          </motion.p>
        ))}
      </div>

      {/* Progress bar */}
      <div className="w-64 h-1 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg,#7c3aed,#06b6d4)" }}
          animate={{ width: ["0%", "90%"] }}
          transition={{ duration: SCAN_MESSAGES.length * 2.5, ease: "easeInOut" }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-3">{t.analyzing_text}</p>
    </motion.div>
  );
}
