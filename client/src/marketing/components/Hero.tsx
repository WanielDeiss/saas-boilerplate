import { Button } from "@/shared/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroImage from "@assets/generated_images/SaaS_dashboard_hero_image_ab612724.png";
import { useTranslation } from 'react-i18next';

export function HeroSection() {
  const { t } = useTranslation();
  return (
    <section className="relative min-h-[600px] flex items-center">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <h1 className="text-5xl font-bold leading-tight" data-testid="text-hero-title">
              {t('landing.hero.headline')}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-hero-subtitle">
              {t('landing.hero.subheadline')}
            </p>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  data-testid="button-get-started"
                  className="hover-elevate active-elevate-2"
                  onClick={() => window.location.href = '/register'}
                >
                  {t('landing.hero.ctaPrimary')} <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  data-testid="button-view-demo"
                  className="hover-elevate active-elevate-2"
                  onClick={() => {
                    const featuresSection = document.getElementById('features');
                    if (featuresSection) {
                      featuresSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                >
                  {t('landing.hero.ctaSecondary')}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {t('landing.hero.noCredit')}
              </p>
            </div>
          </div>
          <div className="relative">
            <img
              src={heroImage}
              alt="SaaS Dashboard"
              className="w-full rounded-lg"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
