import { defineConfig, type Config } from "drizzle-kit";

// Determine database mode
const DB_MODE = process.env.DB_MODE || (process.env.DATABASE_URL ? 'neon' : 'pglite');

function getConfig(): Config {
  // For PGlite mode
  if (DB_MODE === 'pglite') {
    const pgliteDataDir = process.env.PGLITE_DATA_DIR || './data/pglite';

    return defineConfig({
      out: "./migrations",
      schema: "./shared/schema.ts",
      dialect: "postgresql",
      driver: "pglite",
      dbCredentials: {
        url: pgliteDataDir,
      },
    });
  }

  // For Neon/PostgreSQL mode
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set for Neon mode. Run 'npm run setup' to configure.");
  }

  return defineConfig({
    out: "./migrations",
    schema: "./shared/schema.ts",
    dialect: "postgresql",
    dbCredentials: {
      url: process.env.DATABASE_URL,
    },
  });
}

export default getConfig();
