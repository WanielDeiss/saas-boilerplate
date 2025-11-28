import { useTranslation } from 'react-i18next';

export function TechStackSection() {
  const { t } = useTranslation();
  const technologies = [
    'React 18',
    'TypeScript',
    'Vite',
    'Express.js',
    'PostgreSQL',
    'Drizzle ORM',
    'Tailwind CSS',
    'Radix UI',
    'Stripe',
    'Replit Auth',
    'React Query',
    'Zod',
    'i18next'
  ];

  return (
    <section className="bg-muted/50 py-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <h2 className="text-3xl font-bold text-center mb-4">
          {t('landing.stack.headline')}
        </h2>
        <p className="text-center text-muted-foreground mb-12">
          {t('landing.stack.subheadline')}
        </p>

        <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
          {technologies.map((tech) => (
            <div
              key={tech}
              className="px-4 py-2 bg-background rounded-lg border text-sm font-medium"
            >
              {tech}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
