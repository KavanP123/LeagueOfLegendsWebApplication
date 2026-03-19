import type { Config } from 'drizzle-kit'
import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve(__dirname, '../../.env') })

// drizzle-kit is the CLI companion to drizzle-orm
// It reads your schema files and generates SQL migration files
//
// Workflow:
//   1. You change a schema file (e.g., add a column to matches.ts)
//   2. Run: pnpm db:generate  — creates a new SQL migration file in ./drizzle/
//   3. Run: pnpm db:migrate   — applies the migration to your actual database
//   4. Commit both your schema change AND the generated migration file

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required. Did you copy .env.example to .env?')
}

export default {
  schema:      './src/schema/index.ts', // Where your table definitions live
  out:         './drizzle',             // Where migration SQL files get generated
  dialect:     'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
} satisfies Config
