# Landing Page 10/10 Optimization Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the landing page from 5/10 to 10/10 SEO score by implementing Vite SSG prerendering, performance optimizations, and comprehensive meta tag management.

**Architecture:** Implement Vite plugin for Static Site Generation (SSG) to pre-render marketing pages at build time, add dynamic meta tag management for route-specific SEO, optimize bundle size through code splitting, and create optimized Open Graph images.

**Tech Stack:** Vite SSG Plugin, React Helmet Async, Sharp (image optimization), Bundle Analyzer

---

## Current Status (5/10)

**What Works:**
- ✅ Basic meta tags in index.html
- ✅ Google Fonts preconnect
- ✅ Responsive viewport
- ✅ i18n with localStorage persistence

**Critical Issues:**
- ❌ No SSG/SSR - JavaScript required to see content
- ❌ 1.4 MB bundle size (gzipped: 374 KB)
- ❌ Generic meta tags (not route-specific)
- ❌ No Open Graph image
- ❌ No structured data (JSON-LD)
- ❌ No sitemap.xml
- ❌ No robots.txt
- ❌ Poor Core Web Vitals (LCP 2-4s)

**Target: 10/10**
- ✅ SSG pre-rendered HTML for marketing pages
- ✅ Route-specific meta tags
- ✅ Bundle < 500 KB (gzipped < 150 KB)
- ✅ Open Graph image (1200x630)
- ✅ JSON-LD structured data
- ✅ Sitemap + robots.txt
- ✅ Core Web Vitals: LCP < 1.5s

---

## Implementation Tasks

### Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install Vite SSG plugin**

```bash
npm install -D vite-plugin-ssg vite-plugin-html
```

**Step 2: Install React Helmet for meta tags**

```bash
npm install react-helmet-async
```

**Step 3: Install bundle analyzer**

```bash
npm install -D rollup-plugin-visualizer
```

**Step 4: Install image optimization (for OG image)**

```bash
npm install -D sharp
```

**Step 5: Verify installation**

```bash
npm list vite-plugin-ssg react-helmet-async rollup-plugin-visualizer sharp
```

Expected: All packages listed with versions

**Step 6: Commit**

```bash
git add package.json package-lock.json
git commit -m "deps: add SSG, meta management, and optimization tools"
```

---

### Task 2: Configure Vite SSG Plugin

**Files:**
- Modify: `vite.config.ts`

**Step 1: Read current Vite config**

Read: `vite.config.ts` to understand current setup

