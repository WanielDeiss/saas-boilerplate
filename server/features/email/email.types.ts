/**
 * Email Types
 * Type definitions for email service
 */

import type { User, Subscription } from '@shared/schema';

/**
 * Email template data structure
 */
export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Supported locales for email templates
 */
export type EmailLocale = 'en' | 'de';

/**
 * User data required for emails
 */
export type EmailUser = Pick<User, 'email' | 'firstName' | 'lastName' | 'locale'>;

/**
 * Subscription data required for emails
 */
export type EmailSubscription = Pick<Subscription, 'tier' | 'currentPeriodEnd' | 'status'>;

/**
 * Branded Types for Type Safety
 * These prevent parameter order bugs by making types incompatible
 */
export type Email = string & { readonly __brand: 'Email' };
export type Token = string & { readonly __brand: 'Token' };

/**
 * Type conversion helpers
 */
export function asEmail(email: string): Email {
  return email as Email;
}

export function asToken(token: string): Token {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    throw new Error(`Invalid token format: expected 64-char hex, got ${token.length} chars`);
  }
  return token as Token;
}

/**
 * Typed parameter objects for email methods
 * Using objects instead of positional parameters prevents order bugs
 */
export interface PasswordResetEmailParams {
  email: Email;
  token: Token;
  locale?: EmailLocale;
}

export interface VerificationEmailParams {
  email: Email;
  token: Token;
  locale?: EmailLocale;
}

export interface InvitationEmailParams {
  email: Email;
  inviterName: string;
  token: Token;
}
