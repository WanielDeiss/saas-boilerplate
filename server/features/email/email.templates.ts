/**
 * Email Templates
 * HTML and plain text templates for all transactional emails
 * Supports EN/DE localization based on user.locale
 */

import type { EmailTemplate, EmailLocale, EmailUser } from './email.types';
import { config } from '@server/shared/lib/config';

/**
 * Welcome Email Translations
 */
const WELCOME_EMAIL_TEXT = {
  en: {
    subject: 'Welcome to NoCodeReviews SaaS!',
    greeting: (name: string) => `Hello ${name}!`,
    body: 'Thank you for signing up. We\'re excited to have you on board!',
    bodyP2: 'Get started by exploring your dashboard and discovering all the features available to you.',
    cta: 'Go to Dashboard',
    footer: 'If you have any questions, feel free to reach out to our support team.',
    thanks: 'Best regards,',
    team: 'The NoCodeReviews Team',
  },
  de: {
    subject: 'Willkommen bei NoCodeReviews SaaS!',
    greeting: (name: string) => `Hallo ${name}!`,
    body: 'Vielen Dank für deine Anmeldung. Wir freuen uns, dich an Bord zu haben!',
    bodyP2: 'Starte jetzt, indem du dein Dashboard erkundest und alle verfügbaren Funktionen entdeckst.',
    cta: 'Zum Dashboard',
    footer: 'Bei Fragen kannst du dich jederzeit an unser Support-Team wenden.',
    thanks: 'Beste Grüße,',
    team: 'Das NoCodeReviews Team',
  },
};

/**
 * Password Reset Email Translations
 */
const PASSWORD_RESET_EMAIL_TEXT = {
  en: {
    subject: 'Reset Your Password',
    greeting: 'Hello!',
    body: 'You recently requested to reset your password. Click the button below to reset it.',
    cta: 'Reset Password',
    expiryNote: 'This link will expire in 1 hour.',
    securityNote: 'If you didn\'t request a password reset, please ignore this email or contact support if you have concerns.',
    thanks: 'Best regards,',
    team: 'The NoCodeReviews Team',
  },
  de: {
    subject: 'Passwort zurücksetzen',
    greeting: 'Hallo!',
    body: 'Du hast kürzlich eine Passwort-Zurücksetzung angefordert. Klicke auf den Button unten, um dein Passwort zurückzusetzen.',
    cta: 'Passwort zurücksetzen',
    expiryNote: 'Dieser Link läuft in 1 Stunde ab.',
    securityNote: 'Falls du keine Passwort-Zurücksetzung angefordert hast, ignoriere diese E-Mail oder kontaktiere den Support, falls du Bedenken hast.',
    thanks: 'Beste Grüße,',
    team: 'Das NoCodeReviews Team',
  },
};

/**
 * Helper function to get translations based on locale
 */
function getLocale(userLocale?: string | null): EmailLocale {
  if (userLocale === 'de') return 'de';
  return 'en';
}

/**
 * Helper function to get user's display name
 */
function getUserName(user: EmailUser): string {
  if (user.firstName) {
    return user.firstName;
  }
  if (user.email) {
    return user.email.split('@')[0];
  }
  return 'there';
}

/**
 * Welcome Email Template
 * Sent when a new user signs up
 */
export function WELCOME_EMAIL(user: EmailUser): EmailTemplate {
  const locale = getLocale(user.locale);
  const t = WELCOME_EMAIL_TEXT[locale];
  const name = getUserName(user);
  const dashboardUrl = `${config.app.url}/dashboard`;

  return {
    to: user.email!,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.subject}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #2563eb;
      margin: 0;
      font-size: 24px;
    }
    .content {
      margin-bottom: 30px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 20px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #2563eb;
      color: #ffffff;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 500;
      margin: 20px 0;
    }
    .button:hover {
      background-color: #1d4ed8;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>NoCodeReviews SaaS</h1>
    </div>
    <div class="content">
      <p class="greeting">${t.greeting(name)}</p>
      <p>${t.body}</p>
      <p>${t.bodyP2}</p>
      <div style="text-align: center;">
        <a href="${dashboardUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: 500;">${t.cta}</a>
      </div>
    </div>
    <div class="footer">
      <p>${t.footer}</p>
      <p>${t.thanks}<br>${t.team}</p>
    </div>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.greeting(name)}

${t.body}

${t.bodyP2}

${t.cta}: ${dashboardUrl}

${t.footer}

