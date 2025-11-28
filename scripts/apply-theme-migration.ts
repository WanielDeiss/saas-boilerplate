/**
 * Apply Theme Tables Migration
 *
 * Adds app_settings and theme_history tables to the database.
 */

import { db } from '../server/db';
import { sql } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

async function applyMigration() {
  try {
    console.log('Reading migration SQL...');
    const sqlContent = fs.readFileSync(
      path.join(process.cwd(), 'add-theme-tables.sql'),
      'utf-8'
    );

    console.log('Applying migration...');
    await db.execute(sql.raw(sqlContent));

    console.log('✓ Migration applied successfully!');
    console.log('✓ Tables created:');
    console.log('  - app_settings');
    console.log('  - theme_history');

    process.exit(0);
  } catch (error) {
    console.error('✗ Migration failed:', error);
    process.exit(1);
  }
}

applyMigration();
