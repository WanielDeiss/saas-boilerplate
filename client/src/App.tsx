// Reference: blueprint:javascript_log_in_with_replit
import { queryClient } from "@/shared/lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/shared/components/ui/toaster";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { useAuth } from "@/shared/hooks/use-auth";
import { useAppTheme } from "@/shared/hooks/use-app-theme";
import { useOnboardingStatus } from "@/shared/hooks/use-onboarding";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import AppRouter from "./app/App";
import MarketingRouter from "./marketing/Marketing";
import { OnboardingModal } from "@/shared/components/onboarding/OnboardingModal";
import { ProductTour } from "@/shared/components/onboarding/ProductTour";
import { HelmetProvider } from 'react-helmet-async';

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { i18n } = useTranslation();
  const initialSyncDone = useRef(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showProductTour, setShowProductTour] = useState(false);

  // Load app-wide theme configuration
  const { userToggleEnabled } = useAppTheme();

  // Fetch onboarding status
  const { data: onboardingStatus } = useOnboardingStatus();

  // Sync language with user's saved preference ONLY on initial load
  useEffect(() => {
    if (!initialSyncDone.current && user?.locale && i18n.language !== user.locale) {
      i18n.changeLanguage(user.locale);
      initialSyncDone.current = true;
    }
  }, [user?.locale, i18n]);

  // Check if user needs to see onboarding or product tour
  useEffect(() => {
    if (!isAuthenticated || !onboardingStatus) return;

    const shouldShowOnboarding =
      !onboardingStatus.completed && !onboardingStatus.skipped;
    const shouldShowTour =
      onboardingStatus.completed && !onboardingStatus.productTourCompleted;

    setShowOnboarding(shouldShowOnboarding);
    setShowProductTour(shouldShowTour);
  }, [isAuthenticated, onboardingStatus]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Authenticated: Show App
  if (isAuthenticated) {
    return (
      <>
        <AppRouter />
        <OnboardingModal
          open={showOnboarding}
          onOpenChange={(open) => {
            if (!open) {
              setShowOnboarding(false);
            }
          }}
        />
        {!showOnboarding && (
          <ProductTour
            isActive={showProductTour}
            onComplete={() => setShowProductTour(false)}
          />
        )}
      </>
    );
  }

  // Public: Show Marketing
  return <MarketingRouter />;
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
