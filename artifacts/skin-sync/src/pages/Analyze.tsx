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

// Unique gradient background per step
const STEP_BG: Record<Step, string> = {
  welcome: "radial-gradient(ellipse 120% 80% at 60% -20%, rgba(var(--primary-rgb,180,100,50),0.08) 0%, transparent 60%), linear-gradient(170deg, #fdf8f3 0%, #f9f2e8 40%, #fdf4ec 100%)",
  language: "radial-gradient(ellipse 100% 70% at 20% 50%, rgba(100,120,200,0.07) 0%, transparent 60%), linear-gradient(145deg, #f5f7ff 0%, #eff2fe 50%, #f8f5ff 100%)",
  gender: "radial-gradient(ellipse 80% 60% at 80% 20%, rgba(200,100,150,0.08) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 20% 80%, rgba(100,180,200,0.07) 0%, transparent 55%), linear-gradient(160deg, #fff8fa 0%, #f5fbff 100%)",
  photo: "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(30,30,60,0.06) 0%, transparent 70%), linear-gradient(180deg, #f8f9fc 0%, #edf0f8 100%)",
  processing: "radial-gradient(ellipse 100% 100% at 50% 50%, rgba(var(--primary-rgb,180,100,50),0.06) 0%, transparent 70%), linear-gradient(135deg, #fdf8f3 0%, #f5f8ff 50%, #fff8f5 100%)",
  results: "linear-gradient(180deg, #fdf8f3 0%, #fafafa 100%)",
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
    analyzeMutation.mutate({
      data: { imageBase64: photoBase64, gender, language }
    }, {
      onSuccess: (data) => {
        setResult(data);
        setCurrentStep("results");
      },
      onError: (error) => {
        console.error(error);
        toast({
          title: "Analysis Failed",
          description: t.error_generic,
          variant: "destructive"
        });
        setCurrentStep("photo");
      }
    });
  };

  const reset = () => {
    setGender(undefined);
    setPhotoBase64(null);
    setResult(null);
    setCurrentStep("welcome");
  };

  const currentIndex = PROGRESS_STEPS.indexOf(currentStep);

  return (
    <Shell>
      {/* ── Unique per-step background ── */}
      <div
        className="absolute inset-0 -z-10 transition-all duration-700 pointer-events-none"
        style={{ background: STEP_BG[currentStep] }}
      />

      <div className="flex-1 w-full container mx-auto px-4 py-8 md:py-12 flex flex-col items-center min-h-[calc(100vh-4rem)]">

        {currentStep !== "results" && (
          <div className="w-full max-w-md mb-10 flex items-center justify-between relative px-4">
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-0.5 bg-muted -z-10" />
            {PROGRESS_STEPS.map((s, i) => {
              const isActive = i <= currentIndex;
              const isCurrent = i === currentIndex;
              return (
                <div
                  key={s}
                  className={`w-3 h-3 rounded-full transition-all duration-500 ${
                    isCurrent ? "scale-150 bg-primary ring-4 ring-primary/20"
                    : isActive ? "bg-primary"
                    : "bg-muted-foreground/30"
                  }`}
                />
              );
            })}
          </div>
        )}

        <div className="w-full flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            {currentStep === "welcome" && (
              <WelcomeStep key="welcome" onNext={() => setCurrentStep("language")} />
            )}
            {currentStep === "language" && (
              <LanguageStep key="lang" onNext={() => setCurrentStep("gender")} />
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
