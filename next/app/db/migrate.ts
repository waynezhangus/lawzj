import path from 'node:path';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './drizzle';

/**
 * Applies any SQL files in ./drizzle that the database hasn't seen yet.
 * Each run is one transaction, so a failing migration changes nothing.
 */
export async function runMigrations() {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });
}
