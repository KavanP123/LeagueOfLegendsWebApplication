import fp from 'fastify-plugin'
import type { FastifyInstance } from 'fastify'
import fastifyJwt from '@fastify/jwt'

// ============================================================
// AUTH PLUGIN — JWT (JSON Web Tokens)
//
// What is a JWT?
//   A JWT is a signed token containing user data (e.g., { userId: 123 })
//   The server signs it with a secret key — only the server can create valid tokens
//   Clients store the token (in a cookie or localStorage) and send it with requests
//   The server verifies the signature to authenticate the user
//
// Flow:
//   POST /auth/login  → validates email/password → returns JWT
//   GET  /summoners/me → client sends JWT in Authorization header → server verifies → returns data
//
// @fastify/jwt adds:
//   fastify.jwt.sign({ userId })      → creates a JWT string
//   fastify.jwt.verify(token)         → validates and decodes a JWT
//   request.jwtVerify()               → verifies the JWT on the current request
// ============================================================

// TODO: Implement this plugin
// Steps:
// 1. Register @fastify/jwt with the secret from environment:
//    await fastify.register(fastifyJwt, { secret: process.env.JWT_SECRET })
// 2. Add a 'authenticate' decorator for protecting routes:
//    fastify.decorate('authenticate', async (request, reply) => {
//      try { await request.jwtVerify() }
//      catch (err) { reply.send(err) }
//    })
//
// Usage in routes:
//   fastify.get('/protected-route', { onRequest: [fastify.authenticate] }, handler)

export default fp(async function authPlugin(fastify: FastifyInstance) {
  // TODO: implement JWT plugin registration
  throw new Error('TODO: implement authPlugin')
}, { name: 'auth' })