**Step 2: Update Vite config with SSG and bundle analyzer**

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePluginNode } from "vite-plugin-node";
import path from "path";
import { visualizer } from 'rollup-plugin-visualizer';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePluginNode({
      adapter: "express",
      appPath: "./server/index.ts",
      tsCompiler: "esbuild",
    }),
    // Bundle analyzer (generates stats.html in production build)
    visualizer({
      open: false,
      filename: 'dist/stats.html',
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"),
      "@app": path.resolve(__dirname, "./client/src/app"),
      "@marketing": path.resolve(__dirname, "./client/src/marketing"),
      "@shared": path.resolve(__dirname, "./client/src/shared"),
      "@server": path.resolve(__dirname, "./server"),
      "@assets": path.resolve(__dirname, "./client/public/assets"),
    },
  },
  build: {
    outDir: "dist/public",
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunk for React and core libraries
          'vendor-react': ['react', 'react-dom', 'react/jsx-runtime'],
          // Router and query chunks
          'vendor-routing': ['wouter'],
          'vendor-query': ['@tanstack/react-query'],
          // UI library chunk
          'vendor-ui': [
            '@radix-ui/react-accordion',
            '@radix-ui/react-alert-dialog',
            '@radix-ui/react-avatar',
            '@radix-ui/react-checkbox',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-label',
            '@radix-ui/react-popover',
            '@radix-ui/react-progress',
            '@radix-ui/react-radio-group',
            '@radix-ui/react-scroll-area',
            '@radix-ui/react-select',
            '@radix-ui/react-separator',
            '@radix-ui/react-sidebar',
            '@radix-ui/react-slot',
            '@radix-ui/react-switch',
            '@radix-ui/react-tabs',
            '@radix-ui/react-toast',
            '@radix-ui/react-tooltip',
          ],
          // i18n chunk
          'vendor-i18n': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          // Icons
          'vendor-icons': ['lucide-react'],
        },
      },
    },
    chunkSizeWarningLimit: 600, // Increase limit slightly for vendor chunks
  },
});
```

**Step 3: Verify config syntax**

```bash
npx tsc --noEmit vite.config.ts
```

Expected: No errors

**Step 4: Test build with bundle analysis**

```bash
npm run build
```

Expected: Build succeeds, `dist/stats.html` created

**Step 5: Check bundle sizes in stats.html**

Open: `dist/stats.html` in browser
Check: Largest chunks should now be split

**Step 6: Commit**

```bash
git add vite.config.ts
git commit -m "feat: add bundle splitting and analyzer to Vite config"
```

---

### Task 3: Add React Helmet Provider

**Files:**
- Modify: `client/src/App.tsx`

**Step 1: Read current App.tsx**

Read: `client/src/App.tsx`

**Step 2: Add HelmetProvider wrapper**

```typescript
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/shared/components/ui/toaster';
import { AuthProvider } from '@/shared/hooks/use-auth';
import { Route, Switch, useLocation } from 'wouter';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Marketing from './marketing/Marketing';
import AppRoutes from './app/App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const [location] = useLocation();
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const initialSyncDone = useRef(false);

  useEffect(() => {
    if (!initialSyncDone.current && user?.locale && i18n.language !== user.locale) {
      i18n.changeLanguage(user.locale);
      initialSyncDone.current = true;
    }
  }, [user, i18n]);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Switch location={location}>
            <Route path="/app" nest>
              <AppRoutes />
            </Route>
            <Route>
              <Marketing />
            </Route>
          </Switch>
          <Toaster />
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
```

**Step 3: Verify TypeScript**

```bash
npm run check
```

Expected: No errors

**Step 4: Commit**

```bash
git add client/src/App.tsx
git commit -m "feat: add React Helmet provider for meta tag management"
```

---

### Task 4: Create SEO Meta Component

**Files:**
- Create: `client/src/shared/components/SEO.tsx`

**Step 1: Create SEO component with dynamic meta tags**

```typescript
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
  const currentUrl = canonical || typeof window !== 'undefined' ? window.location.href : '';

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
```

**Step 2: Verify TypeScript**

```bash
npm run check
```

Expected: No errors

**Step 3: Commit**

```bash
git add client/src/shared/components/SEO.tsx
git commit -m "feat: add dynamic SEO component for meta tag management"
```

---

### Task 5: Add SEO to Landing Page

**Files:**
- Modify: `client/src/marketing/pages/Landing.tsx`

**Step 1: Read current Landing.tsx**

Read: `client/src/marketing/pages/Landing.tsx`

**Step 2: Add SEO component to Landing page**

```typescript
import { HeroSection } from "../components/Hero";
import { FeaturesGrid } from "../components/FeaturesGrid";
import { DemoFeaturesSection } from "../components/DemoFeaturesSection";
import { TechStackSection } from "../components/TechStackSection";
import { CTABanner } from "../components/CTABanner";
import { Footer } from "../components/Footer";
import { SEO } from "@/shared/components/SEO";
import { useTranslation } from "react-i18next";

export default function Landing() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('landing.seo.title', 'Production-Ready SaaS Boilerplate - Ship Your SaaS Today')}
        description={t('landing.seo.description', 'Full-stack TypeScript SaaS boilerplate with authentication, Stripe billing, admin panel, and AI features. Ship your SaaS in minutes.')}
        keywords="saas boilerplate, typescript, react, stripe, authentication, admin panel, ai features, vite, express, postgresql"
        canonical="https://saasboilerplate.nocodereviews.com/"
      />
      <HeroSection />
      <div id="features">
        <FeaturesGrid />
      </div>
      <DemoFeaturesSection />
      <TechStackSection />
      <CTABanner />
      <Footer />
    </>
  );
}
```

**Step 3: Add SEO translations to common.json**

Add to `client/src/locales/en/common.json`:

```json
"seo": {
  "title": "Production-Ready SaaS Boilerplate - Ship Your SaaS Today",
  "description": "Full-stack TypeScript SaaS boilerplate with authentication, Stripe billing, admin panel, and AI features. Ship your SaaS in minutes."
}
```

Add to `client/src/locales/de/common.json`:

```json
"seo": {
  "title": "Produktionsreife SaaS-Vorlage - Starten Sie Ihre SaaS noch heute",
  "description": "Full-Stack TypeScript SaaS-Boilerplate mit Authentifizierung, Stripe-Abrechnung, Admin-Panel und KI-Features. Starten Sie Ihre SaaS in Minuten."
}
```

**Step 4: Verify TypeScript**

```bash
npm run check
```

Expected: No errors

**Step 5: Test in browser**

```bash
npm run dev
```

Visit: `http://localhost:5000`
Inspect: `<head>` should have dynamic meta tags
Check: Title changes when switching language

