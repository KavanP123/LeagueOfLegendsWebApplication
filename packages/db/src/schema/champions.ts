import { integer, smallint, varchar } from 'drizzle-orm/pg-core'
import { leagueSchema } from './regions.js'
import { patches } from './patches.js'

// ============================================================
// champions
// Every playable champion in the game
// Populated and updated from Riot's Data Dragon static data API
// Data Dragon URL: https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/champion.json
// ============================================================
export const champions = leagueSchema.table('champions', {
  // Riot's actual champion ID (e.g., 103 = Ahri, 51 = Caitlyn, 1 = Annie)
  // We use Riot's ID as our primary key — NOT an auto-generated one
  // This means we never need to translate between Riot's IDs and ours
  // integer = 32-bit, max 2,147,483,647 — plenty for champion IDs
  id: integer('id').primaryKey(),

  // The internal key used in the API and image URLs (e.g., 'Ahri', 'MissFortune')
  // Note: no spaces — used in Data Dragon image URLs like:
  //   https://ddragon.leagueoflegends.com/cdn/14.10.1/img/champion/MissFortune.png
  key: varchar('key', { length: 64 }).notNull().unique(),

  // The display name shown to users (e.g., 'Ahri', 'Miss Fortune')
  name: varchar('name', { length: 64 }).notNull(),

  // The champion's flavor title (e.g., 'the Nine-Tailed Fox')
  title: varchar('title', { length: 128 }),

  // Which patch version this champion data was last synced from Data Dragon
  // .references(() => patches.id) = foreign key constraint
  // PostgreSQL will reject any insert where patchId doesn't exist in the patches table
  // () => patches.id uses an arrow function to avoid circular import issues
  patchId: smallint('patch_id').references(() => patches.id),
})

export type Champion    = typeof champions.$inferSelect
export type NewChampion = typeof champions.$inferInsert
