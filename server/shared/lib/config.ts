import { z } from 'zod';

/**
 * Configuration schema with validation
 * All environment variables are validated at server startup
 *
 * Supports multiple authentication providers via AUTH_PROVIDER env var:
 * - 'replit' (default): Replit Auth with OIDC
 * - 'email' (future): Email/Password with JWT
 * - 'supabase' (future): Supabase Auth
 */
const configSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().default(5000),

  database: z.object({
    url: z.string().url(),
  }),

  /**
   * Authentication configuration
   * Provider-specific settings are validated based on AUTH_PROVIDER
   */
  auth: z.object({
    // Provider selection
    provider: z.enum(['replit', 'email', 'supabase']).default('replit'),

    // Replit Auth (OIDC) - Currently active
    replit: z
      .object({
        issuerUrl: z.string().url().optional(),
        replId: z.string().optional(),
      })
      .optional(),

    // Email/Password Auth (JWT-based) - Future
    email: z
      .object({
        jwtSecret: z.string().min(32, 'JWT secret must be at least 32 characters').optional(),
        jwtExpiresIn: z.string().default('7d'),
      })
      .optional(),

    // Supabase Auth - Future
    supabase: z
      .object({
        url: z.string().url().optional(),
        anonKey: z.string().optional(),
      })
      .optional(),

    // Session secret (used by Replit Auth for session encryption)
    sessionSecret: z.string().min(32, 'Session secret must be at least 32 characters'),
  }),

  app: z.object({
    url: z.string().url().default('http://localhost:5000'),
  }),

  // Email service (Resend)
  resend: z.object({
    apiKey: z.string().min(1, 'Resend API key is required'),
    fromEmail: z.string().email('Valid email address required').default('onboarding@resend.dev'),
    fromName: z.string().default('NoCodeReviews'),
  }).optional(),

  // Stripe subscription billing
  stripe: z.object({
    secretKey: z.string().min(1, 'STRIPE_SECRET_KEY is required'),
    webhookSecret: z.string().min(1, 'STRIPE_WEBHOOK_SECRET must not be empty if provided').optional(), // Optional for dev
    publishableKey: z.string().min(1, 'STRIPE_PUBLISHABLE_KEY is required'),
    priceIdProMonthly: z.string().optional(),
    priceIdProYearly: z.string().optional(),
    priceIdUltraMonthly: z.string().optional(),
    priceIdUltraYearly: z.string().optional(),
  }).optional(),

  // openai: z.object({
  //   apiKey: z.string(),
  // }).optional(),

  // anthropic: z.object({
  //   apiKey: z.string(),
  // }).optional(),
});

/**
 * Validated configuration object
 * Throws error at startup if validation fails (fail-fast principle)
 */
export const config = configSchema.parse({
  nodeEnv: process.env.NODE_ENV,
  port: process.env.PORT,
  database: {
    url: process.env.DATABASE_URL,
  },
  auth: {
    provider: process.env.AUTH_PROVIDER,
    replit: {
      issuerUrl: process.env.ISSUER_URL,
      replId: process.env.REPL_ID,
    },
    email: {
      jwtSecret: process.env.JWT_SECRET,
      jwtExpiresIn: process.env.JWT_EXPIRES_IN,
    },
    supabase: {
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
    },
    sessionSecret: process.env.SESSION_SECRET,
  },
  app: {
    url: process.env.APP_URL,
  },
  resend: process.env.RESEND_API_KEY ? {
    apiKey: process.env.RESEND_API_KEY,
    fromEmail: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
    fromName: process.env.RESEND_FROM_NAME || 'NoCodeReviews',
  } : undefined,
  stripe: process.env.STRIPE_SECRET_KEY ? {
    secretKey: process.env.STRIPE_SECRET_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY!,
    priceIdProMonthly: process.env.STRIPE_PRICE_ID_PRO_MONTHLY,
    priceIdProYearly: process.env.STRIPE_PRICE_ID_PRO_YEARLY,
    priceIdUltraMonthly: process.env.STRIPE_PRICE_ID_ULTRA_MONTHLY,
    priceIdUltraYearly: process.env.STRIPE_PRICE_ID_ULTRA_YEARLY,
  } : undefined,
});

export type Config = z.infer<typeof configSchema>;
