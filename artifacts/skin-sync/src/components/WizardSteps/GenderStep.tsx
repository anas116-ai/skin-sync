import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { User, Users } from "lucide-react";
import type { AnalyzeSkinToneBodyGender } from "@workspace/api-client-react";

interface GenderStepProps {
  gender: AnalyzeSkinToneBodyGender | undefined;
  setGender: (g: AnalyzeSkinToneBodyGender) => void;
  onNext: () => void;
  onBack: () => void;
}

export function GenderStep({ gender, setGender, onNext, onBack }: GenderStepProps) {
  const { t } = useLanguage();

  const options: { value: AnalyzeSkinToneBodyGender; label: string; icon: React.ElementType }[] = [
    { value: "female", label: t.gender_female, icon: User },
    { value: "male", label: t.gender_male, icon: User },
    { value: "other", label: t.gender_other, icon: Users },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto w-full"
    >
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">{t.step_gender}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {options.map((opt) => {
          const Icon = opt.icon;
          const isSelected = gender === opt.value;
          return (
            <Card
              key={opt.value}
              className={`p-8 cursor-pointer transition-all border-2 flex flex-col items-center justify-center gap-4 hover:shadow-md ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-transparent bg-card hover:border-primary/30"
              }`}
              onClick={() => setGender(opt.value)}
              data-testid={`gender-select-${opt.value}`}
            >
              <div className={`p-4 rounded-full ${isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                <Icon size={32} />
              </div>
              <span className="text-xl font-serif text-foreground">{opt.label}</span>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" size="lg" onClick={onBack} data-testid="button-back-gender">
          {t.back_btn}
        </Button>
        <Button 
          size="lg" 
          onClick={onNext} 
          disabled={!gender}
          className="px-8 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          data-testid="button-next-gender"
        >
          {t.continue_btn}
        </Button>
      </div>
    </motion.div>
  );
}
