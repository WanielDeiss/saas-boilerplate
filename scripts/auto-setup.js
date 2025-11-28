#!/usr/bin/env node

/**
 * Auto-Setup Script
 * Automatically runs after `npm install` via postinstall hook
 *
 * Features:
 * - Detects environment (Replit, CI/CD, Local)
 * - Skips if already configured
 * - Non-interactive in CI/CD
 * - In Replit: lets the Replit Agent handle database setup
 * - In Local: prompts user to run npm run setup
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✔${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✖${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`),
};

/**
 * Detect environment
 */
function detectEnvironment() {
  if (process.env.REPLIT === 'true' || process.env.REPL_ID) {
    return 'replit';
  }
  if (process.env.CI === 'true') {
    return 'ci';
  }
  return 'local';
}

/**
 * Check if setup is already complete
 */
function isSetupComplete() {
  const envPath = path.join(rootDir, '.env');

  if (!fs.existsSync(envPath)) {
    return false;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');

  // Check for PGlite mode
  const dbModeMatch = envContent.match(/^DB_MODE=(.+)$/m);
  if (dbModeMatch && dbModeMatch[1].trim() === 'pglite') {
    return true;
  }

  // Check for valid DATABASE_URL
  const dbUrlMatch = envContent.match(/^DATABASE_URL=(.+)$/m);
  if (!dbUrlMatch) {
    return false;
  }

  const dbUrl = dbUrlMatch[1].trim();

  // These are placeholder values that indicate setup is NOT complete
  const placeholderPatterns = [
    'postgresql://username:password@host',
    'postgresql://user:pass@host',
    'postgres://username:password@host',
    'postgres://user:pass@host',
    '@host:5432/database',
    '@host/database',
  ];

  const isPlaceholder = placeholderPatterns.some(pattern =>
    dbUrl.toLowerCase().includes(pattern.toLowerCase())
  );

  if (isPlaceholder || dbUrl.length < 20) {
    return false;
  }

  // Also check SESSION_SECRET exists and has a value
  const sessionSecretMatch = envContent.match(/^SESSION_SECRET=(.+)$/m);
  if (!sessionSecretMatch || sessionSecretMatch[1].trim().length < 10) {
    return false;
  }

  return true;
}

/**
 * Handle Replit environment
 * Let Replit Agent handle database provisioning
 */
function handleReplit() {
  log.title('🚀 NoCodeReviews SaaS - Replit Environment');

  // Check if DATABASE_URL is already set (Replit manages this)
  if (process.env.DATABASE_URL) {
    log.success('DATABASE_URL detected - Replit has provisioned database');
    return true;
  }

  // If no DATABASE_URL, Replit Agent will handle it
  log.info('No DATABASE_URL found - Replit will provision database automatically');
  log.info('');
  log.info('If you need to configure manually:');
  log.info('  1. Click the Secrets tab (🔒)');
  log.info('  2. Add DATABASE_URL from Neon or Supabase');
  log.info('  3. Click Run again');

  return true;
}

/**
 * Handle local environment
 */
function handleLocal() {
  log.title('🚀 NoCodeReviews SaaS Boilerplate');

  log.info('Run the setup wizard to configure your database:');
  console.log('');
  console.log(`  ${colors.cyan}npm run setup${colors.reset}`);
  console.log('');
  log.info('Options available:');
  log.info('  • PGlite (local embedded PostgreSQL - no setup needed)');
  log.info('  • Neon (cloud PostgreSQL - recommended for production)');
  log.info('  • Other (Supabase, local PostgreSQL, etc.)');

  return true;
}

/**
 * Handle CI/CD environment
 */
function handleCI() {
  log.info('CI/CD environment detected - skipping interactive setup');
  log.info('Ensure DATABASE_URL and SESSION_SECRET are set in CI environment');
  return true;
}

/**
 * Main function
 */
async function main() {
  try {
    // Skip if already running setup (prevent recursive loop)
    if (process.env.SETUP_IN_PROGRESS === 'true') {
      return;
    }

    // Skip if running as root (common in Docker)
    if (process.getuid && process.getuid() === 0) {
      return;
    }

    // Check if already setup
    if (isSetupComplete()) {
      log.success('Setup already complete');
      return;
    }

    // Detect environment and handle accordingly
    const env = detectEnvironment();

    switch (env) {
      case 'replit':
        handleReplit();
        break;

      case 'ci':
        handleCI();
        break;

      case 'local':
        handleLocal();
        break;
    }

  } catch (error) {
    // Don't fail npm install
    console.error(`Setup check failed: ${error.message}`);
  }
}

// Run main function
main().catch(() => {
  // Silent fail - don't break npm install
  process.exit(0);
});
