#!/usr/bin/env node

/**
 * Cross-Platform Setup Script
 * Works on Windows, macOS, and Linux
 *
 * Usage: npm run setup
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';
import { execSync } from 'child_process';
import crypto from 'crypto';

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
  magenta: '\x1b[35m',
  dim: '\x1b[2m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✔${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✖${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`),
  step: (num, msg) => console.log(`${colors.magenta}[${num}]${colors.reset} ${msg}`),
  dim: (msg) => console.log(`${colors.dim}${msg}${colors.reset}`),
};

/**
 * Prompt user for input
 */
function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

/**
 * Generate cryptographically secure secret
 */
function generateSecret() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Run a command
 */
function runCommand(cmd, options = {}) {
  try {
    return execSync(cmd, {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options
    });
  } catch (error) {
    if (!options.ignoreError) {
      throw error;
    }
    return null;
  }
}

/**
 * Run db:push for schema migration
 */
function runDbPush() {
  try {
    const output = execSync('npm run db:push', {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: 'pipe',
    });

    if (output.includes('Error:') || output.includes('error:') || output.includes('ENOTFOUND') || output.includes('ECONNREFUSED')) {
      console.log(output);
      return false;
    }

    console.log(output);
    return true;
  } catch (error) {
    if (error.stdout) console.log(error.stdout);
    if (error.stderr) console.error(error.stderr);
    return false;
  }
}

/**
 * Validate DATABASE_URL format
 */