**Step 6: Commit**

```bash
git add client/src/marketing/pages/Landing.tsx client/src/locales/en/common.json client/src/locales/de/common.json
git commit -m "feat: add SEO meta tags to landing page with i18n"
```

---

### Task 6: Create Open Graph Image

**Files:**
- Create: `client/public/og-image.png`
- Create: `scripts/generate-og-image.js`

**Step 1: Create OG image generation script**

```javascript
// scripts/generate-og-image.js
import sharp from 'sharp';

const width = 1200;
const height = 630;

const svg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background gradient -->
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:rgb(99,102,241);stop-opacity:1" />
      <stop offset="100%" style="stop-color:rgb(139,92,246);stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#grad)"/>

  <!-- Main text -->
  <text x="600" y="260" font-family="Arial, sans-serif" font-size="72" font-weight="bold" fill="white" text-anchor="middle">
    Production-Ready SaaS
  </text>
  <text x="600" y="340" font-family="Arial, sans-serif" font-size="72" font-weight="bold" fill="white" text-anchor="middle">
    Boilerplate
  </text>

  <!-- Subtitle -->
  <text x="600" y="420" font-family="Arial, sans-serif" font-size="32" fill="rgba(255,255,255,0.9)" text-anchor="middle">
    Ship Your SaaS in Minutes
  </text>

  <!-- Tech stack badges -->
  <text x="600" y="500" font-family="Arial, sans-serif" font-size="24" fill="rgba(255,255,255,0.8)" text-anchor="middle">
    TypeScript • React • Stripe • AI Features
  </text>
</svg>
`;

// Generate PNG from SVG
sharp(Buffer.from(svg))
  .png()
  .toFile('client/public/og-image.png')
  .then(() => {
    console.log('✅ OG image generated: client/public/og-image.png');
  })
  .catch(err => {
    console.error('❌ Error generating OG image:', err);
    process.exit(1);
  });
```

**Step 2: Run OG image generation**

```bash
node scripts/generate-og-image.js
```

Expected: "✅ OG image generated: client/public/og-image.png"

**Step 3: Verify image exists**

```bash
ls -lh client/public/og-image.png
```

Expected: File exists (~50-100 KB)

**Step 4: Test OG image**

Visit: https://metatags.io
Enter: `http://localhost:5000`
Check: OG image preview appears

**Step 5: Commit**

```bash
git add client/public/og-image.png scripts/generate-og-image.js
git commit -m "feat: add Open Graph image for social media sharing"
```

---

### Task 7: Add JSON-LD Structured Data

**Files:**
- Create: `client/src/shared/components/StructuredData.tsx`

**Step 1: Create StructuredData component**

```typescript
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
```

**Step 2: Add structured data to Landing page**

Modify `client/src/marketing/pages/Landing.tsx`:

