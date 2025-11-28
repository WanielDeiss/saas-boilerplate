#!/usr/bin/env node

/**
 * NeonDB Setup Script
 * Automatically creates NeonDB project and database using Neon REST API
 *
 * Uses direct API calls instead of CLI for better reliability
 *
 * Usage:
 *   node scripts/neon-setup.js
 *   NEON_API_KEY=xxx node scripts/neon-setup.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

const NEON_API_BASE = 'https://console.neon.tech/api/v2';

// Colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✔${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✖${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`),
  step: (msg) => console.log(`${colors.magenta}→${colors.reset} ${msg}`),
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
 * Generate secure random secret
 */
function generateSecret() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Make API request to Neon
 */
async function neonApi(endpoint, options = {}) {
  const url = `${NEON_API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || `API error: ${response.status}`);
  }

  return data;
}

/**
 * Verify Neon API key by listing projects
 */
async function verifyApiKey(apiKey, orgId) {
  log.step('Verifying Neon API key...');

  try {
    const data = await neonApi(`/projects?org_id=${orgId}`, { apiKey });
    log.success(`API key verified (${data.projects?.length || 0} existing projects found)`);
    return true;
  } catch (error) {
    log.error(`API key verification failed: ${error.message}`);
    return false;
  }
}

/**
 * Create a new Neon project
 */
async function createProject(apiKey, orgId) {
  const projectName = `saas-boilerplate-${Date.now()}`;
  log.step(`Creating Neon project: ${projectName}...`);

  try {
    const data = await neonApi('/projects', {
      apiKey,
      method: 'POST',
      body: JSON.stringify({
        project: {
          name: projectName,
          org_id: orgId,
          region_id: 'aws-eu-central-1', // Frankfurt - good for EU
          pg_version: 16,
        },
      }),
    });

    const project = data.project;
    const connectionUri = data.connection_uris?.[0]?.connection_uri;

    if (!project?.id) {
      throw new Error('No project ID in response');
    }

    log.success(`Project created: ${project.id}`);

    // If we got a connection URI directly, use it
    if (connectionUri) {
      log.success('Connection string retrieved');
      return { projectId: project.id, connectionString: connectionUri };
    }

    // Otherwise, we need to get it from the branch/endpoint
    return { projectId: project.id, connectionString: null };
  } catch (error) {
    log.error(`Failed to create project: ${error.message}`);
    throw error;
  }
}

/**
 * Get connection string for a project
 */
async function getConnectionString(apiKey, projectId) {
  log.step('Retrieving connection string...');

  try {
    // Get the connection URI from the project's default branch
    const data = await neonApi(`/projects/${projectId}/connection_uri`, {
      apiKey,
      method: 'GET',
    });

    if (data.uri) {
      log.success('Connection string retrieved');
      return data.uri;
    }

    throw new Error('No connection URI in response');
  } catch (error) {
    // Try alternative endpoint
    try {
      const branchesData = await neonApi(`/projects/${projectId}/branches`, { apiKey });
      const defaultBranch = branchesData.branches?.find(b => b.default) || branchesData.branches?.[0];

      if (defaultBranch) {
        const endpointsData = await neonApi(`/projects/${projectId}/endpoints`, { apiKey });
        const endpoint = endpointsData.endpoints?.[0];

        if (endpoint) {
          // Construct connection string
          const host = endpoint.host;
          const dbName = defaultBranch.name === 'main' ? 'neondb' : defaultBranch.name;

          // We need the password - get it from roles
          const rolesData = await neonApi(`/projects/${projectId}/branches/${defaultBranch.id}/roles`, { apiKey });
          const role = rolesData.roles?.find(r => r.name !== 'web_access') || rolesData.roles?.[0];

          if (role) {
            // Get password for role
            const passwordData = await neonApi(
              `/projects/${projectId}/branches/${defaultBranch.id}/roles/${role.name}/reveal_password`,
              { apiKey }
            );

            const password = passwordData.password;
            const connectionString = `postgresql://${role.name}:${password}@${host}/${dbName}?sslmode=require`;

            log.success('Connection string retrieved');
            return connectionString;
          }
        }
      }
    } catch (innerError) {
      // Ignore inner error, throw original
    }

    log.error(`Failed to get connection string: ${error.message}`);
    throw error;
  }
}

/**
 * Create .env file with database URL and secrets
 */
function createEnvFile(databaseUrl) {
  const envPath = path.join(rootDir, '.env');

  log.step('Generating secure secrets...');
  const sessionSecret = generateSecret();
  const jwtSecret = generateSecret();

  const envContent = `# ==============================================================================
# REQUIRED CONFIGURATION
# ==============================================================================
# Auto-generated by setup script on ${new Date().toISOString()}

# Database (NeonDB)
DATABASE_URL=${databaseUrl}

# Session Secret (auto-generated)
SESSION_SECRET=${sessionSecret}

# JWT Secret (auto-generated)
JWT_SECRET=${jwtSecret}

# Server Configuration
NODE_ENV=development
PORT=5000
APP_URL=http://localhost:5000

# Authentication Provider
AUTH_PROVIDER=email

# ==============================================================================
# OPTIONAL SERVICES (add when needed)
# ==============================================================================

# Stripe (Billing & Subscriptions)
# Get from: https://dashboard.stripe.com/test/apikeys
# STRIPE_SECRET_KEY=sk_test_...
# STRIPE_PUBLISHABLE_KEY=pk_test_...
# STRIPE_WEBHOOK_SECRET=whsec_...
# STRIPE_PRICE_ID_PRO_MONTHLY=price_...
# STRIPE_PRICE_ID_PRO_YEARLY=price_...
# STRIPE_PRICE_ID_ULTRA_MONTHLY=price_...
# STRIPE_PRICE_ID_ULTRA_YEARLY=price_...

# Resend (Email Service)
# Get from: https://resend.com/api-keys
# RESEND_API_KEY=re_...
# RESEND_FROM_EMAIL=noreply@yourdomain.com
# RESEND_FROM_NAME=Your App Name

# OpenAI (AI Features)
# Get from: https://platform.openai.com/api-keys
# OPENAI_API_KEY=sk-proj-...
`;

  fs.writeFileSync(envPath, envContent);
  log.success('.env file created');
  log.success('SESSION_SECRET generated');
  log.success('JWT_SECRET generated');

  return true;
}

