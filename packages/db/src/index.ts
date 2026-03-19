// Main entry point for the @lol/db package
// Other packages import from here:
//   import { createDbClient, champions, matches } from '@lol/db'

export { createDbClient } from './client.js'
export type { DbClient, SqlClient } from './client.js'

// All table definitions and TypeScript types
export * from './schema/index.js'

// Relations (needed for the db client's relational query API)
export * from './relations.js'
