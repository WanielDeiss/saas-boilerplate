import { useTranslation } from "react-i18next";
import { SEO } from "@/shared/components/SEO";

export default function Privacy() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('legal.privacy.title')}
        description={t('legal.privacy.description')}
        noindex={true}
      />
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">
          {t('legal.privacy.heading')}
        </h1>

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section1.title')}
            </h2>
            <h3 className="text-xl font-semibold mb-3">
              {t('legal.privacy.section1.subtitle')}
            </h3>
            <p className="mb-4">
              {t('legal.privacy.section1.text')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section2.title')}
            </h2>
            <h3 className="text-xl font-semibold mb-3">
              {t('legal.privacy.section2.q1.question')}
            </h3>
            <p className="mb-4">
              {t('legal.privacy.section2.q1.answer')}
            </p>

            <h3 className="text-xl font-semibold mb-3">
              {t('legal.privacy.section2.q2.question')}
            </h3>
            <p className="mb-4">
              {t('legal.privacy.section2.q2.answer')}
            </p>

            <h3 className="text-xl font-semibold mb-3">
              {t('legal.privacy.section2.q3.question')}
            </h3>
            <p className="mb-4">
              {t('legal.privacy.section2.q3.answer')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section3.title')}
            </h2>
            <p className="mb-4">
              {t('legal.privacy.section3.intro')}
            </p>
            <p className="mb-2">
              <strong>{t('legal.privacy.section3.provider')}</strong> {t('legal.privacy.section3.providerPlaceholder')}
            </p>
            <p className="mb-4">
              {t('legal.privacy.section3.text')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section4.title')}
            </h2>
            <p className="mb-4">
              {t('legal.privacy.section4.text1')}
            </p>
            <p className="mb-4">
              {t('legal.privacy.section4.text2')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section5.title')}
            </h2>
            <p className="mb-4">
              {t('legal.privacy.section5.text1')}
            </p>
            <p className="mb-4">
              {t('legal.privacy.section5.text2')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section6.title')}
            </h2>
            <p className="mb-4">
              {t('legal.privacy.section6.text1')}
            </p>
            <p className="mb-4">
              <strong>{t('legal.privacy.section6.stripe')}</strong> {t('legal.privacy.section6.stripeInfo')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section7.title')}
            </h2>
            <p className="mb-4">
              {t('legal.privacy.section7.intro')}
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>{t('legal.privacy.section7.right1')}</li>
              <li>{t('legal.privacy.section7.right2')}</li>
              <li>{t('legal.privacy.section7.right3')}</li>
              <li>{t('legal.privacy.section7.right4')}</li>
              <li>{t('legal.privacy.section7.right5')}</li>
              <li>{t('legal.privacy.section7.right6')}</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.privacy.section8.title')}
            </h2>
            <p>
              {t('legal.privacy.section8.intro')}
            </p>
            <p className="mt-2">
              <a href={`mailto:${t('legal.privacy.section8.email')}`} className="text-primary hover:underline">
                {t('legal.privacy.section8.email')}
              </a>
            </p>
          </section>

          <p className="text-sm text-muted-foreground mt-8">
            {t('legal.privacy.lastUpdated')}
          </p>
        </div>
      </div>
    </>
  );
}
