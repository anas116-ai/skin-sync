import { useState } from "react";
import { Shell } from "@/components/layout/Shell";
import { WelcomeStep } from "@/components/WizardSteps/WelcomeStep";
import { LanguageStep } from "@/components/WizardSteps/LanguageStep";
import { GenderStep } from "@/components/WizardSteps/GenderStep";
import { PhotoStep } from "@/components/WizardSteps/PhotoStep";
import { ProcessingStep } from "@/components/WizardSteps/ProcessingStep";
import { ResultsStep } from "@/components/WizardSteps/ResultsStep";
import type { AnalyzeSkinToneBodyGender, SkinAnalysisResult } from "@workspace/api-client-react";
import { useAnalyzeSkinTone } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence, motion } from "framer-motion";

type Step = "welcome" | "language" | "gender" | "photo" | "processing" | "results";
const PROGRESS_STEPS: Step[] = ["welcome", "language", "gender", "photo", "processing"];

// All steps share the same deep galaxy dark background — unified visual identity
const GALAXY_BG = "linear-gradient(135deg,#0f0720 0%,#0d1340 40%,#0a0f2e 70%,#130824 100%)";
const STEP_BG: Record<Step, string> = {
  welcome:    GALAXY_BG,
  language:   GALAXY_BG,
  gender:     GALAXY_BG,
  photo:      GALAXY_BG,
  processing: GALAXY_BG,
  results:    GALAXY_BG,
};

// Shared floating orbs for all steps
const SHARED_ORBS = [
  { hex: "#7C3AED", size: 500, x: 5,  y: 5,  dur: 14 },
  { hex: "#4F46E5", size: 380, x: 65, y: 10, dur: 11 },
  { hex: "#9333EA", size: 300, x: 82, y: 65, dur: 13 },
  { hex: "#06B6D4", size: 250, x: 15, y: 75, dur: 10 },
  { hex: "#EC4899", size: 200, x: 48, y: 42, dur: 15 },
];

// Dot labels for progress bar
const STEP_LABELS: Record<Step, string> = {
  welcome: "Start", language: "Language", gender: "Profile",
  photo: "Photo", processing: "AI", results: "Results",
};

export default function Analyze() {
  const { language, t } = useLanguage();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState<Step>("welcome");
  const [gender, setGender] = useState<AnalyzeSkinToneBodyGender | undefined>(undefined);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [result, setResult] = useState<SkinAnalysisResult | null>(null);

  const analyzeMutation = useAnalyzeSkinTone();

  const handlePhotoSubmit = () => {
    if (!photoBase64 || !gender) return;
    setCurrentStep("processing");
    analyzeMutation.mutate(
      { data: { imageBase64: photoBase64, gender, language } },
      {
        onSuccess: (data) => { setResult(data); setCurrentStep("results"); },
        onError: () => {
          toast({ title: "Analysis Failed", description: t.error_generic, variant: "destructive" });
          setCurrentStep("photo");
        },
      }
    );
  };

  const reset = () => {
    setGender(undefined);
    setPhotoBase64(null);
    setResult(null);
    setCurrentStep("welcome");
  };

  const currentIndex = PROGRESS_STEPS.indexOf(currentStep);
  const isWelcome = currentStep === "welcome";

  return (
    <Shell>
      {/* Unified galaxy background */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{ background: STEP_BG[currentStep] }}
      />
      {/* Shared floating orbs — consistent across all steps */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        {SHARED_ORBS.map((o, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: o.size, height: o.size,
              left: `${o.x}%`, top: `${o.y}%`,
              background: `radial-gradient(circle, ${o.hex}45 0%, transparent 70%)`,
              filter: "blur(80px)",
            }}
            animate={{ x: [0, 30, -15, 0], y: [0, -22, 14, 0] }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.9 }}
          />
        ))}
        {/* Star field */}
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={`st${i}`}
            className="absolute rounded-full bg-white"
            style={{ width: 1, height: 1, left: `${(i * 23 + 5) % 100}%`, top: `${(i * 17 + 3) % 100}%` }}
            animate={{ opacity: [0.04, 0.5, 0.04] }}
            transition={{ duration: 2.5 + (i % 3), repeat: Infinity, delay: i * 0.11 }}
          />
        ))}
      </div>

      <div className="flex-1 w-full container mx-auto px-4 flex flex-col min-h-[calc(100vh-4rem)]"
        style={{ paddingTop: isWelcome ? "1rem" : "2rem", paddingBottom: "2rem" }}>

        {/* ── Progress indicator (hidden on welcome & results) ── */}
        {currentStep !== "results" && currentStep !== "welcome" && (
          <div className="w-full max-w-md mx-auto mb-10">
            <div className="flex items-center justify-between relative">
              {/* Track line */}
              <div className="absolute left-0 right-0 top-[10px] h-0.5 bg-muted -z-10" />
              {/* Filled track */}
              <div
                className="absolute left-0 top-[10px] h-0.5 bg-primary transition-all duration-500 -z-10"
                style={{ width: `${(currentIndex / (PROGRESS_STEPS.length - 1)) * 100}%` }}
              />
              {PROGRESS_STEPS.map((s, i) => {
                const isActive = i <= currentIndex;
                const isCurrent = i === currentIndex;
                return (
                  <div key={s} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-5 h-5 rounded-full border-2 transition-all duration-500 flex items-center justify-center ${
                        isCurrent
                          ? "border-primary bg-primary scale-125 shadow-md shadow-primary/30"
                          : isActive
                          ? "border-primary bg-primary"
                          : "border-muted-foreground/30 bg-background"
                      }`}
                    >
                      {isActive && !isCurrent && (
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                          <path d="M1.5 4l2 2 3-3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <span className={`text-[9px] uppercase tracking-wider font-medium ${isCurrent ? "text-primary" : "text-muted-foreground/50"}`}>
                      {STEP_LABELS[s]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Step content ── */}
        <div className="w-full flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            {currentStep === "welcome" && (
              <WelcomeStep key="welcome" onNext={() => setCurrentStep("language")} />
            )}
            {currentStep === "language" && (
              <LanguageStep key="lang" onNext={() => setCurrentStep("gender")} onBack={() => setCurrentStep("welcome")} />
            )}
            {currentStep === "gender" && (
              <GenderStep
                key="gender"
                gender={gender}
                setGender={setGender}
                onNext={() => setCurrentStep("photo")}
                onBack={() => setCurrentStep("language")}
              />
            )}
            {currentStep === "photo" && (
              <PhotoStep
                key="photo"
                photoBase64={photoBase64}
                setPhotoBase64={setPhotoBase64}
                onNext={handlePhotoSubmit}
                onBack={() => setCurrentStep("gender")}
              />
            )}
            {currentStep === "processing" && (
              <ProcessingStep key="processing" />
            )}
            {currentStep === "results" && result && photoBase64 && gender && (
              <ResultsStep
                key="results"
                result={result}
                photoBase64={photoBase64}
                gender={gender}
                onReset={reset}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </Shell>
  );
}
