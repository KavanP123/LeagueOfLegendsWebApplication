// TypeScript type definitions for Riot API responses
// These match the exact shape of JSON that Riot's API returns
// Having these types means TypeScript will catch if you try to access a field that doesn't exist

// ============================================================
// MATCH V5 API
// Endpoint: GET /lol/match/v5/matches/{matchId}
// Docs: https://developer.riotgames.com/apis#match-v5/GET_getMatch
// ============================================================

export interface RiotMatchDto {
  metadata: {
    dataVersion:  string
    matchId:      string
    participants: string[]  // array of puuids (10 for SR, 10 for ARAM)
  }
  info: RiotMatchInfoDto
}

export interface RiotMatchInfoDto {
  gameCreation:       number  // Unix timestamp (ms) when lobby was created
  gameDuration:       number  // Game length in seconds (post-patch 11.20) or ms (pre-patch)
  gameEndTimestamp:   number  // Unix timestamp (ms)
  gameId:             number
  gameMode:           string  // 'CLASSIC', 'ARAM', 'URF', etc.
  gameName:           string
  gameStartTimestamp: number  // Unix timestamp (ms) when the game started
  gameType:           string  // 'MATCHED_GAME', 'TUTORIAL_GAME', 'CUSTOM_GAME'
  gameVersion:        string  // e.g., '14.10.484.7380'
  mapId:              number  // 11 = Summoner's Rift, 12 = ARAM
  participants:       RiotParticipantDto[]
  platformId:         string  // e.g., 'NA1'
  queueId:            number  // 420, 440, 450, etc.
  teams:              RiotTeamDto[]
  tournamentCode?:    string  // only present in tournament games
}

export interface RiotParticipantDto {
  // Identity
  puuid:            string
  summonerId:       string
  riotIdGameName:   string
  riotIdTagline:    string
  summonerName:     string  // deprecated but still present
  summonerLevel:    number
  profileIcon:      number
  participantId:    number  // 1-10, position in the participants array
  teamId:           number  // 100 or 200

  // Champion
  championId:        number
  championName:      string
  champLevel:        number
  champExperience:   number
  championTransform: number  // 0 for most; used for Kayn's form (1=Slayer, 2=Darkin)

  // Role
  teamPosition:       string  // 'TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY' or '' for ARAM
  individualPosition: string
  lane:               string  // 'TOP', 'JUNGLE', 'MID', 'BOTTOM', 'NONE'
  role:               string  // 'DUO', 'NONE', 'SOLO', 'DUO_CARRY', 'DUO_SUPPORT'

  // Result
  win:                      boolean
  gameEndedInEarlySurrender: boolean  // remake (< 3 min)
  gameEndedInSurrender:      boolean
  teamEarlySurrendered:      boolean

  // Combat stats
  kills:   number
  deaths:  number
  assists: number
  killingSprees:      number
  largestKillingSpree: number
  largestMultiKill:   number
  doubleKills:  number
  tripleKills:  number
  quadraKills:  number
  pentaKills:   number

  // Damage
  totalDamageDealt:              number
  totalDamageDealtToChampions:   number
  physicalDamageDealtToChampions: number
  magicDamageDealtToChampions:   number
  trueDamageDealtToChampions:    number
  totalDamageTaken:              number
  damageSelfMitigated:           number

  // Economy
  goldEarned:          number
  goldSpent:           number
  totalMinionsKilled:  number  // lane minions
  neutralMinionsKilled: number // jungle camps
  // CS = totalMinionsKilled + neutralMinionsKilled

  // Vision
  visionScore:                number
  wardsPlaced:                number
  wardsKilled:                number
  visionWardsBoughtInGame:    number  // control wards (pinks)
  detectorWardsPlaced:        number

  // Items (0-5 are main slots, 6 is trinket/ward)
  item0: number
  item1: number
  item2: number
  item3: number
  item4: number
  item5: number
  item6: number
  itemsPurchased: number