${t.thanks}
${t.team}
    `.trim(),
  };
}

/**
 * Password Reset Email Template
 * Sent when a user requests a password reset
 */
export function PASSWORD_RESET_EMAIL(email: string, token: string, locale?: string): EmailTemplate {
  const loc = getLocale(locale);
  const t = PASSWORD_RESET_EMAIL_TEXT[loc];
  const resetUrl = `${config.app.url}/reset-password?token=${token}`;

  return {
    to: email,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.subject}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #2563eb;
      margin: 0;
      font-size: 24px;
    }
    .content {
      margin-bottom: 30px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #2563eb;
      color: #ffffff;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 500;
      margin: 20px 0;
    }
    .button:hover {
      background-color: #1d4ed8;
    }
    .warning {
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 12px;
      margin: 20px 0;
      border-radius: 4px;
      font-size: 14px;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>NoCodeReviews SaaS</h1>
    </div>
    <div class="content">
      <p class="greeting">${t.greeting}</p>
      <p>${t.body}</p>
      <div style="text-align: center;">
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: 500;">${t.cta}</a>
      </div>
      <div class="warning">
        <strong>⏱️ ${t.expiryNote}</strong>
      </div>
      <p style="font-size: 14px; color: #6b7280;">${t.securityNote}</p>
    </div>
    <div class="footer">
      <p>${t.thanks}<br>${t.team}</p>
    </div>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.greeting}

${t.body}

${t.cta}: ${resetUrl}

${t.expiryNote}

${t.securityNote}

${t.thanks}
${t.team}
    `.trim(),
  };
}

/**
 * Invitation Email Translations
 */
const INVITATION_EMAIL_TEXT = {
  en: {
    subject: 'You\'ve been invited to join NoCodeReviews SaaS',
    title: 'You\'re Invited!',
    greeting: 'Hello!',
    body: (inviterName: string) => `<strong>${inviterName}</strong> has invited you to join <strong>NoCodeReviews SaaS</strong>.`,
    bodyText: (inviterName: string) => `${inviterName} has invited you to join NoCodeReviews SaaS.`,
    instruction: 'Click the button below to accept the invitation and create your account:',
    instructionText: 'Click the link below to accept the invitation and create your account:',
    cta: 'Accept Invitation',
    expiryNote: 'This invitation will expire in 7 days.',
    securityNote: 'If you didn\'t expect this invitation, you can safely ignore this email.',
    thanks: 'Best regards,',
    team: 'The NoCodeReviews Team',
  },
  de: {
    subject: 'Du wurdest zu NoCodeReviews SaaS eingeladen',
    title: 'Du bist eingeladen!',
    greeting: 'Hallo!',
    body: (inviterName: string) => `<strong>${inviterName}</strong> hat dich zu <strong>NoCodeReviews SaaS</strong> eingeladen.`,
    bodyText: (inviterName: string) => `${inviterName} hat dich zu NoCodeReviews SaaS eingeladen.`,
    instruction: 'Klicke auf den Button unten, um die Einladung anzunehmen und dein Konto zu erstellen:',
    instructionText: 'Klicke auf den Link unten, um die Einladung anzunehmen und dein Konto zu erstellen:',
    cta: 'Einladung annehmen',
    expiryNote: 'Diese Einladung läuft in 7 Tagen ab.',
    securityNote: 'Falls du diese Einladung nicht erwartet hast, kannst du diese E-Mail ignorieren.',
    thanks: 'Beste Grüße,',
    team: 'Das NoCodeReviews Team',
  },
};

/**
 * Invitation Email Template
 * Sent when an admin invites a new user
 */
