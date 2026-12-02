/**
 * Runs once when the server starts, before it accepts requests: brings the
 * database schema up to date (see app/db/migrate.ts).
 *
 * In production a failed migration stops the app from starting, so the deploy
 * fails loudly instead of serving pages against the wrong schema. In
 * development it only logs, so pages that don't use the database still work.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  // `next build` (in CI) has no database.
  if (process.env.NEXT_PHASE === 'phase-production-build') return;

  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL is not set: skipping database migrations.');
    return;
  }

  const { runMigrations } = await import('./app/db/migrate');
  if (process.env.NODE_ENV === 'production') {
    await runMigrations();
    return;
  }
  try {
    await runMigrations();
  } catch (error) {
    console.error('Database migrations failed; pages that use the database will not work.', error);
  }
}
