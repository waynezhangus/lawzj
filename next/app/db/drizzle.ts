import { drizzle } from 'drizzle-orm/node-postgres';

export const db = drizzle({
  connection: {
    connectionString: process.env.DATABASE_URL,
    // A small pool suits the 2 GB server; fail fast instead of hanging if the
    // database is unreachable.
    max: 5,
    connectionTimeoutMillis: 5000,
  },
  casing: 'snake_case',
});
