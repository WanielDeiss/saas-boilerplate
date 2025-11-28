/**
 * Email Service
 * Handles sending emails via Resend
 * Implements Singleton Pattern
 */

import { Resend } from 'resend';
import { config } from '@server/shared/lib/config';
import * as templates from './email.templates';
import type {
  EmailUser,
  EmailTemplate,
  PasswordResetEmailParams,
  VerificationEmailParams,
  InvitationEmailParams,
  Email,
  Token,
  EmailLocale,
} from './email.types';

/**
 * Email Service Class
 * Singleton for managing Resend email client
 */
export class EmailService {
  private resend: Resend | null = null;
  private isConfigured: boolean = false;
  private isTestMode: boolean = false;

  constructor() {
    if (!config.resend) {
      console.warn('[Email] ⚠️  Resend not configured. Emails will be logged only.');
      console.warn('[Email] To enable emails, set RESEND_API_KEY and RESEND_FROM_EMAIL environment variables.');
      return;
    }

    this.resend = new Resend(config.resend.apiKey);
    this.isConfigured = true;

    // Auto-detect Test Mode: If using default onboarding@resend.dev address,
    // we assume no verified domain is available → activate Test Mode
    this.isTestMode = config.resend.fromEmail === 'onboarding@resend.dev';

    if (this.isTestMode) {
      console.log('[Email] 🧪 Test Mode ACTIVE - Using delivered@resend.dev');
      console.log('[Email] ⚠️  To send real emails, verify a custom domain in Resend');
    } else {
      console.log('[Email] ✅ Resend configured with verified domain:', config.resend.fromEmail);
    }
  }

  /**
   * Generic Email Sender
   * Accepts any EmailTemplate and sends it via Resend
   * Used by billing webhooks and other features that need custom templates
   */
  async sendEmail(template: EmailTemplate): Promise<void> {
    // Development mode: Log email instead of sending
    if (config.nodeEnv === 'development' && !this.isConfigured) {
      console.log('[Email] 📧 Email (DEV MODE)', template.subject);
      return;
    }

    if (!this.isConfigured || !this.resend || !config.resend) {
      console.warn('[Email] ⚠️  Cannot send email: Resend not configured');
      return;
    }

    try {
      // Test Mode: Send to Resend's test address instead of real recipient
      const recipientEmail = this.isTestMode ? 'delivered@resend.dev' : template.to;

      const result = await this.resend.emails.send({
        from: `${config.resend.fromName} <${config.resend.fromEmail}>`,
        to: recipientEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });

      if (this.isTestMode) {
        console.log('[Email] 🧪 Email sent to TEST address (ID:', result.data?.id, ')');
        console.log('[Email] 📝 Original recipient:', template.to);
        console.log('[Email] 💡 Check Resend Dashboard: https://resend.com/emails');
      } else {
        console.log('[Email] ✅ Email sent to:', template.to, '(ID:', result.data?.id, ')');
      }
    } catch (error) {
      console.error('[Email] ❌ Failed to send email:', error);
      // Don't throw - we don't want email failures to block webhooks
    }
  }

  /**
   * Send Welcome Email
   * Triggered when a new user signs up
   */
  async sendWelcomeEmail(user: EmailUser): Promise<void> {
    if (!user.email) {
      console.warn('[Email] Skipping welcome email: user has no email address');
      return;
    }

    const template = templates.WELCOME_EMAIL(user);

    // Development mode: Log email instead of sending
    if (config.nodeEnv === 'development' && !this.isConfigured) {
      console.log('[Email] 📧 Welcome Email (DEV MODE)');
      console.log('[Email] To:', template.to);
      console.log('[Email] Subject:', template.subject);
      console.log('[Email] Preview:', template.text.substring(0, 100) + '...');
      return;
    }

    if (!this.isConfigured || !this.resend || !config.resend) {
      console.warn('[Email] ⚠️  Cannot send email: Resend not configured');
      return;
    }

    try {
      // Test Mode: Send to Resend's test address instead of real recipient
      const recipientEmail = this.isTestMode ? 'delivered@resend.dev' : template.to;

      const result = await this.resend.emails.send({
        from: `${config.resend.fromName} <${config.resend.fromEmail}>`,
        to: recipientEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });

      if (this.isTestMode) {
        console.log('[Email] 🧪 Welcome email sent to TEST address (ID:', result.data?.id, ')');
        console.log('[Email] 📝 Original recipient:', template.to);
        console.log('[Email] 💡 Check Resend Dashboard: https://resend.com/emails');
      } else {
        console.log('[Email] ✅ Welcome email sent to:', template.to, '(ID:', result.data?.id, ')');
      }
    } catch (error) {
      console.error('[Email] ❌ Failed to send welcome email:', error);
      // Don't throw - we don't want email failures to block user creation
    }
  }

