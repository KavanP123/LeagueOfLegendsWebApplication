import PgBoss from 'pg-boss'
import type { DbClient, SqlClient } from '@lol/db'
import type { RiotClient } from '@lol/riot-client'
import { refreshAllAggregates } from './workers/refresh-aggregates.js'
import { ingestMatchesForSummoner } from './workers/ingest-matches.js'

// ============================================================
// PG-BOSS SCHEDULER
// pg-boss uses PostgreSQL itself as a job queue — no extra infrastructure needed
// It creates its own tables in your database to store job queues and schedules
//
// Why pg-boss instead of a cron job?
//   - Jobs persist across restarts (if the process crashes, unfinished jobs retry)
//   - Built-in deduplication (won't insert the same match twice)
//   - Concurrency control (limit how many workers process in parallel)
//   - Dead letter queue (failed jobs after max retries go to a review queue)
//   - Cron scheduling built in (no need for system cron or setInterval)
//
// Job types we create:
//   'ingest-matches':     queued for each summoner, processes their recent matches
//   'refresh-aggregates': runs on a cron every 2 hours
// ============================================================

// TODO: Implement this function
// Creates and configures a PgBoss instance and registers all job handlers
//
// Steps:
// 1. Create boss: const boss = new PgBoss(connectionString)
// 2. Start boss: await boss.start()  ← this creates the pg-boss tables in your DB
// 3. Register the aggregate refresh job on a cron:
//      await boss.schedule('refresh-aggregates', '0 */2 * * *')  ← every 2 hours
//      await boss.work('refresh-aggregates', async () => { await refreshAllAggregates(sql) })
// 4. Register the match ingestion worker:
//      await boss.work('ingest-matches', { teamSize: 1, teamConcurrency: 3 }, async ([job]) => {
//        const { summonerId, puuid, region } = job.data
//        await ingestMatchesForSummoner(db, client, summonerId, puuid, region)
//      })
// 5. Return the boss instance (so callers can send jobs)
//
// teamConcurrency: 3 means pg-boss processes 3 ingest-matches jobs simultaneously
// This is safe because our rate limiter coordinates across all workers via Redis
export async function createScheduler(
  connectionString: string,
  db:     DbClient,
  sql:    SqlClient,
  client: RiotClient,
): Promise<PgBoss> {
  throw new Error('TODO: implement createScheduler()')
}

// TODO: Implement this function
// Queue a job to ingest matches for a specific summoner
// Call this after crawling a summoner — they get added to the work queue
//
// pg-boss deduplication: if a job with the same 'key' already exists in the queue,
// the new one is ignored — prevents the same summoner from being queued multiple times
export async function queueSummonerIngestion(
  boss:       PgBoss,
  summonerId: number,
  puuid:      string,
  region:     string,
): Promise<void> {
  // TODO:
  // await boss.send('ingest-matches', { summonerId, puuid, region }, {
  //   singletonKey: `summoner-${summonerId}`,  // deduplication key
  //   retryLimit:   3,
  // })
  throw new Error('TODO: implement queueSummonerIngestion()')
}