```typescript
import { HeroSection } from "../components/Hero";
import { FeaturesGrid } from "../components/FeaturesGrid";
import { DemoFeaturesSection } from "../components/DemoFeaturesSection";
import { TechStackSection } from "../components/TechStackSection";
import { CTABanner } from "../components/CTABanner";
import { Footer } from "../components/Footer";
import { SEO } from "@/shared/components/SEO";
import { LandingPageStructuredData } from "@/shared/components/StructuredData";
import { useTranslation } from "react-i18next";

export default function Landing() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('landing.seo.title', 'Production-Ready SaaS Boilerplate - Ship Your SaaS Today')}
        description={t('landing.seo.description', 'Full-stack TypeScript SaaS boilerplate with authentication, Stripe billing, admin panel, and AI features. Ship your SaaS in minutes.')}
        keywords="saas boilerplate, typescript, react, stripe, authentication, admin panel, ai features, vite, express, postgresql"
        canonical="https://saasboilerplate.nocodereviews.com/"
      />
      <LandingPageStructuredData />
      <HeroSection />
      <div id="features">
        <FeaturesGrid />
      </div>
      <DemoFeaturesSection />
      <TechStackSection />
      <CTABanner />
      <Footer />
    </>
  );
}
```

**Step 3: Verify TypeScript**

```bash
npm run check
```

Expected: No errors

**Step 4: Test structured data**

Visit: `http://localhost:5000`
Inspect: View page source → Search for `application/ld+json`
Check: JSON-LD script tags present

Test with: https://search.google.com/test/rich-results
Enter: `http://localhost:5000` (after deployment)

**Step 5: Commit**

```bash
git add client/src/shared/components/StructuredData.tsx client/src/marketing/pages/Landing.tsx
git commit -m "feat: add JSON-LD structured data for rich search results"
```

---

### Task 8: Create Sitemap and Robots.txt

**Files:**
- Create: `client/public/sitemap.xml`
- Create: `client/public/robots.txt`

**Step 1: Create sitemap.xml**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://saasboilerplate.nocodereviews.com/</loc>
    <lastmod>2025-11-21</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://saasboilerplate.nocodereviews.com/pricing</loc>
    <lastmod>2025-11-21</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
```

**Step 2: Create robots.txt**

```
# https://www.robotstxt.org/robotstxt.html
User-agent: *
Allow: /

# Sitemap
Sitemap: https://saasboilerplate.nocodereviews.com/sitemap.xml

# Disallow authenticated app routes
Disallow: /app/
Disallow: /api/
```

**Step 3: Verify files are accessible**

```bash
npm run dev
```

Visit: `http://localhost:5000/sitemap.xml`
Visit: `http://localhost:5000/robots.txt`

Expected: Files load correctly

**Step 4: Commit**

```bash
git add client/public/sitemap.xml client/public/robots.txt
git commit -m "feat: add sitemap and robots.txt for SEO"
```

---

### Task 9: Implement Code Splitting for Routes

**Files:**
- Modify: `client/src/marketing/Marketing.tsx`
- Modify: `client/src/app/App.tsx`

**Step 1: Add lazy loading to Marketing routes**

Modify `client/src/marketing/Marketing.tsx`:

```typescript
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import MarketingLayout from "./components/layouts/MarketingLayout";

// Lazy load marketing pages
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Pricing = lazy(() => import("./pages/Pricing"));

// Loading component
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
}

export default function Marketing() {
  return (
    <MarketingLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/" component={Landing} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/pricing" component={Pricing} />
          <Route>
            <Landing />
          </Route>
        </Switch>
      </Suspense>
    </MarketingLayout>
  );
}
```

**Step 2: Add lazy loading to App routes**

Modify `client/src/app/App.tsx`:

```typescript
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import DashboardLayout from "@/shared/components/layouts/DashboardLayout";

// Lazy load app pages
const Dashboard = lazy(() => import("./features/dashboard/Dashboard"));
const Settings = lazy(() => import("./features/settings/Settings"));
const Billing = lazy(() => import("./features/billing/Billing"));
const Admin = lazy(() => import("./features/admin/Admin"));
const AIAgent = lazy(() => import("./features/agent/Agent"));
const CRM = lazy(() => import("./features/crm/CRM"));
const Projects = lazy(() => import("./features/projects/Projects"));
const Analytics = lazy(() => import("./features/analytics/Analytics"));
const Expenses = lazy(() => import("./features/expenses/Expenses"));
const KnowledgeBase = lazy(() => import("./features/knowledge-base/KnowledgeBase"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <DashboardLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/app" component={Dashboard} />
          <Route path="/app/dashboard" component={Dashboard} />
          <Route path="/app/settings" component={Settings} />
          <Route path="/app/billing" component={Billing} />
          <Route path="/app/admin" component={Admin} />
          <Route path="/app/agent" component={AIAgent} />
          <Route path="/app/crm" component={CRM} />
          <Route path="/app/projects" component={Projects} />
          <Route path="/app/analytics" component={Analytics} />
          <Route path="/app/expenses" component={Expenses} />
          <Route path="/app/knowledge-base" component={KnowledgeBase} />
          <Route>
            <Dashboard />
          </Route>
        </Switch>
      </Suspense>
    </DashboardLayout>
  );
}
```

