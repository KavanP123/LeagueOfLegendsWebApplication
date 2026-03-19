import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema/index.js'

// This file creates the database client — the object you use to run queries
//
// Two layers:
//   1. 'postgres' (the 'postgres' npm package) — handles the raw TCP connection to PostgreSQL
//   2. 'drizzle' — wraps the connection with type-safe query building
//
// We export a factory function (createDbClient) instead of a module-level singleton
// so that each app (api, etl) creates its own connection pool with its own settings

export function createDbClient(connectionString: string) {
  // Create the connection pool
  // 'max: 10' = at most 10 simultaneous database connections
  // Increase this if you see queries queuing up under load
  const sql = postgres(connectionString, {
    max:             10,
    idle_timeout:    20,  // close idle connections after 20 seconds
    connect_timeout: 10,  // fail fast if postgres isn't responding
  })

  // Wrap with Drizzle
  // Passing 'schema' enables the relational query API:
  //   db.query.matches.findMany({ with: { participants: true } })
  const db = drizzle(sql, {
    schema,
    // Log all SQL in development so you can see what queries are running
    logger: process.env.NODE_ENV === 'development',
  })

  return { db, sql }
}

// TypeScript utility types — other packages import these to annotate function parameters
// Example: function doSomething(db: DbClient) { ... }
export type DbClient = ReturnType<typeof createDbClient>['db']
export type SqlClient = ReturnType<typeof createDbClient>['sql']
