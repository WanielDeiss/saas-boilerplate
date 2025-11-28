import { Helmet } from 'react-helmet-async';

interface StructuredDataProps {
  type: 'SoftwareApplication' | 'WebSite' | 'Organization';
  data: Record<string, any>;
}

export function StructuredData({ type, data }: StructuredDataProps) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': type,
    ...data,
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
}

// Predefined structured data for landing page
export function LandingPageStructuredData() {
  return (
    <>
      <StructuredData
        type="SoftwareApplication"
        data={{
          name: 'NoCodeReviews SaaS Boilerplate',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Web',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          description: 'Production-ready SaaS boilerplate with TypeScript, React, Stripe billing, and AI features',
          featureList: [
            'Authentication (Replit Auth, Email/Password)',
            'Stripe Billing Integration',
            'Admin Dashboard',
            'AI Support Chat',
            'Kanban Board',
            'Multi-language Support (i18n)',
          ],
          screenshot: 'https://saasboilerplate.nocodereviews.com/og-image.png',
        }}
      />
      <StructuredData
        type="WebSite"
        data={{
          url: 'https://saasboilerplate.nocodereviews.com',
          name: 'NoCodeReviews SaaS Boilerplate',
          description: 'Ship your SaaS today with our production-ready boilerplate',
          publisher: {
            '@type': 'Organization',
            name: 'NoCodeReviews',
          },
        }}
      />
    </>
  );
}
