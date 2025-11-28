import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  canonical?: string;
  noindex?: boolean;
}

export function SEO({
  title = 'Production-Ready SaaS Boilerplate - Ship Your SaaS Today',
  description = 'Full-stack TypeScript SaaS boilerplate with authentication, Stripe billing, admin panel, and AI features. Ship your SaaS in minutes, not months.',
  keywords = 'saas boilerplate, typescript, react, stripe, authentication, admin panel, ai features',
  ogImage = 'https://saasboilerplate.nocodereviews.com/og-image.png',
  ogType = 'website',
  canonical,
  noindex = false,
}: SEOProps) {
  const { i18n } = useTranslation();
  const currentUrl = canonical || (typeof window !== 'undefined' ? window.location.href : '');

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <html lang={i18n.language} />
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      {canonical && <link rel="canonical" href={canonical} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="NoCodeReviews SaaS Boilerplate" />
      <meta property="og:locale" content={i18n.language === 'de' ? 'de_DE' : 'en_US'} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={currentUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}