  /**
   * Send Password Reset Email
   * Triggered when a user requests password reset
   *
   * Supports both typed object parameters (preferred) and positional parameters (legacy)
   * @example
   * // Preferred: Type-safe object parameters
   * sendPasswordResetEmail({ email: asEmail(user.email), token: asToken(token), locale: 'en' })
   *
   * // Legacy: Positional parameters (backward compatible)
   * sendPasswordResetEmail(email, token, locale)
   */
  async sendPasswordResetEmail(
    emailOrParams: string | PasswordResetEmailParams,
    token?: string,
    locale?: string
  ): Promise<void> {
    // Support both positional and object parameters
    let emailStr: string;
    let tokenStr: string;
    let localeStr: string | undefined;

    if (typeof emailOrParams === 'object') {
      // New typed object parameter style
      emailStr = emailOrParams.email as string;
      tokenStr = emailOrParams.token as string;
      localeStr = emailOrParams.locale;
    } else {
      // Legacy positional parameter style
      emailStr = emailOrParams;
      tokenStr = token!;
      localeStr = locale;
    }

    const template = templates.PASSWORD_RESET_EMAIL(emailStr, tokenStr, localeStr);

    // Development mode: Log email instead of sending
    if (config.nodeEnv === 'development' && !this.isConfigured) {
      console.log('[Email] 📧 Password Reset Email (DEV MODE)');
      console.log('[Email] To:', template.to);
      console.log('[Email] Subject:', template.subject);
      console.log('[Email] Token:', tokenStr);
      return;
    }

    if (!this.isConfigured || !this.resend || !config.resend) {
      console.warn('[Email] ⚠️  Cannot send email: Resend not configured');
      return;
    }

    try {
      // Test Mode: Send to Resend's test address instead of real recipient
      const recipientEmail = this.isTestMode ? 'delivered@resend.dev' : template.to;

      const result = await this.resend.emails.send({
        from: `${config.resend.fromName} <${config.resend.fromEmail}>`,
        to: recipientEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });

      if (this.isTestMode) {
        console.log('[Email] 🧪 Password reset email sent to TEST address (ID:', result.data?.id, ')');
        console.log('[Email] 📝 Original recipient:', template.to);
        console.log('[Email] 💡 Check Resend Dashboard: https://resend.com/emails');
      } else {
        console.log('[Email] ✅ Password reset email sent to:', template.to, '(ID:', result.data?.id, ')');
      }
    } catch (error) {
      console.error('[Email] ❌ Failed to send password reset email:', error);
      throw error; // Throw for password reset - user needs to know if it failed
    }
  }