export function INVITATION_EMAIL(email: string, inviterName: string, token: string, locale?: string): EmailTemplate {
  const loc = getLocale(locale);
  const t = INVITATION_EMAIL_TEXT[loc];
  const acceptUrl = `${config.app.url}/accept-invitation?token=${token}`;

  return {
    to: email,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.title}</title>
</head>
<body style="font-family: sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <h1 style="color: #2563eb; text-align: center;">${t.title}</h1>
    <p>${t.greeting}</p>
    <p>${t.body(inviterName)}</p>
    <p>${t.instruction}</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${acceptUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 500;">${t.cta}</a>
    </div>
    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0; border-radius: 4px; font-size: 14px;">
      <strong>⏱️ ${t.expiryNote}</strong>
    </div>
    <p style="font-size: 14px; color: #6b7280;">${t.securityNote}</p>
    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280;">
      <p>${t.thanks}<br>${t.team}</p>
    </div>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.title}

${t.greeting}

${t.bodyText(inviterName)}

${t.instructionText}
${acceptUrl}

${t.expiryNote}

${t.securityNote}

${t.thanks}
${t.team}
    `.trim(),
  };
}

/**
 * Email Verification Template (Future - for Email/Password auth)
 * Sent when a user signs up with email/password
 */
export function EMAIL_VERIFICATION(email: string, token: string, locale?: string): EmailTemplate {
  const loc = getLocale(locale);
  const verifyUrl = `${config.app.url}/verify-email?token=${token}`;

  const text = {
    en: {
      subject: 'Verify Your Email Address',
      greeting: 'Hello!',
      body: 'Thank you for signing up! Please verify your email address by clicking the button below.',
      cta: 'Verify Email',
      expiryNote: 'This link will expire in 24 hours.',
      securityNote: 'If you didn\'t create an account, you can safely ignore this email.',
    },
    de: {
      subject: 'E-Mail-Adresse bestätigen',
      greeting: 'Hallo!',
      body: 'Vielen Dank für deine Registrierung! Bitte bestätige deine E-Mail-Adresse, indem du auf den Button unten klickst.',
      cta: 'E-Mail bestätigen',
      expiryNote: 'Dieser Link läuft in 24 Stunden ab.',
      securityNote: 'Falls du kein Konto erstellt hast, kannst du diese E-Mail ignorieren.',
    },
  };

  const t = text[loc];

  return {
    to: email,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.subject}</title>
</head>
<body style="font-family: sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <h1 style="color: #2563eb; text-align: center;">${t.subject}</h1>
    <p>${t.greeting}</p>
    <p>${t.body}</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 500;">${t.cta}</a>
    </div>
    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0; border-radius: 4px; font-size: 14px;">
      <strong>⏱️ ${t.expiryNote}</strong>
    </div>
    <p style="font-size: 14px; color: #6b7280;">${t.securityNote}</p>
    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280;">
      <p>Best regards,<br>The NoCodeReviews Team</p>
    </div>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.greeting}

${t.body}

${t.cta}: ${verifyUrl}

${t.expiryNote}

${t.securityNote}

Best regards,
The NoCodeReviews Team
    `.trim(),
  };
}

/**
 * Payment Success Email Translations
 */
const PAYMENT_SUCCEEDED_TEXT = {
  en: {
    subject: 'Payment Successful - Thank You!',
    title: 'Payment Successful!',
    greeting: (name: string) => `Hi ${name},`,
    body: (amount: string, currency: string) => `Your payment of ${amount} ${currency.toUpperCase()} was processed successfully.`,
    bodyP2: 'Thank you for your continued subscription. You can view your invoice and manage your billing settings anytime.',
    cta: 'View Invoice',
    footer: 'Questions? Reply to this email or contact support.',
  },
  de: {
    subject: 'Zahlung erfolgreich - Vielen Dank!',
    title: 'Zahlung erfolgreich!',
    greeting: (name: string) => `Hallo ${name},`,
    body: (amount: string, currency: string) => `Deine Zahlung über ${amount} ${currency.toUpperCase()} wurde erfolgreich verarbeitet.`,
    bodyP2: 'Vielen Dank für dein Abonnement. Du kannst deine Rechnung einsehen und deine Abrechnungseinstellungen jederzeit verwalten.',
    cta: 'Rechnung anzeigen',
    footer: 'Fragen? Antworte auf diese E-Mail oder kontaktiere den Support.',
  },
};

/**
 * Payment Success Email Template
 * Sent when a payment is successfully processed
 */
