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
import { AnimatePresence } from "framer-motion";

type Step = "welcome" | "language" | "gender" | "photo" | "processing" | "results";
const PROGRESS_STEPS: Step[] = ["welcome", "language", "gender", "photo", "processing"];

// Each step gets a completely unique background — no two are the same
const STEP_BG: Record<Step, string> = {
  // Galaxy dark — welcome has its own full-bleed bg inside the component
  welcome:    "linear-gradient(135deg,#0f0720 0%,#0d1340 40%,#0a0f2e 70%,#130824 100%)",
  // Cool indigo-blue — language feels calm & international
  language:   "radial-gradient(ellipse 90% 70% at 15% 40%, rgba(99,102,241,0.09) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 85% 70%, rgba(6,182,212,0.06) 0%, transparent 60%), linear-gradient(170deg,#f0f1ff 0%,#e8ecff 50%,#f5f8ff 100%)",
  // Warm rose-violet — gender feels personal & warm
  gender:     "radial-gradient(ellipse 80% 60% at 80% 15%, rgba(236,72,153,0.08) 0%, transparent 55%), radial-gradient(ellipse 60% 50% at 15% 80%, rgba(124,58,237,0.07) 0%, transparent 55%), linear-gradient(150deg,#fff8fb 0%,#f9f0ff 50%,#fdf8ff 100%)",
  // Studio dark-ish — photo feels like a professional shoot
  photo:      "radial-gradient(ellipse 70% 60% at 50% 20%, rgba(15,7,32,0.06) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(6,182,212,0.05) 0%, transparent 55%), linear-gradient(160deg,#f5f6fc 0%,#eceeff 100%)",
  // Scanning/electric — processing feels futuristic
  processing: "radial-gradient(ellipse 100% 80% at 50% 50%, rgba(124,58,237,0.08) 0%, transparent 65%), radial-gradient(ellipse 60% 40% at 10% 80%, rgba(6,182,212,0.06) 0%, transparent 55%), linear-gradient(135deg,#faf5ff 0%,#eff0ff 50%,#f0fbff 100%)",
  // Clean warm finish — results is easy to read
  results:    "linear-gradient(180deg,#fdf8f3 0%,#fafafa 60%,#f5f5f5 100%)",
};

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
      {/* Per-step unique background */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none transition-all duration-700"
        style={{ background: STEP_BG[currentStep] }}
      />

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