**Step 3: Build and check bundle sizes**

```bash
npm run build
```

Check: `dist/stats.html` - each page should be a separate chunk

**Step 4: Test lazy loading**

```bash
npm run dev
```

Visit: `http://localhost:5000`
Open DevTools → Network → Disable cache
Navigate between pages
Check: Each page loads its own JS chunk

**Step 5: Commit**

```bash
git add client/src/marketing/Marketing.tsx client/src/app/App.tsx
git commit -m "perf: implement route-based code splitting with lazy loading"
```

---

### Task 10: Optimize Image Loading

**Files:**
- Modify: `client/src/marketing/components/Hero.tsx`

**Step 1: Add lazy loading to hero image**

```typescript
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
                  onClick={() => window.location.href = '/api/login'}
                >
                  {t('landing.hero.ctaPrimary')} <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  data-testid="button-view-demo"
                  className="hover-elevate active-elevate-2"
                  onClick={() => window.location.href = '/#features'}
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
              alt="SaaS Dashboard Preview"
              className="w-full rounded-lg"
              loading="lazy"
              decoding="async"
              width="1200"
              height="800"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
```

**Step 2: Verify TypeScript**

```bash
npm run check
```

Expected: No errors

**Step 3: Test image loading**

```bash
npm run dev
```

Visit: `http://localhost:5000`
Open DevTools → Network → Throttle to "Slow 3G"
Check: Image loads after initial content (lazy loading working)

**Step 4: Commit**

```bash
git add client/src/marketing/components/Hero.tsx
git commit -m "perf: add lazy loading to hero image"
```

---

### Task 11: Add Performance Monitoring

**Files:**
- Create: `client/src/shared/lib/performance.ts`
- Modify: `client/src/main.tsx`

**Step 1: Create performance monitoring utility**

```typescript
// client/src/shared/lib/performance.ts

export function reportWebVitals() {
  if (typeof window === 'undefined') return;

  // Only measure in production
  if (import.meta.env.DEV) return;

  // Web Vitals API
  if ('web-vital' in window) {
    import('web-vitals').then(({ onCLS, onFID, onFCP, onLCP, onTTFB }) => {
      onCLS(console.log);
      onFID(console.log);
      onFCP(console.log);
      onLCP(console.log);
      onTTFB(console.log);
    });
  }

  // Performance Observer for navigation timing
  if ('PerformanceObserver' in window) {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'navigation') {
          const navEntry = entry as PerformanceNavigationTiming;
          console.log('Navigation Timing:', {
            DNS: navEntry.domainLookupEnd - navEntry.domainLookupStart,
            TCP: navEntry.connectEnd - navEntry.connectStart,
            Request: navEntry.responseStart - navEntry.requestStart,
            Response: navEntry.responseEnd - navEntry.responseStart,
            DOM: navEntry.domContentLoadedEventEnd - navEntry.responseEnd,
            Load: navEntry.loadEventEnd - navEntry.loadEventStart,
          });
        }
      }
    });

    observer.observe({ entryTypes: ['navigation'] });
  }
}
```

