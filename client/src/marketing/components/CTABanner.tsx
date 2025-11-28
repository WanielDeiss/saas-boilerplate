import { Button } from "@/shared/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export function CTABanner() {
  const { t } = useTranslation();

  return (
    <section className="py-16 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 max-w-4xl text-center space-y-6">
        <h2 className="text-3xl font-bold" data-testid="text-cta-title">
          {t('landing.cta.headline')}
        </h2>
        <p className="text-lg opacity-90 max-w-2xl mx-auto" data-testid="text-cta-subtitle">
          {t('landing.cta.subheadline')}
        </p>
        <Button
          size="lg"
          variant="secondary"
          data-testid="button-cta-start"
          className="hover-elevate active-elevate-2"
          onClick={() => window.location.href = '/register'}
        >
          {t('landing.cta.button')} <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
        <p className="text-sm opacity-75">
          {t('landing.cta.assurance')}
        </p>
      </div>
    </section>
  );
}
