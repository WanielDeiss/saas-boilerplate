import { useState, useEffect, useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { useCompleteProductTour } from "@/shared/hooks/use-onboarding";
import { useToast } from "@/shared/hooks/use-toast";
import { X } from "lucide-react";

interface TourStep {
  target: string; // CSS selector
  title: string;
  description: string;
  placement?: "top" | "bottom" | "left" | "right";
}

const tourSteps: TourStep[] = [
  {
    target: '[data-tour="dashboard"]',
    title: "Welcome to your Dashboard",
    description: "This is your main dashboard where you can see an overview of your account and activity.",
    placement: "bottom",
  },
  {
    target: '[data-tour="sidebar-navigation"]',
    title: "Navigation",
    description: "Use the sidebar to navigate between different sections of the app.",
    placement: "right",
  },
  {
    target: '[data-tour="user-menu"]',
    title: "Your Account",
    description: "Access your profile settings, subscription, and logout from here.",
    placement: "top",
  },
  {
    target: '[data-tour="support-chat"]',
    title: "Need Help?",
    description: "Click here to chat with our support team. We're here to help!",
    placement: "left",
  },
];

interface ProductTourProps {
  isActive: boolean;
  onComplete: () => void;
}

interface ElementRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function ProductTour({ isActive, onComplete }: ProductTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<ElementRect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ top: number; left: number } | null>(null);
  const completeProductTour = useCompleteProductTour();
  const { toast } = useToast();
  const targetElementRef = useRef<HTMLElement | null>(null);

  const step = tourSteps[currentStep];
  const isLastStep = currentStep === tourSteps.length - 1;

  useEffect(() => {
    if (!isActive) return;

    const updatePosition = () => {
      const element = document.querySelector(step.target) as HTMLElement;
      if (!element) return;

      targetElementRef.current = element;
      const rect = element.getBoundingClientRect();

      setTargetRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });

      // Calculate tooltip position based on placement
      const padding = 20;
      const tooltipWidth = 320;
      const tooltipHeight = 200; // Approximate

      let top = 0;
      let left = 0;

      switch (step.placement) {
        case "top":
          top = rect.top - tooltipHeight - padding;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
          break;
        case "bottom":
          top = rect.bottom + padding;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
          break;
        case "left":
          top = rect.top + rect.height / 2 - tooltipHeight / 2;
          left = rect.left - tooltipWidth - padding;
          break;
        case "right":
          top = rect.top + rect.height / 2 - tooltipHeight / 2;
          left = rect.right + padding;
          break;
        default:
          top = rect.bottom + padding;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
      }

      // Keep tooltip within viewport bounds
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (left < padding) left = padding;
      if (left + tooltipWidth > viewportWidth - padding) {
        left = viewportWidth - tooltipWidth - padding;
      }
      if (top < padding) top = padding;
      if (top + tooltipHeight > viewportHeight - padding) {
        top = viewportHeight - tooltipHeight - padding;
      }

      setTooltipPosition({ top, left });

      // Scroll element into view if needed
      const elementCenter = rect.top + rect.height / 2;
      const viewportCenter = viewportHeight / 2;

      if (elementCenter < 100 || elementCenter > viewportHeight - 100) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [currentStep, isActive, step.target, step.placement]);

  if (!isActive || !targetRect || !tooltipPosition) return null;

  const handleNext = () => {
    if (isLastStep) {
      handleComplete();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    try {
      await completeProductTour.mutateAsync();
      toast({
        title: "Tour Complete!",
        description: "You're all set. Enjoy exploring the platform!",
      });
      onComplete();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete tour. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSkip = async () => {
    try {
      await completeProductTour.mutateAsync();
      toast({
        title: "Tour skipped",
        description: "You can always explore on your own!",
      });
      onComplete();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to skip tour. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      {/* Backdrop overlay with spotlight cutout */}
      <div
        className="fixed inset-0 z-[999] pointer-events-none"
        style={{
          background: `rgba(0, 0, 0, 0.5)`,
          maskImage: `
            radial-gradient(
              ellipse at ${targetRect.left + targetRect.width / 2}px ${targetRect.top + targetRect.height / 2}px,
              transparent ${Math.max(targetRect.width, targetRect.height) / 2 + 10}px,
              black ${Math.max(targetRect.width, targetRect.height) / 2 + 20}px
            )
          `,
          WebkitMaskImage: `
            radial-gradient(
              ellipse at ${targetRect.left + targetRect.width / 2}px ${targetRect.top + targetRect.height / 2}px,
              transparent ${Math.max(targetRect.width, targetRect.height) / 2 + 10}px,
              black ${Math.max(targetRect.width, targetRect.height) / 2 + 20}px
            )
          `,
        }}
      />

      {/* Highlight border around target element */}
      <div
        className="fixed z-[1000] border-4 border-primary rounded-lg pointer-events-none animate-pulse"
        style={{
          top: targetRect.top - 4,
          left: targetRect.left - 4,
          width: targetRect.width + 8,
          height: targetRect.height + 8,
          boxShadow: "0 0 0 4px rgba(var(--primary), 0.1)",
        }}
      />

      {/* Tour tooltip */}
      <Card
        className="fixed z-[1001] shadow-2xl"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          width: 320,
          maxWidth: "calc(100vw - 40px)",
        }}
      >
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-lg">{step.title}</h4>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 -mr-2"
                  onClick={handleSkip}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                Step {currentStep + 1} of {tourSteps.length}
              </span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {step.description}
          </p>

          <div className="flex justify-between items-center pt-2 border-t">
            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button variant="outline" size="sm" onClick={handleBack}>
                  Back
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleSkip}>
                Skip
              </Button>
            </div>
            <Button
              size="sm"
              onClick={handleNext}
              disabled={completeProductTour.isPending}
            >
              {isLastStep ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
}
