import { useTranslation } from "react-i18next";
import { SEO } from "@/shared/components/SEO";

export default function Impressum() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('legal.impressum.title')}
        description={t('legal.impressum.description')}
        noindex={true}
      />
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">
          {t('legal.impressum.heading')}
        </h1>

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.impressum.companyInfo.title')}
            </h2>
            <p className="mb-2">
              <strong>{t('legal.impressum.companyInfo.company')}</strong> {t('legal.impressum.companyInfo.companyName')}
            </p>
            <p className="mb-2">
              <strong>{t('legal.impressum.companyInfo.representedBy')}</strong> {t('legal.impressum.companyInfo.representedByPlaceholder')}
            </p>
            <p className="mb-2">
              <strong>{t('legal.impressum.companyInfo.address')}</strong><br />
              {t('legal.impressum.companyInfo.streetPlaceholder')}<br />
              {t('legal.impressum.companyInfo.cityPlaceholder')}<br />
              {t('legal.impressum.companyInfo.countryPlaceholder')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.impressum.contact.title')}
            </h2>
            <p className="mb-2">
              <strong>{t('legal.impressum.contact.email')}</strong>{' '}
              <a href={`mailto:${t('legal.impressum.contact.emailAddress')}`} className="text-primary hover:underline">
                {t('legal.impressum.contact.emailAddress')}
              </a>
            </p>
            <p className="mb-2">
              <strong>{t('legal.impressum.contact.website')}</strong>{' '}
              <a href={t('legal.impressum.contact.websiteUrl')} className="text-primary hover:underline">
                {t('legal.impressum.contact.websiteUrl')}
              </a>
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.impressum.vat.title')}
            </h2>
            <p>
              <strong>{t('legal.impressum.vat.vatId')}</strong> {t('legal.impressum.vat.vatIdPlaceholder')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.impressum.disclaimer.title')}
            </h2>
            <p className="mb-4">
              {t('legal.impressum.disclaimer.text1')}
            </p>
            <p className="mb-4">
              {t('legal.impressum.disclaimer.text2')}
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              {t('legal.impressum.copyright.title')}
            </h2>
            <p>
              {t('legal.impressum.copyright.text')}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
