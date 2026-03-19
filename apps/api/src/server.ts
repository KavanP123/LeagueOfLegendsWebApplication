import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'

import dbPlugin    from './plugins/db.js'
import redisPlugin from './plugins/redis.js'
import authPlugin  from './plugins/auth.js'

import championRoutes from './routes/champions/index.js'
import summonerRoutes from './routes/summoners/index.js'

// ============================================================
// FASTIFY SERVER BOOTSTRAP
//
// Fastify's startup order matters:
//   1. Create the Fastify instance (with logging)
//   2. Register infrastructure plugins (db, redis) FIRST
//      because routes depend on fastify.db and fastify.redis
//   3. Register HTTP middleware (cors, rate-limit)
//   4. Register API documentation (swagger)
//   5. Register routes LAST
//      Fastify loads plugins in the order you register them
// ============================================================

const server = Fastify({
  // Pino is Fastify's built-in structured logger (JSON format)
  // In development, use 'pino-pretty' for human-readable logs
  logger: {
    level: process.env.LOG_LEVEL ?? 'info',
    transport: process.env.NODE_ENV === 'development'
      ? { target: 'pino-pretty' }
      : undefined,
  },
})

async function start() {
  // --------------------------------------------------------
  // INFRASTRUCTURE PLUGINS — must be first
  // --------------------------------------------------------
  await server.register(dbPlugin)
  await server.register(redisPlugin)
  await server.register(authPlugin)

  // --------------------------------------------------------
  // HTTP MIDDLEWARE
  // --------------------------------------------------------

  // CORS: allows the Next.js frontend (localhost:3000) to call this API (localhost:3001)
  // Without this, browsers block cross-origin requests
  await server.register(cors, {
    origin: process.env.ALLOWED_ORIGIN ?? 'http://localhost:3000',
  })

  // Rate limiting: protect public endpoints from abuse
  // 100 requests per minute per IP address
  await server.register(rateLimit, {
    max:      100,
    timeWindow: '1 minute',
    redis: server.redis,  // store rate limit counters in Redis (shared across instances)
  })

  // --------------------------------------------------------
  // API DOCUMENTATION — available at http://localhost:3001/docs
  // Fastify generates this automatically from the TypeBox schemas in your routes
  // --------------------------------------------------------
  await server.register(swagger, {
    openapi: {
      info: { title: 'LoL Stats API', version: '0.1.0', description: 'League of Legends statistics API' },
    },
  })
  await server.register(swaggerUi, { routePrefix: '/docs' })

  // --------------------------------------------------------
  // ROUTES — register with a URL prefix
  // --------------------------------------------------------
  await server.register(championRoutes, { prefix: '/api/v1' })
  await server.register(summonerRoutes, { prefix: '/api/v1' })

  // --------------------------------------------------------
  // START LISTENING
  // --------------------------------------------------------
  const port = Number(process.env.API_PORT ?? 3001)

  try {
    await server.listen({ port, host: '0.0.0.0' })
    // host: '0.0.0.0' allows connections from other machines (needed inside Docker)
  } catch (err) {
    server.log.error(err)
    process.exit(1)
  }
}

start()