export function PAYMENT_SUCCEEDED(data: {
  email: string;
  userName: string;
  amount: number;
  currency: string;
  invoiceUrl: string;
  locale?: string;
}): EmailTemplate {
  const loc = getLocale(data.locale);
  const t = PAYMENT_SUCCEEDED_TEXT[loc];
  const amountStr = (data.amount / 100).toFixed(2);

  return {
    to: data.email,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${t.title}</title>
  <style>
    body { font-family: sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; }
    .button { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; }
    .success { color: #16a34a; font-weight: bold; }
  </style>
</head>
<body>
  <div style="background-color: #ffffff; padding: 40px;">
    <h1 style="color: #2563eb;">${t.title}</h1>
    <p>${t.greeting(data.userName)}</p>
    <p class="success">${t.body(amountStr, data.currency)}</p>
    <p>${t.bodyP2}</p>
    <a href="${data.invoiceUrl}" class="button">${t.cta}</a>
    <p style="margin-top: 40px; color: #6b7280; font-size: 14px;">
      ${t.footer}
    </p>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.title}

${t.greeting(data.userName)}

${t.body(amountStr, data.currency)}

${t.bodyP2}

${t.cta}: ${data.invoiceUrl}

${t.footer}
    `.trim(),
  };
}

/**
 * Payment Failed Email Translations
 */
const PAYMENT_FAILED_TEXT = {
  en: {
    subject: 'Action Required: Payment Failed',
    title: 'Payment Failed',
    greeting: (name: string) => `Hi ${name},`,
    body: (amount: string, currency: string) => `We were unable to process your payment of ${amount} ${currency.toUpperCase()}.`,
    bodyP2: 'Please update your payment method to avoid service interruption. Click the button below to manage your billing settings.',
    cta: 'Update Payment Method',
    footer: 'If you have questions about this charge, please contact support.',
  },
  de: {
    subject: 'Handlung erforderlich: Zahlung fehlgeschlagen',
    title: 'Zahlung fehlgeschlagen',
    greeting: (name: string) => `Hallo ${name},`,
    body: (amount: string, currency: string) => `Wir konnten deine Zahlung über ${amount} ${currency.toUpperCase()} nicht verarbeiten.`,
    bodyP2: 'Bitte aktualisiere deine Zahlungsmethode, um eine Unterbrechung des Service zu vermeiden. Klicke auf den Button unten, um deine Abrechnungseinstellungen zu verwalten.',
    cta: 'Zahlungsmethode aktualisieren',
    footer: 'Falls du Fragen zu dieser Abbuchung hast, kontaktiere bitte den Support.',
  },
};

/**
 * Payment Failed Email Template
 * Sent when a payment fails
 */
export function PAYMENT_FAILED(data: {
  email: string;
  userName: string;
  amount: number;
  currency: string;
  portalUrl: string;
  locale?: string;
}): EmailTemplate {
  const loc = getLocale(data.locale);
  const t = PAYMENT_FAILED_TEXT[loc];
  const amountStr = (data.amount / 100).toFixed(2);

  return {
    to: data.email,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${t.title}</title>
  <style>
    body { font-family: sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; }
    .button { display: inline-block; padding: 12px 24px; background-color: #dc2626; color: #ffffff; text-decoration: none; border-radius: 6px; }
    .warning { color: #dc2626; font-weight: bold; }
  </style>
</head>
<body>
  <div style="background-color: #ffffff; padding: 40px;">
    <h1 style="color: #dc2626;">${t.title}</h1>
    <p>${t.greeting(data.userName)}</p>
    <p class="warning">${t.body(amountStr, data.currency)}</p>
    <p>${t.bodyP2}</p>
    <a href="${data.portalUrl}" class="button">${t.cta}</a>
    <p style="margin-top: 40px; color: #6b7280; font-size: 14px;">
      ${t.footer}
    </p>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.title}

${t.greeting(data.userName)}

${t.body(amountStr, data.currency)}

${t.bodyP2}

${t.cta}: ${data.portalUrl}

${t.footer}
    `.trim(),
  };
}

/**
 * Trial Ending Email Translations
 */
const TRIAL_ENDING_TEXT = {
  en: {
    subject: (days: number) => `Your Trial Ends in ${days} Days`,
    title: 'Your Trial Ends Soon',
    greeting: (name: string) => `Hi ${name},`,
    body: (days: number) => `Your trial period will end in <strong>${days} days</strong>.`,
    bodyText: (days: number) => `Your trial period will end in ${days} days.`,
    bodyP2: 'After your trial ends, your subscription will automatically convert to a paid plan. No action is needed if you want to continue.',
    bodyP3: 'If you\'d like to make changes to your subscription, you can do so anytime from your billing settings.',
    cta: 'Manage Billing',
    footer: 'Want to cancel? You can do that from your billing settings too.',
  },
  de: {
    subject: (days: number) => `Deine Testphase endet in ${days} Tagen`,
    title: 'Deine Testphase endet bald',
    greeting: (name: string) => `Hallo ${name},`,
    body: (days: number) => `Deine Testphase endet in <strong>${days} Tagen</strong>.`,
    bodyText: (days: number) => `Deine Testphase endet in ${days} Tagen.`,
    bodyP2: 'Nach dem Ende deiner Testphase wird dein Abonnement automatisch in einen kostenpflichtigen Plan umgewandelt. Falls du fortfahren möchtest, ist keine weitere Handlung erforderlich.',
    bodyP3: 'Wenn du Änderungen an deinem Abonnement vornehmen möchtest, kannst du dies jederzeit in deinen Abrechnungseinstellungen tun.',
    cta: 'Abrechnung verwalten',
    footer: 'Möchtest du kündigen? Das kannst du auch in deinen Abrechnungseinstellungen tun.',
  },
};