  // Summoner spells
  summoner1Id:    number  // Spell ID (4=Flash, 14=Ignite, 11=Smite, 12=Teleport)
  summoner2Id:    number
  summoner1Casts: number
  summoner2Casts: number

  // Runes
  perks: RiotPerksDto

  // Objectives contribution
  damageDealtToObjectives: number
  damageDealtToTurrets:    number
  damageDealtToBuildings:  number
  turretKills:             number
  inhibitorKills:          number

  // Time stats
  timePlayed:          number
  totalTimeSpentDead:  number
  longestTimeSpentLiving: number

  // And many more fields — Riot returns ~100 fields per participant
  // We only store the ones we need in the database
  // Access additional fields here for future feature expansion
  [key: string]: unknown
}

export interface RiotPerksDto {
  statPerks: {
    defense: number  // defensive rune shard choice
    flex:    number  // adaptive rune shard choice
    offense: number  // offensive rune shard choice
  }
  styles: Array<{
    description: string  // 'primaryStyle' | 'subStyle'
    selections: Array<{
      perk: number  // rune ID
      var1: number
      var2: number
      var3: number
    }>
    style: number  // rune path ID (8000, 8100, 8200, 8300, 8400)
  }>
}

export interface RiotTeamDto {
  teamId: number  // 100 or 200
  win:    boolean
  bans: Array<{
    championId: number  // -1 means "no ban"
    pickTurn:   number  // 1-10
  }>
  objectives: {
    baron:      { first: boolean; kills: number }
    champion:   { first: boolean; kills: number }
    dragon:     { first: boolean; kills: number }
    inhibitor:  { first: boolean; kills: number }
    riftHerald: { first: boolean; kills: number }
    tower:      { first: boolean; kills: number }
  }
}

// ============================================================
// SUMMONER V4 API
// Endpoint: GET /lol/summoner/v4/summoners/by-puuid/{encryptedPUUID}
// ============================================================

export interface RiotSummonerDto {
  id:             string  // encrypted summoner ID (region-specific)
  accountId:      string  // encrypted account ID
  puuid:          string  // permanent cross-region ID
  profileIconId:  number
  revisionDate:   number  // Unix timestamp (ms) of last profile change
  summonerLevel:  number
}

// ============================================================
// ACCOUNT V1 API (for Riot ID lookup)
// Endpoint: GET /riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}
// Uses routing domain (americas/europe/asia), not platform domain
// ============================================================

export interface RiotAccountDto {
  puuid:        string
  gameName:     string
  tagLine:      string
}

// ============================================================
// LEAGUE V4 API (ranked data)
// Endpoint: GET /lol/league/v4/entries/by-summoner/{encryptedSummonerId}
// ============================================================

export interface RiotLeagueEntryDto {
  leagueId:     string
  summonerId:   string
  queueType:    string  // 'RANKED_SOLO_5x5' | 'RANKED_FLEX_SR'
  tier:         string  // 'IRON' | 'BRONZE' | ... | 'CHALLENGER'
  rank:         string  // 'I' | 'II' | 'III' | 'IV'
  leaguePoints: number
  wins:         number
  losses:       number
  hotStreak:    boolean
  veteran:      boolean
  freshBlood:   boolean
  inactive:     boolean
}

// ============================================================
// DATA DRAGON (static data)
// Not technically the Riot API but same org — champion and item metadata
// ============================================================

export interface DataDragonChampionListDto {
  type:    string
  format:  string
  version: string
  data:    Record<string, DataDragonChampionDto>
}

export interface DataDragonChampionDto {
  id:    string   // 'Ahri', 'MissFortune'
  key:   string   // '103', '21' (Riot's numeric ID as a string — annoying, I know)
  name:  string   // 'Ahri', 'Miss Fortune'
  title: string   // 'the Nine-Tailed Fox'
  image: {
    full:   string  // 'Ahri.png'
    sprite: string
    group:  string
    x:      number
    y:      number
    w:      number
    h:      number
  }
  // Many more fields available — spells, stats, lore, etc.
  [key: string]: unknown
}
