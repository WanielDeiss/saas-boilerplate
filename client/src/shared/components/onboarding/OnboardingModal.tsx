import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { Switch } from "@/shared/components/ui/switch";
import { Progress } from "@/shared/components/ui/progress";
import {
  useUpdateOnboardingData,
  useCompleteOnboarding,
  useSkipOnboarding,
  type UpdateOnboardingData,
} from "@/shared/hooks/use-onboarding";
import { useAuth } from "@/shared/hooks/use-auth";
import { useToast } from "@/shared/hooks/use-toast";

interface OnboardingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OnboardingModal({ open, onOpenChange }: OnboardingModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<UpdateOnboardingData>({
    useCase: "",
    companyName: "",
    teamSize: "",
    notificationsEnabled: true,
  });

  const { user } = useAuth();
  const { toast } = useToast();
  const updateData = useUpdateOnboardingData();
  const completeOnboarding = useCompleteOnboarding();
  const skipOnboarding = useSkipOnboarding();

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const handleNext = async () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Final step - save data and complete onboarding
      try {
        await updateData.mutateAsync(formData);
        await completeOnboarding.mutateAsync();
        toast({
          title: "Welcome aboard!",
          description: "Your onboarding is complete. Let's get started!",
        });
        onOpenChange(false);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to complete onboarding. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleSkip = async () => {
    try {
      await skipOnboarding.mutateAsync();
      toast({
        title: "Onboarding skipped",
        description: "You can restart the onboarding from Settings anytime.",
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to skip onboarding. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return true; // Welcome step, no validation needed
      case 2:
        return formData.useCase && formData.useCase.length > 0;
      case 3:
        return formData.companyName && formData.teamSize;
      case 4:
        return true; // Preferences step, no validation needed
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-semibold">
                Welcome{user?.firstName ? `, ${user.firstName}` : ""}!
              </h3>
              <p className="text-muted-foreground">
                Let's take a moment to set up your profile and personalize your experience.
                This will only take a minute.
              </p>
            </div>
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div className="text-sm">
                  <p className="font-medium">Why complete onboarding?</p>
                  <ul className="mt-2 space-y-1 text-muted-foreground">
                    <li>Get personalized recommendations</li>
                    <li>Access features tailored to your needs</li>
                    <li>Receive relevant notifications</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Tell us about yourself</h3>
              <p className="text-sm text-muted-foreground">
                How do you plan to use our platform?
              </p>
            </div>
            <div className="space-y-4">
              <Label htmlFor="useCase">What's your primary use case?</Label>
              <RadioGroup
                value={formData.useCase}
                onValueChange={(value) =>
                  setFormData({ ...formData, useCase: value })
                }
              >
                <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="developer" id="developer" />
                  <Label htmlFor="developer" className="cursor-pointer flex-1">
                    <div className="font-medium">Developer</div>
                    <div className="text-sm text-muted-foreground">
                      Building and integrating applications
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="business" id="business" />
                  <Label htmlFor="business" className="cursor-pointer flex-1">
                    <div className="font-medium">Business Professional</div>
                    <div className="text-sm text-muted-foreground">
                      Managing projects and teams
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="personal" id="personal" />
                  <Label htmlFor="personal" className="cursor-pointer flex-1">
                    <div className="font-medium">Personal Use</div>
                    <div className="text-sm text-muted-foreground">
                      Exploring for personal projects
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="other" id="other" />
                  <Label htmlFor="other" className="cursor-pointer flex-1">
                    <div className="font-medium">Other</div>
                    <div className="text-sm text-muted-foreground">
                      Something else entirely
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Company Information</h3>
              <p className="text-sm text-muted-foreground">
                Help us understand your organization better.
              </p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  placeholder="Acme Inc."
                  value={formData.companyName || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teamSize">Team Size</Label>
                <RadioGroup
                  value={formData.teamSize}
                  onValueChange={(value) =>
                    setFormData({ ...formData, teamSize: value })
                  }
                >
                  <div className="flex items-center space-x-3 border rounded-lg p-3">
                    <RadioGroupItem value="1" id="team-1" />
                    <Label htmlFor="team-1" className="cursor-pointer">
                      Just me
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 border rounded-lg p-3">
                    <RadioGroupItem value="2-10" id="team-2-10" />
                    <Label htmlFor="team-2-10" className="cursor-pointer">
                      2-10 people
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 border rounded-lg p-3">
                    <RadioGroupItem value="11-50" id="team-11-50" />
                    <Label htmlFor="team-11-50" className="cursor-pointer">
                      11-50 people
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 border rounded-lg p-3">
                    <RadioGroupItem value="51-200" id="team-51-200" />
                    <Label htmlFor="team-51-200" className="cursor-pointer">
                      51-200 people
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 border rounded-lg p-3">
                    <RadioGroupItem value="200+" id="team-200plus" />
                    <Label htmlFor="team-200plus" className="cursor-pointer">
                      200+ people
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Preferences</h3>
              <p className="text-sm text-muted-foreground">
                Customize your notification settings.
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between border rounded-lg p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications" className="text-base">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Receive updates about your account and important features
                  </p>
                </div>
                <Switch
                  id="notifications"
                  checked={formData.notificationsEnabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, notificationsEnabled: checked })
                  }
                />
              </div>
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="text-sm">
                  You can always change these settings later in your account preferences.
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="sr-only">Getting Started</DialogTitle>
          <DialogDescription className="sr-only">
            Complete your profile setup
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>
                Step {step} of {totalSteps}
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step content */}
          <div className="py-4">{renderStep()}</div>

          {/* Navigation buttons */}
          <div className="flex justify-between pt-4 border-t">
            <div>
              {step === 1 ? (
                <Button variant="ghost" onClick={handleSkip}>
                  Skip for now
                </Button>
              ) : (
                <Button variant="ghost" onClick={handleBack}>
                  Back
                </Button>
              )}
            </div>
            <Button
              onClick={handleNext}
              disabled={!isStepValid() || updateData.isPending || completeOnboarding.isPending}
            >
              {step === totalSteps ? "Complete" : "Next"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