/**
 * Trial Ending Email Template
 * Sent when trial period is about to end
 */
export function TRIAL_ENDING(data: {
  email: string;
  userName: string;
  daysRemaining: number;
  billingUrl: string;
  locale?: string;
}): EmailTemplate {
  const loc = getLocale(data.locale);
  const t = TRIAL_ENDING_TEXT[loc];

  return {
    to: data.email,
    subject: t.subject(data.daysRemaining),
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${t.title}</title>
  <style>
    body { font-family: sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; }
    .button { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; }
  </style>
</head>
<body>
  <div style="background-color: #ffffff; padding: 40px;">
    <h1 style="color: #2563eb;">${t.title}</h1>
    <p>${t.greeting(data.userName)}</p>
    <p>${t.body(data.daysRemaining)}</p>
    <p>${t.bodyP2}</p>
    <p>${t.bodyP3}</p>
    <a href="${data.billingUrl}" class="button">${t.cta}</a>
    <p style="margin-top: 40px; color: #6b7280; font-size: 14px;">
      ${t.footer}
    </p>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.title}

${t.greeting(data.userName)}

${t.bodyText(data.daysRemaining)}

${t.bodyP2}

${t.bodyP3}

${t.cta}: ${data.billingUrl}

${t.footer}
    `.trim(),
  };
}

/**
 * Subscription Canceled Email Translations
 */
const SUBSCRIPTION_CANCELED_TEXT = {
  en: {
    subject: 'Subscription Canceled',
    title: 'Subscription Canceled',
    greeting: (name: string) => `Hi ${name},`,
    body: (date: string) => `Your subscription has been canceled. You'll continue to have access until <strong>${date}</strong>.`,
    bodyText: (date: string) => `Your subscription has been canceled. You'll continue to have access until ${date}.`,
    bodyP2: 'We\'re sorry to see you go! If you have any feedback, we\'d love to hear it.',
    footer: 'Changed your mind? You can reactivate your subscription anytime from your billing settings.',
  },
  de: {
    subject: 'Abonnement gekündigt',
    title: 'Abonnement gekündigt',
    greeting: (name: string) => `Hallo ${name},`,
    body: (date: string) => `Dein Abonnement wurde gekündigt. Du hast noch bis <strong>${date}</strong> Zugriff.`,
    bodyText: (date: string) => `Dein Abonnement wurde gekündigt. Du hast noch bis ${date} Zugriff.`,
    bodyP2: 'Es tut uns leid, dich gehen zu sehen! Wenn du Feedback hast, würden wir uns freuen, davon zu hören.',
    footer: 'Hast du es dir anders überlegt? Du kannst dein Abonnement jederzeit in deinen Abrechnungseinstellungen reaktivieren.',
  },
};

/**
 * Subscription Canceled Email Template
 * Sent when subscription is canceled
 */
export function SUBSCRIPTION_CANCELED(data: {
  email: string;
  userName: string;
  cancelDate: string;
  locale?: string;
}): EmailTemplate {
  const loc = getLocale(data.locale);
  const t = SUBSCRIPTION_CANCELED_TEXT[loc];

  return {
    to: data.email,
    subject: t.subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${t.title}</title>
  <style>
    body { font-family: sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; }
  </style>
</head>
<body>
  <div style="background-color: #ffffff; padding: 40px;">
    <h1 style="color: #2563eb;">${t.title}</h1>
    <p>${t.greeting(data.userName)}</p>
    <p>${t.body(data.cancelDate)}</p>
    <p>${t.bodyP2}</p>
    <p style="margin-top: 40px; color: #6b7280; font-size: 14px;">
      ${t.footer}
    </p>
  </div>
</body>
</html>
    `.trim(),
    text: `
${t.title}

${t.greeting(data.userName)}

${t.bodyText(data.cancelDate)}

${t.bodyP2}

${t.footer}
    `.trim(),
  };
}
