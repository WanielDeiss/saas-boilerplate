import { useTranslation } from "react-i18next";
import { SEO } from "@/shared/components/SEO";
import { LandingPageStructuredData } from "@/shared/components/StructuredData";
import { HeroSection } from "../components/Hero";
import { FeaturesGrid } from "../components/FeaturesGrid";
import { AIFirstSection } from "../components/AIFirstSection";
import { HostingSection } from "../components/HostingSection";
import { DemoFeaturesSection } from "../components/DemoFeaturesSection";
import { VideoTutorialSection } from "../components/VideoTutorialSection";
import { TechStackSection } from "../components/TechStackSection";
import { SocialProofSection } from "../components/SocialProofSection";
import { CTABanner } from "../components/CTABanner";
import { Footer } from "../components/Footer";

export default function Landing() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('landing.seo.title', 'Vibe Coding SaaS Boilerplate - Built for AI-Assisted Development')}
        description={t('landing.seo.description', 'The only SaaS boilerplate built for Vibe Coders. AI-optimized architecture (Claude, Cursor, Windsurf). Ship 5x faster with TypeScript, Stripe, authentication & AI features. CLAUDE.md & AGENTS.md included.')}
        keywords="vibe coding, ai-assisted development, saas boilerplate, claude code, cursor ai, windsurf, ai agent, typescript, react, stripe, authentication, admin panel, ai features, vite, express, postgresql, agentic coding, ai-first architecture"
        canonical="https://saasboilerplate.nocodereviews.com/"
      />
      <LandingPageStructuredData />
      <HeroSection />
      <SocialProofSection />
      <div id="features">
        <FeaturesGrid />
      </div>
      <DemoFeaturesSection />
      <AIFirstSection />
      <HostingSection />
      <VideoTutorialSection />
      <CTABanner />
      <TechStackSection />
      <Footer />
    </>
  );
}