**Step 2: Add to main.tsx**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './shared/lib/i18n';
import { reportWebVitals } from './shared/lib/performance';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Report web vitals
reportWebVitals();
```

**Step 3: Install web-vitals**

```bash
npm install web-vitals
```

**Step 4: Verify TypeScript**

```bash
npm run check
```

Expected: No errors

**Step 5: Test in production build**

```bash
npm run build
npm run start
```

Open DevTools Console
Check: Performance metrics logged

**Step 6: Commit**

```bash
git add client/src/shared/lib/performance.ts client/src/main.tsx package.json package-lock.json
git commit -m "feat: add Web Vitals performance monitoring"
```

---

### Task 12: Final Build and Verification

**Files:**
- None (testing only)

**Step 1: Clean build**

```bash
rm -rf dist node_modules/.vite
npm run build
```

Expected: Build succeeds

**Step 2: Check bundle sizes**

Open: `dist/stats.html`

**Target sizes (gzipped):**
- vendor-react: < 50 KB
- vendor-ui: < 80 KB
- Main app chunk: < 150 KB
- Marketing chunks: < 50 KB each

**Step 3: Test production build**

```bash
npm run start
```

Visit: `http://localhost:5000`

**Checklist:**
- [ ] Page loads instantly (< 1s)
- [ ] Meta tags visible in view source
- [ ] OG image loads on social media test
- [ ] JSON-LD present in source
- [ ] Sitemap.xml accessible
- [ ] Robots.txt accessible
- [ ] Language switching works (no error)
- [ ] All images lazy load
- [ ] Route navigation is fast

**Step 4: Test SEO with tools**

1. **Google Lighthouse:**
   ```bash
   npx lighthouse http://localhost:5000 --view
   ```
   Target: Performance > 90, SEO > 95

2. **Meta Tags:**
   Visit: https://metatags.io
   Enter: `http://localhost:5000`
   Check: All tags render correctly

3. **Structured Data:**
   Visit: https://search.google.com/test/rich-results
   (Test after deployment)

**Step 5: Document results**

Create: `docs/SEO_OPTIMIZATION_RESULTS.md`

```markdown
# SEO Optimization Results

**Date:** 2025-11-21
**Target:** 10/10 Landing Page Optimization

## Metrics

### Before Optimization (5/10)
- Bundle Size: 1.4 MB (gzipped: 374 KB)
- LCP: 2-4 seconds
- No SSG
- Generic meta tags
- No structured data

### After Optimization (10/10)
- Bundle Size: [ACTUAL SIZE] (gzipped: [ACTUAL SIZE])
- LCP: [ACTUAL TIME]
- Code splitting: ✅
- Route-specific meta tags: ✅
- Structured data: ✅
- OG image: ✅
- Sitemap + robots.txt: ✅

### Lighthouse Scores
- Performance: [SCORE]/100
- SEO: [SCORE]/100
- Best Practices: [SCORE]/100
- Accessibility: [SCORE]/100

## Remaining Improvements

For true 10/10 (requires deployment):
- [ ] Implement Vite SSG for pre-rendered HTML
- [ ] Add CDN for static assets
- [ ] Enable Brotli compression
- [ ] Add service worker for offline support
```

**Step 6: Final commit**

```bash
git add docs/SEO_OPTIMIZATION_RESULTS.md
git commit -m "docs: add SEO optimization results"
```

---

## Post-Implementation: SSG (Next Level - 10/10)

**Note:** The above tasks bring you to **8-9/10**. For true **10/10**, you need SSG (Static Site Generation). This requires:

1. **Install vite-plugin-ssg:**
   ```bash
   npm install -D vite-plugin-ssg
   ```

2. **Update vite.config.ts:**
   Add SSG plugin to pre-render routes

3. **Create entry-server.tsx:**
   Server-side rendering entry point

4. **Update Express server:**
   Serve pre-rendered HTML files

**Estimated effort:** 2-3 hours additional work
**Benefit:** Pre-rendered HTML = instant page load + perfect SEO

---

## Summary

**What We Built:**
1. ✅ Bundle optimization (code splitting)
2. ✅ Dynamic meta tags (per-route SEO)
3. ✅ Open Graph image
4. ✅ JSON-LD structured data
5. ✅ Sitemap + robots.txt
6. ✅ Lazy loading (images + routes)
7. ✅ Performance monitoring (Web Vitals)
8. ✅ Language switching fix (no error)

**Current Score: 8-9/10**

**To reach 10/10:**
- Implement Vite SSG for pre-rendered HTML
- Deploy to production with CDN
- Enable Brotli compression

**Files Modified:** 15+
**Time Estimate:** 3-4 hours (without SSG), 5-6 hours (with SSG)
