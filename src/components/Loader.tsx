import { useState, useEffect } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";

interface LoaderProps {
  text?: string;
  size?: "sm" | "md" | "lg";
  steps?: string[];
  showSteps?: boolean;
}

const sizeMap = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" };

export const Loader = ({ text = "Analyzing...", size = "md", steps = [], showSteps = false }: LoaderProps) => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!showSteps || steps.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500);

    return () => clearInterval(interval);
  }, [steps.length, showSteps]);

  const defaultSteps = [
    "🔄 Analyzing image...",
    "🌦️ Fetching weather...",
    "📊 Calculating risk...",
  ];

  const displaySteps = steps.length > 0 ? steps : defaultSteps;
  const display = showSteps ? displaySteps : [text];

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-12">
      <Loader2 className={`${sizeMap[size]} animate-spin-slow text-primary`} />
      
      {showSteps ? (
        <div className="w-full max-w-xs space-y-3">
          {display.map((step, idx) => (
            <div key={idx} className="flex items-center gap-3 text-sm animate-fade-in">
              {idx <= currentStep ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
              ) : (
                <div className="h-5 w-5 shrink-0 rounded-full bg-muted" />
              )}
              <span className={idx <= currentStep ? "text-foreground font-medium" : "text-muted-foreground"}>
                {step}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{text}</p>
      )}
    </div>
  );
};

export default Loader;
