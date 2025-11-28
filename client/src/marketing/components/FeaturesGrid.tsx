import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Lock, CreditCard, Shield, Globe, Palette, Mail, Database, Bot, FolderTree, Search, Compass } from "lucide-react";
import { useTranslation } from 'react-i18next';

export function FeaturesGrid() {
  const { t } = useTranslation();

  const features = [
    {
      icon: Lock,
      title: t('landing.features.auth.title'),
      description: t('landing.features.auth.description'),
    },
    {
      icon: CreditCard,
      title: t('landing.features.billing.title'),
      description: t('landing.features.billing.description'),
    },
    {
      icon: Shield,
      title: t('landing.features.infrastructure.title'),
      description: t('landing.features.infrastructure.description'),
    },
    {
      icon: Globe,
      title: t('landing.features.i18n.title'),
      description: t('landing.features.i18n.description'),
    },
    {
      icon: Palette,
      title: t('landing.features.theme.title'),
      description: t('landing.features.theme.description'),
    },
    {
      icon: Shield,
      title: t('landing.features.admin.title'),
      description: t('landing.features.admin.description'),
    },
    {
      icon: Mail,
      title: t('landing.features.email.title'),
      description: t('landing.features.email.description'),
    },
    {
      icon: Bot,
      title: t('landing.features.ai.title'),
      description: t('landing.features.ai.description'),
    },
    {
      icon: Database,
      title: t('landing.features.database.title'),
      description: t('landing.features.database.description'),
    },
    {
      icon: FolderTree,
      title: t('landing.features.architecture.title'),
      description: t('landing.features.architecture.description'),
    },
    {
      icon: Search,
      title: t('landing.features.seo.title'),
      description: t('landing.features.seo.description'),
    },
    {
      icon: Compass,
      title: t('landing.features.onboarding.title'),
      description: t('landing.features.onboarding.description'),
    },
  ];
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl font-semibold" data-testid="text-features-title">
            {t('landing.features.headline')}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A complete foundation for your SaaS with all essential features included
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="hover-elevate"
              data-testid={`card-feature-${index}`}
            >
              <CardHeader>
                <div className="mb-4">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
