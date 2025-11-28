import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Check, Rocket, Server, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";

export function HostingSection() {
  const { t } = useTranslation();

  const replitFeatures = [
    t('landing.hosting.replit.feature1', 'One-click deploy - no DevOps needed'),
    t('landing.hosting.replit.feature2', 'Built-in PostgreSQL & Redis'),
    t('landing.hosting.replit.feature3', 'Auto-scaling & SSL certificates'),
    t('landing.hosting.replit.feature4', 'AI Agent collaboration built-in'),
    t('landing.hosting.replit.feature5', 'Security & monitoring included'),
  ];

  const selfHostedFeatures = [
    t('landing.hosting.selfHosted.feature1', 'Deploy anywhere: AWS, Vercel, Railway'),
    t('landing.hosting.selfHosted.feature2', 'Full control over infrastructure'),
    t('landing.hosting.selfHosted.feature3', 'Docker-ready configuration'),
    t('landing.hosting.selfHosted.feature4', 'Environment-based config'),
    t('landing.hosting.selfHosted.feature5', 'Production-ready from day one'),
  ];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">
            {t('landing.hosting.headline', 'Deploy Your Way')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('landing.hosting.subheadline', 'Start fast with Replit all-in-one hosting, or self-host for full control')}
          </p>
        </div>

        {/* Hosting Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Replit Hosting */}
          <Card className="p-8 hover-elevate relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <span className="text-xs px-2 py-1 rounded bg-primary/10 text-primary font-semibold">
                {t('landing.hosting.replit.badge', 'Recommended for Beginners')}
              </span>
            </div>

            <div className="mb-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Rocket className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-2">
                {t('landing.hosting.replit.title', 'Replit Hosting')}
              </h3>
              <p className="text-muted-foreground">
                {t('landing.hosting.replit.description', 'All-in-one platform - perfect for getting started fast')}
              </p>
            </div>

            <ul className="space-y-3 mb-6">
              {replitFeatures.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border">
              <Zap className="h-4 w-4 text-primary flex-shrink-0" />
              <p className="text-xs text-muted-foreground">
                {t('landing.hosting.replit.quickStart', 'Deploy in 60 seconds with zero configuration')}
              </p>
            </div>
          </Card>

          {/* Self-Hosted */}
          <Card className="p-8 hover-elevate">
            <div className="mb-6">
              <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center mb-4">
                <Server className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-2">
                {t('landing.hosting.selfHosted.title', 'Self-Hosted')}
              </h3>
              <p className="text-muted-foreground">
                {t('landing.hosting.selfHosted.description', 'Deploy on your infrastructure - full control & flexibility')}
              </p>
            </div>

            <ul className="space-y-3 mb-6">
              {selfHostedFeatures.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border">
              <Server className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <p className="text-xs text-muted-foreground">
                {t('landing.hosting.selfHosted.quickStart', 'Works with any Node.js hosting platform')}
              </p>
            </div>
          </Card>
        </div>

        {/* Bottom Note */}
        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            {t('landing.hosting.note', 'Switch between hosting options anytime - your code stays the same')}
          </p>
        </div>
      </div>
    </section>
  );
}
