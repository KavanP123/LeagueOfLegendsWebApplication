import fp from 'fastify-plugin'
import type { FastifyInstance } from 'fastify'
import Redis from 'ioredis'

// ============================================================
// REDIS PLUGIN
// Connects to Redis and attaches the client to the Fastify instance
// Redis is used for:
//   1. Rate limiter state (shared across ETL workers)
//   2. API response caching (champion stats don't change per request)
// ============================================================

// TODO: Implement this plugin
// Steps:
// 1. Get REDIS_URL from environment: const redisUrl = process.env.REDIS_URL
// 2. Create a Redis client: const redis = new Redis(redisUrl)
// 3. Handle connection errors — ioredis emits 'error' events, log them:
//      redis.on('error', (err) => fastify.log.error({ err }, 'Redis connection error'))
// 4. Register as a decorator: fastify.decorate('redis', redis)
// 5. Close on shutdown: fastify.addHook('onClose', async () => { await redis.quit() })

export default fp(async function redisPlugin(fastify: FastifyInstance) {
  // TODO: implement Redis connection and decorator registration
  throw new Error('TODO: implement redisPlugin')
}, { name: 'redis' })