function validateDatabaseUrl(url) {
  if (!url || url.length < 20) {
    return { valid: false, error: 'URL is too short' };
  }

  if (url.startsWith('napi_') || url.startsWith('neon_api_')) {
    return { valid: false, error: 'This looks like a Neon API key, not a DATABASE_URL.' };
  }

  if (!url.startsWith('postgres://') && !url.startsWith('postgresql://')) {
    return { valid: false, error: 'DATABASE_URL must start with postgresql:// or postgres://' };
  }

  try {
    const parsed = new URL(url);
    if (!parsed.hostname || parsed.hostname === 'host') {
      return { valid: false, error: 'Invalid hostname in DATABASE_URL' };
    }
    if (!parsed.pathname || parsed.pathname === '/') {
      return { valid: false, error: 'DATABASE_URL must include a database name' };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Create or update .env file
 */
function updateEnvFile(updates) {
  const envPath = path.join(rootDir, '.env');
  const envExamplePath = path.join(rootDir, '.env.example');

  let envContent = '';

  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  } else if (fs.existsSync(envExamplePath)) {
    envContent = fs.readFileSync(envExamplePath, 'utf8');
  } else {
    // Create minimal .env
    envContent = `# NoCodeReviews SaaS Boilerplate
# Generated on ${new Date().toISOString()}

NODE_ENV=development
PORT=5000

# Database Configuration
# DB_MODE=pglite  # or 'neon'
# DATABASE_URL=   # Required for Neon mode

# Session & Auth
SESSION_SECRET=
JWT_SECRET=

# Optional Services
# STRIPE_SECRET_KEY=
# RESEND_API_KEY=
# OPENAI_API_KEY=
`;
  }

  // Apply updates
  for (const [key, value] of Object.entries(updates)) {
    const regex = new RegExp(`^${key}=.*$`, 'm');
    if (envContent.match(regex)) {
      envContent = envContent.replace(regex, `${key}=${value}`);
    } else {
      // Add new key
      envContent += `\n${key}=${value}`;
    }
  }

  fs.writeFileSync(envPath, envContent);
}

/**
 * Setup PGlite (local embedded PostgreSQL)
 */
async function setupPglite() {
  log.title('🗄️  Setting up PGlite (Local Database)');

  log.info('PGlite is an embedded PostgreSQL that runs entirely in Node.js.');
  log.info('No external database server required!');
  log.dim('  • Data stored in: ./data/pglite/');
  log.dim('  • Perfect for local development');
  log.dim('  • Switch to Neon for production');
  console.log('');

  // Update .env with PGlite mode
  const sessionSecret = generateSecret();
  const jwtSecret = generateSecret();

  updateEnvFile({
    DB_MODE: 'pglite',
    SESSION_SECRET: sessionSecret,
    JWT_SECRET: jwtSecret,
  });

  log.success('DB_MODE set to pglite');
  log.success('SESSION_SECRET generated');
  log.success('JWT_SECRET generated');

  // Create data directory
  const dataDir = path.join(rootDir, 'data', 'pglite');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    log.success('Created data directory: ./data/pglite/');
  }

  // Add data directory to .gitignore if not already
  const gitignorePath = path.join(rootDir, '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    let gitignore = fs.readFileSync(gitignorePath, 'utf8');
    if (!gitignore.includes('data/pglite')) {
      gitignore += '\n# PGlite local database\ndata/pglite/\n';
      fs.writeFileSync(gitignorePath, gitignore);
      log.success('Added data/pglite/ to .gitignore');
    }
  }

  return true;
}

/**
 * Setup Neon with API key (auto-create database)
 */
async function setupNeonWithApi() {
  log.title('🚀 Neon Auto-Setup');

  console.log('  You need two things from Neon:');
  console.log('');
  console.log('  1. API Key: https://console.neon.tech/app/settings/api-keys');
  console.log('  2. Organization ID: Look for "org-xxx" in your Neon console URL');
  console.log('');

  const apiKey = await prompt('Enter your NEON_API_KEY: ');
  if (!apiKey) {
    log.warning('No API key provided');
    return false;
  }

  const orgId = await prompt('Enter your NEON_ORG_ID (e.g., org-xxx-xxx): ');
  if (!orgId) {
    log.warning('No Organization ID provided');
    return false;
  }

  log.info('Running Neon auto-setup...');

  try {
    process.env.NEON_API_KEY = apiKey;
    process.env.NEON_ORG_ID = orgId;
    runCommand('node scripts/neon-setup.js');

    // Re-read .env to verify DATABASE_URL was set
    const envContent = fs.readFileSync(path.join(rootDir, '.env'), 'utf8');
    const dbMatch = envContent.match(/^DATABASE_URL=(.+)$/m);

    if (dbMatch && dbMatch[1].startsWith('postgres')) {
      log.success('Neon database created successfully');

      // Generate secrets if not already set
      if (!envContent.includes('SESSION_SECRET=') || envContent.match(/SESSION_SECRET=$/m)) {
        updateEnvFile({
          DB_MODE: 'neon',
          SESSION_SECRET: generateSecret(),
          JWT_SECRET: generateSecret(),
        });
        log.success('Secrets generated');
      }

      return true;
    }
  } catch (e) {
    log.error(`Neon auto-setup failed: ${e.message}`);
  }

  return false;
}

/**
 * Setup Neon with manual DATABASE_URL
 */
async function setupNeonManual() {
  log.title('📝 Neon Manual Setup');

  console.log('  Get your connection string from:');
  console.log('  https://console.neon.tech → Your Project → Connection Details');
  console.log('');
  console.log('  Format: postgresql://user:pass@host/database?sslmode=require');
  console.log('');

  let dbUrl = '';
  while (true) {
    dbUrl = await prompt('Paste your DATABASE_URL: ');
    const validation = validateDatabaseUrl(dbUrl);
    if (validation.valid) break;
    log.error(validation.error);
    console.log('');
  }

  const sessionSecret = generateSecret();
  const jwtSecret = generateSecret();

  updateEnvFile({
    DB_MODE: 'neon',
    DATABASE_URL: dbUrl,
    SESSION_SECRET: sessionSecret,
    JWT_SECRET: jwtSecret,
  });

  log.success('DATABASE_URL configured');
  log.success('SESSION_SECRET generated');
  log.success('JWT_SECRET generated');

  return true;
}

/**
 * Setup other database (Supabase, local PostgreSQL, etc.)
 */
async function setupOtherDatabase() {
  log.title('📝 Database Setup');

  console.log('  Enter your PostgreSQL connection string.');
  console.log('');
  console.log('  Examples:');
  console.log('  • Supabase: postgresql://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:6543/postgres');
  console.log('  • Local:    postgresql://localhost:5432/myapp');
  console.log('');

  let dbUrl = '';
  while (true) {
    dbUrl = await prompt('Enter your DATABASE_URL: ');
    const validation = validateDatabaseUrl(dbUrl);
    if (validation.valid) break;
    log.error(validation.error);
    console.log('');
  }

  const sessionSecret = generateSecret();
  const jwtSecret = generateSecret();

  updateEnvFile({
    DB_MODE: 'neon', // Use Neon driver for any PostgreSQL
    DATABASE_URL: dbUrl,
    SESSION_SECRET: sessionSecret,
    JWT_SECRET: jwtSecret,
  });

  log.success('DATABASE_URL configured');
  log.success('SESSION_SECRET generated');
  log.success('JWT_SECRET generated');

  return true;
}

/**
 * Main setup function
 */
async function main() {
  console.log('');
  log.title('🚀 NoCodeReviews SaaS Boilerplate - Setup');

  // Check if already configured
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const dbMode = envContent.match(/^DB_MODE=(.+)$/m)?.[1];
    const dbUrl = envContent.match(/^DATABASE_URL=(.+)$/m)?.[1];

    if (dbMode === 'pglite' || (dbUrl && dbUrl.startsWith('postgres'))) {
      log.success('Configuration already exists');

      const reconfigure = await prompt('Reconfigure? (y/N): ');
      if (reconfigure.toLowerCase() !== 'y') {
        log.info('Using existing configuration');

        // Just run db:push
        log.step('1/1', 'Pushing database schema...');
        if (runDbPush()) {
          log.success('Database schema updated');
          console.log('');
          log.title('✨ Ready!');
          log.success('Run: npm run dev');
        } else {
          log.error('Database push failed - check your configuration');
        }
        return;
      }
    }
  }

  // Database setup menu
  log.step('1/2', 'Database Setup');
  console.log('');
  console.log('  How would you like to set up your database?');
  console.log('');
  console.log(`  ${colors.green}1)${colors.reset} PGlite - Local embedded PostgreSQL ${colors.dim}(recommended for getting started)${colors.reset}`);
  console.log(`     ${colors.dim}No external database needed. Data stored locally.${colors.reset}`);
  console.log('');
  console.log(`  ${colors.blue}2)${colors.reset} Neon - Cloud PostgreSQL ${colors.dim}(recommended for production)${colors.reset}`);
  console.log(`     ${colors.dim}Free tier available. Auto-create with API key.${colors.reset}`);
  console.log('');
  console.log(`  ${colors.blue}3)${colors.reset} Neon - Enter DATABASE_URL manually`);
  console.log(`     ${colors.dim}If you already have a Neon project.${colors.reset}`);
  console.log('');
  console.log(`  ${colors.yellow}4)${colors.reset} Other - Supabase, local PostgreSQL, etc.`);
  console.log(`     ${colors.dim}Enter any PostgreSQL connection string.${colors.reset}`);
  console.log('');

  const choice = await prompt('Choose option (1-4): ');
  console.log('');

  let success = false;

  switch (choice) {
    case '1':
      success = await setupPglite();
      break;
    case '2':
      success = await setupNeonWithApi();
      if (!success) {
        log.info('Falling back to manual entry...');
        success = await setupNeonManual();
      }
      break;
    case '3':
      success = await setupNeonManual();
      break;
    case '4':
      success = await setupOtherDatabase();
      break;
    default:
      log.error('Invalid option');
      process.exit(1);
  }

  if (!success) {
    log.error('Setup failed');
    process.exit(1);
  }

  // Initialize database schema
  console.log('');
  log.step('2/2', 'Initializing database schema...');

  // For PGlite, we need to run the app once to initialize
  const envContent = fs.readFileSync(envPath, 'utf8');
  const dbMode = envContent.match(/^DB_MODE=(.+)$/m)?.[1];

  if (dbMode === 'pglite') {
    log.info('PGlite will initialize on first run');
    log.success('Schema will be pushed on startup');
  } else {
    if (!runDbPush()) {
      console.log('');
      log.error('Database initialization failed');
      log.info('Check your DATABASE_URL and try: npm run db:push');
      process.exit(1);
    }
    log.success('Database schema created');
  }

  // Done!
  console.log('');
  log.title('🎉 Setup Complete!');
  console.log('');
  log.success('Your SaaS boilerplate is ready!');
  console.log('');
  console.log('  Next steps:');
  console.log('  1. Start the dev server:  npm run dev');
  console.log('  2. Open browser:          http://localhost:5000');
  console.log('  3. Register first user (becomes admin)');
  console.log('');
  console.log('  Optional - Add API keys to .env for full features:');
  console.log('  - STRIPE_SECRET_KEY      (billing)');
  console.log('  - RESEND_API_KEY         (emails)');
  console.log('  - OPENAI_API_KEY         (AI features)');
  console.log('');
}

// Run
main().catch((error) => {
  log.error(`Setup failed: ${error.message}`);
  process.exit(1);
});
