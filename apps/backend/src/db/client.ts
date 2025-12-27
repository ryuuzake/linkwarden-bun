import { drizzle } from 'drizzle-orm/bun-sqlite';
import BunDatabase from 'bun:sqlite';
import * as schema from './schema';

const dbPath = process.env.DATABASE_PATH || './data/database.sqlite';

// Create SQLite database instance
const sqlite = new BunDatabase(dbPath);

// Enable foreign keys constraint enforcement
sqlite.run('PRAGMA foreign_keys = ON;');

// Create Drizzle instance with schema for relational queries
export const db = drizzle({
  client: sqlite,
  schema,
  casing: 'snake_case',
});

// Export sqlite client for direct access if needed
export { sqlite as BunDatabase };

// Type-safe database instance
export type Database = typeof db;