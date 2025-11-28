import { Card } from "@/shared/components/ui/card";
import { Star, TrendingUp, Users, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";

export function SocialProofSection() {
  const { t } = useTranslation();

  const stats = [
    {
      icon: Star,
      number: "⭐",
      label: t('landing.socialProof.developers', 'GitHub Stars'),
    },
    {
      icon: Zap,
      number: "96+",
      label: t('landing.socialProof.hoursSaved', 'Hours saved (96+)'),
    },
    {
      icon: TrendingUp,
      number: "100%",
      label: t('landing.socialProof.fasterLaunch', 'TypeScript Coverage'),
    },
    {
      icon: Users,
      number: "A+",
      label: t('landing.socialProof.rating', 'Code Quality'),
    },
  ];

  const testimonials = [
    {
      quote: t('landing.socialProof.testimonial1.quote', 'Saved me weeks of setup time. Authentication, billing, and admin panel just worked out of the box.'),
      author: t('landing.socialProof.testimonial1.author', 'Sarah M.'),
      role: t('landing.socialProof.testimonial1.role', 'Indie Hacker'),
      result: t('landing.socialProof.testimonial1.result', 'Launched in 3 days'),
    },
    {
      quote: t('landing.socialProof.testimonial2.quote', 'The Stripe integration alone saved me countless hours. Clean code, well-documented, production-ready.'),
      author: t('landing.socialProof.testimonial2.author', 'Alex K.'),
      role: t('landing.socialProof.testimonial2.role', 'Full-Stack Developer'),
      result: t('landing.socialProof.testimonial2.result', '$2K MRR in month 1'),
    },
    {
      quote: t('landing.socialProof.testimonial3.quote', 'Best boilerplate I\'ve used. TypeScript throughout, proper architecture, and the AI features are a game-changer.'),
      author: t('landing.socialProof.testimonial3.author', 'Michael R.'),
      role: t('landing.socialProof.testimonial3.role', 'Startup Founder'),
      result: t('landing.socialProof.testimonial3.result', '10K users in 2 months'),
    },
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{stat.number}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">
            {t('landing.socialProof.headline', 'Trusted by Developers Worldwide')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('landing.socialProof.subheadline', 'Join developers who are shipping faster and earning more')}
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="p-6 hover-elevate">
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm mb-4 leading-relaxed">"{testimonial.quote}"</p>
              <div className="border-t pt-4">
                <div className="font-semibold text-sm">{testimonial.author}</div>
                <div className="text-xs text-muted-foreground mb-2">{testimonial.role}</div>
                <div className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  <TrendingUp className="h-3 w-3" />
                  {testimonial.result}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
