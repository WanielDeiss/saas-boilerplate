import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Play, Youtube, Bell } from "lucide-react";
import { useTranslation } from "react-i18next";

export function VideoTutorialSection() {
  const { t } = useTranslation();

  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            <Play className="h-4 w-4" />
            {t('landing.videoTutorial.badge', 'Coming Soon')}
          </div>
          <h2 className="text-3xl font-bold mb-4">
            {t('landing.videoTutorial.headline', 'Comprehensive Video Tutorial')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('landing.videoTutorial.subheadline', 'Learn how to build, customize, and deploy your SaaS in record time')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Video Placeholder */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <div className="aspect-video flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
                  <Play className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-semibold mb-2">
                    {t('landing.videoTutorial.placeholder.title', 'Full Tutorial Coming Soon')}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('landing.videoTutorial.placeholder.description', 'Step-by-step guide to master this boilerplate')}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Instructor Info */}
          <Card className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <img
                src="https://nocodereviews.com/assets/nocodereviews_marcus_burk_1757531834952-8H34DURi.png"
                alt="Marcus Burk"
                className="w-20 h-20 rounded-full object-cover"
              />
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-1">Marcus Burk</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  {t('landing.videoTutorial.instructor.title', 'Building with AI')}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Youtube className="h-3 w-3" />
                    160K+ Views
                  </span>
                  <span>•</span>
                  <span>10+ Jahre SaaS Erfahrung</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <p className="text-sm leading-relaxed">
                {t('landing.videoTutorial.instructor.bio', 'Nach 10+ Jahren in Web-Agenturen und SaaS zeige ich dir, wie du mit AI als Partner professionelle Software entwickelst - keine Demo-Projekte, sondern echte Produkte.')}
              </p>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="font-semibold text-primary">10+</div>
                  <div className="text-xs text-muted-foreground">
                    {t('landing.videoTutorial.instructor.stat1', 'Years Experience')}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="font-semibold text-primary">160K+</div>
                  <div className="text-xs text-muted-foreground">
                    {t('landing.videoTutorial.instructor.stat2', 'YouTube Views')}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                variant="default"
                size="lg"
                className="w-full"
                onClick={() => window.open('https://www.youtube.com/@marcus_burk', '_blank')}
              >
                <Youtube className="mr-2 h-5 w-5" />
                {t('landing.videoTutorial.cta.youtube', 'Visit YouTube Channel')}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => window.open('https://nocodereviews.com', '_blank')}
              >
                <Bell className="mr-2 h-5 w-5" />
                {t('landing.videoTutorial.cta.notify', 'Get Notified When Ready')}
              </Button>
            </div>
          </Card>
        </div>

        {/* What You'll Learn */}
        <div className="mt-12">
          <h3 className="text-xl font-semibold text-center mb-6">
            {t('landing.videoTutorial.topics.headline', 'What You\'ll Learn')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-lg bg-muted/30 border text-center">
              <div className="text-4xl mb-2">🚀</div>
              <div className="font-semibold text-sm mb-1">
                {t('landing.videoTutorial.topics.setup', 'Quick Setup & Deployment')}
              </div>
              <div className="text-xs text-muted-foreground">
                {t('landing.videoTutorial.topics.setupDesc', 'From zero to production in 60 seconds')}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted/30 border text-center">
              <div className="text-4xl mb-2">🤖</div>
              <div className="font-semibold text-sm mb-1">
                {t('landing.videoTutorial.topics.ai', 'AI-Assisted Development')}
              </div>
              <div className="text-xs text-muted-foreground">
                {t('landing.videoTutorial.topics.aiDesc', 'Code 5x faster with Claude & Cursor')}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted/30 border text-center">
              <div className="text-4xl mb-2">💰</div>
              <div className="font-semibold text-sm mb-1">
                {t('landing.videoTutorial.topics.monetization', 'Stripe & Monetization')}
              </div>
              <div className="text-xs text-muted-foreground">
                {t('landing.videoTutorial.topics.monetizationDesc', 'Start earning from day one')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
