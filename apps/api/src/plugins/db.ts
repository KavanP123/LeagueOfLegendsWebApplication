import fp from 'fastify-plugin'
import type { FastifyInstance } from 'fastify'
import { createDbClient } from '@lol/db'

// ============================================================
// DATABASE PLUGIN
// Connects to PostgreSQL and attaches the db client to the Fastify instance
//
// fp() = fastify-plugin wrapper
// Without fp(): the decorator is only available in the current plugin scope
// With fp():    the decorator is available everywhere in the app
//               (this is Fastify's encapsulation model — always use fp() for shared plugins)
// ============================================================

// TODO: Implement this plugin
// Steps:
// 1. Get DATABASE_URL from environment variables
// 2. Call createDbClient(DATABASE_URL) to create the Drizzle client
// 3. Register the client as a Fastify decorator:
//      fastify.decorate('db', db)
//      fastify.decorate('sql', sql)
// 4. Register a close hook to close the database connection on server shutdown:
//      fastify.addHook('onClose', async () => { await sql.end() })
//
// Why close on shutdown? If you don't, Node.js won't exit cleanly because
// the database connection pool keeps the process alive

export default fp(async function dbPlugin(fastify: FastifyInstance) {
  // TODO: implement database connection and decorator registration
  throw new Error('TODO: implement dbPlugin')
}, { name: 'db' })