/**
 * Update existing .env file with database URL
 */
function updateEnvFile(databaseUrl) {
  const envPath = path.join(rootDir, '.env');

  if (!fs.existsSync(envPath)) {
    return createEnvFile(databaseUrl);
  }

  let envContent = fs.readFileSync(envPath, 'utf8');
  envContent = envContent.replace(/^DATABASE_URL=.*$/m, `DATABASE_URL=${databaseUrl}`);
  fs.writeFileSync(envPath, envContent);

  log.success('DATABASE_URL updated in .env');
  return true;
}

/**
 * Main automatic setup function
 */
async function automaticSetup(apiKey, orgId) {
  log.title('🚀 Automatic NeonDB Setup');

  try {
    // 1. Verify API key
    if (!(await verifyApiKey(apiKey, orgId))) {
      return { success: false };
    }

    // 2. Create project
    const { projectId, connectionString: directUri } = await createProject(apiKey, orgId);

    // 3. Get connection string (if not already returned)
    let connectionString = directUri;
    if (!connectionString) {
      connectionString = await getConnectionString(apiKey, projectId);
    }

    // 4. Update .env file
    updateEnvFile(connectionString);

    log.title('✨ NeonDB Setup Complete!');
    log.success(`Project ID: ${projectId}`);
    log.info('View your project: https://console.neon.tech');

    return { success: true, connectionString };
  } catch (error) {
    log.error(`Setup failed: ${error.message}`);
    return { success: false };
  }
}

/**
 * Manual setup fallback
 */
async function manualSetup() {
  log.title('📝 Manual Database Setup');

  log.info('Get your connection string from:');
  log.info('https://console.neon.tech → Your Project → Connection Details');
  console.log();

  const databaseUrl = await prompt('Enter your DATABASE_URL: ');

  if (!databaseUrl || (!databaseUrl.startsWith('postgres://') && !databaseUrl.startsWith('postgresql://'))) {
    log.error('Invalid DATABASE_URL format');
    log.info('Format: postgresql://user:pass@host/database?sslmode=require');
    return { success: false };
  }

  updateEnvFile(databaseUrl);

  log.title('✨ Database Configuration Complete!');
  return { success: true, connectionString: databaseUrl };
}

/**
 * Main function
 */
async function main() {
  log.title('🗄️  NeonDB Setup');

  // Check for API key in environment or prompt
  let apiKey = process.env.NEON_API_KEY;
  let orgId = process.env.NEON_ORG_ID;

  if (!apiKey) {
    log.info('For automatic setup, you need a Neon API key and Organization ID');
    log.info('');
    log.info('Get them from: https://console.neon.tech/app/settings/api-keys');
    log.info('Organization ID: https://console.neon.tech/app/settings → Copy org ID from URL or settings');
    console.log();

    apiKey = await prompt('Enter your NEON_API_KEY (or press Enter for manual setup): ');
  }

  if (apiKey && apiKey.trim()) {
    apiKey = apiKey.trim();

    // Validate format
    if (!apiKey.startsWith('neon_api_') && !apiKey.startsWith('napi_')) {
      log.warning('API key format looks unusual (expected neon_api_ or napi_ prefix)');
      const proceed = await prompt('Continue anyway? (y/N): ');
      if (proceed.toLowerCase() !== 'y') {
        return await manualSetup();
      }
    }

    // Get org ID if not set
    if (!orgId) {
      log.info('');
      log.info('You also need your Organization ID.');
      log.info('Find it at: https://console.neon.tech/app/settings/profile');
      log.info('(Look for "org-" in the URL or settings page)');
      console.log();
      orgId = await prompt('Enter your NEON_ORG_ID (e.g., org-xxx-xxx): ');
    }

    if (!orgId || !orgId.trim()) {
      log.warning('No Organization ID provided');
      return await manualSetup();
    }

    orgId = orgId.trim();

    const result = await automaticSetup(apiKey, orgId);

    if (!result.success) {
      log.warning('Automatic setup failed - falling back to manual setup');
      console.log();
      return await manualSetup();
    }

    return result;
  } else {
    return await manualSetup();
  }
}

// Run
main()
  .then((result) => {
    if (result.success) {
      console.log();
      log.info('Next step: Run "npm run db:push" to initialize the database schema');
      process.exit(0);
    } else {
      process.exit(1);
    }
  })
  .catch((error) => {
    log.error(`Unexpected error: ${error.message}`);
    process.exit(1);
  });