  /**
   * Send Email Verification Email (Future - for Email/Password auth)
   * Triggered when a user signs up with email/password
   *
   * Supports both typed object parameters (preferred) and positional parameters (legacy)
   */
  async sendEmailVerification(
    emailOrParams: string | VerificationEmailParams,
    token?: string,
    locale?: string
  ): Promise<void> {
    // Support both positional and object parameters
    let emailStr: string;
    let tokenStr: string;
    let localeStr: string | undefined;

    if (typeof emailOrParams === 'object') {
      emailStr = emailOrParams.email as string;
      tokenStr = emailOrParams.token as string;
      localeStr = emailOrParams.locale;
    } else {
      emailStr = emailOrParams;
      tokenStr = token!;
      localeStr = locale;
    }

    const template = templates.EMAIL_VERIFICATION(emailStr, tokenStr, localeStr);

    // Development mode: Log email instead of sending
    if (config.nodeEnv === 'development' && !this.isConfigured) {
      console.log('[Email] 📧 Email Verification (DEV MODE)');
      console.log('[Email] To:', template.to);
      console.log('[Email] Token:', tokenStr);
      return;
    }

    if (!this.isConfigured || !this.resend || !config.resend) {
      console.warn('[Email] ⚠️  Cannot send email: Resend not configured');
      return;
    }

    try {
      // Test Mode: Send to Resend's test address instead of real recipient
      const recipientEmail = this.isTestMode ? 'delivered@resend.dev' : template.to;

      const result = await this.resend.emails.send({
        from: `${config.resend.fromName} <${config.resend.fromEmail}>`,
        to: recipientEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });

      if (this.isTestMode) {
        console.log('[Email] 🧪 Email verification sent to TEST address (ID:', result.data?.id, ')');
        console.log('[Email] 📝 Original recipient:', template.to);
        console.log('[Email] 💡 Check Resend Dashboard: https://resend.com/emails');
      } else {
        console.log('[Email] ✅ Email verification sent to:', template.to, '(ID:', result.data?.id, ')');
      }
    } catch (error) {
      console.error('[Email] ❌ Failed to send email verification:', error);
      // Don't throw - we don't want verification email failures to block signup
    }
  }

  /**
   * Send Invitation Email
   * Triggered when an admin invites a user
   */
  async sendInvitationEmail(email: string, inviterName: string, token: string, locale?: string): Promise<void> {
    const template = templates.INVITATION_EMAIL(email, inviterName, token, locale);

    // Development mode: Log email instead of sending
    if (config.nodeEnv === 'development' && !this.isConfigured) {
      console.log('[Email] 📧 Invitation Email (DEV MODE)');
      console.log('[Email] To:', template.to);
      console.log('[Email] Inviter:', inviterName);
      console.log('[Email] Token:', token);
      return;
    }

    if (!this.isConfigured || !this.resend || !config.resend) {
      console.warn('[Email] ⚠️  Cannot send email: Resend not configured');
      return;
    }

    try {
      // Test Mode: Send to Resend's test address instead of real recipient
      const recipientEmail = this.isTestMode ? 'delivered@resend.dev' : template.to;

      const result = await this.resend.emails.send({
        from: `${config.resend.fromName} <${config.resend.fromEmail}>`,
        to: recipientEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });

      if (this.isTestMode) {
        console.log('[Email] 🧪 Invitation email sent to TEST address (ID:', result.data?.id, ')');
        console.log('[Email] 📝 Original recipient:', template.to);
        console.log('[Email] 💡 Check Resend Dashboard: https://resend.com/emails');
      } else {
        console.log('[Email] ✅ Invitation email sent to:', template.to, '(ID:', result.data?.id, ')');
      }
    } catch (error) {
      console.error('[Email] ❌ Failed to send invitation email:', error);
      // Don't throw - we don't want email failures to block invitation creation
    }
  }

  /**
   * Test Email Sending
   * Utility method for testing email configuration
   */
  async sendTestEmail(to: string): Promise<void> {
    if (!this.isConfigured || !this.resend || !config.resend) {
      throw new Error('Resend not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL.');
    }

    try {
      // Test Mode: Send to Resend's test address instead of real recipient
      const recipientEmail = this.isTestMode ? 'delivered@resend.dev' : to;

      const result = await this.resend.emails.send({
        from: `${config.resend.fromName} <${config.resend.fromEmail}>`,
        to: recipientEmail,
        subject: 'Test Email from NoCodeReviews SaaS',
        html: '<h1>Test Email</h1><p>If you received this, your email configuration is working!</p>',
        text: 'Test Email - If you received this, your email configuration is working!',
      });

      if (this.isTestMode) {
        console.log('[Email] 🧪 Test email sent to TEST address (ID:', result.data?.id, ')');
        console.log('[Email] 📝 Original recipient:', to);
        console.log('[Email] 💡 Check Resend Dashboard: https://resend.com/emails');
      } else {
        console.log('[Email] ✅ Test email sent to:', to, '(ID:', result.data?.id, ')');
      }
    } catch (error) {
      console.error('[Email] ❌ Test email failed:', error);
      throw error;
    }
  }
}

/**
 * Singleton instance
 * Export a single instance to be used across the application
 */
export const emailService = new EmailService();
