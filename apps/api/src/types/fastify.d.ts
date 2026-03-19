import type { DbClient, SqlClient } from '@lol/db'
import type { Redis } from 'ioredis'

// ============================================================
// FASTIFY TYPE AUGMENTATION
// Extends Fastify's built-in types to include our custom decorators
//
// Decorators let you attach custom properties to the Fastify instance
// so they're available inside every route handler via 'fastify.db', 'fastify.redis', etc.
//
// Without this file: TypeScript would say "Property 'db' does not exist on type 'FastifyInstance'"
// With this file:    TypeScript knows 'fastify.db' is a DbClient — fully typed
// ============================================================

declare module 'fastify' {
  interface FastifyInstance {
    db:    DbClient   // the Drizzle database client
    sql:   SqlClient  // the raw postgres client (for materialized view refreshes)
    redis: Redis      // the Redis client (for caching)
  }
}
