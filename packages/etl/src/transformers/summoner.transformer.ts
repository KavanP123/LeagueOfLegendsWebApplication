import type { RiotSummonerDto, RiotAccountDto, RiotLeagueEntryDto } from '@lol/riot-client'
import type { NewSummoner, NewRankedEntry } from '@lol/db'

// ============================================================
// SUMMONER TRANSFORMER
// Maps Riot summoner API responses to DB row shapes
// ============================================================

// TODO: Implement this function
// Merges summoner data (summonerId, level, icon) + account data (gameName, tagLine, puuid)
// into a single NewSummoner row
//
// Why two sources? Riot split their APIs:
//   - Summoner V4: gives summonerId, level, profileIconId
//   - Account V1:  gives gameName, tagLine (Riot ID)
// You need both to have complete summoner info
export function transformSummoner(
  summoner: RiotSummonerDto,
  account:  RiotAccountDto,
  regionId: number,
): NewSummoner {
  // TODO: return a NewSummoner shaped object
  // Fields to map:
  //   puuid:          account.puuid
  //   summonerId:     summoner.id
  //   accountId:      summoner.accountId
  //   regionId:       regionId
  //   gameName:       account.gameName
  //   tagLine:        account.tagLine
  //   summonerLevel:  summoner.summonerLevel
  //   profileIconId:  summoner.profileIconId
  //   revisionDate:   summoner.revisionDate
  //   lastCrawledAt:  new Date()
  throw new Error('TODO: implement transformSummoner()')
}

// TODO: Implement this function
// Maps a Riot ranked entry response to a NewRankedEntry DB row
export function transformRankedEntry(
  entry:      RiotLeagueEntryDto,
  summonerId: number,
): NewRankedEntry {
  // TODO: return a NewRankedEntry shaped object
  // Fields to map:
  //   summonerId:  summonerId (passed in — our internal ID, not Riot's)
  //   queueType:   entry.queueType
  //   tier:        entry.tier
  //   division:    entry.rank  (Riot calls it 'rank', we call it 'division' for clarity)
  //   lp:          entry.leaguePoints
  //   wins:        entry.wins
  //   losses:      entry.losses
  //   hotStreak:   entry.hotStreak
  //   veteran:     entry.veteran
  //   freshBlood:  entry.freshBlood
  //   inactive:    entry.inactive
  throw new Error('TODO: implement transformRankedEntry()')
}
