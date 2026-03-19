// Riot's queue IDs for different game modes
// Full reference list: https://static.developer.riotgames.com/docs/lol/queues.json

export const QUEUE_IDS = {
  RANKED_SOLO: 420,
  RANKED_FLEX: 440,
  ARAM:        450,
  NORMAL_DRAFT: 400,
  NORMAL_BLIND: 430,
  CLASH:       700,
  URF:         900,
  ARENA:       1700,
} as const

// keyof typeof QUEUE_IDS = 'RANKED_SOLO' | 'RANKED_FLEX' | 'ARAM' | ...
// typeof QUEUE_IDS[keyof typeof QUEUE_IDS] = 420 | 440 | 450 | 400 | ...
export type QueueId = typeof QUEUE_IDS[keyof typeof QUEUE_IDS]

export const QUEUE_NAMES: Record<QueueId, string> = {
  [QUEUE_IDS.RANKED_SOLO]:  'Ranked Solo/Duo',
  [QUEUE_IDS.RANKED_FLEX]:  'Ranked Flex',
  [QUEUE_IDS.ARAM]:         'ARAM',
  [QUEUE_IDS.NORMAL_DRAFT]: 'Normal Draft',
  [QUEUE_IDS.NORMAL_BLIND]: 'Normal Blind',
  [QUEUE_IDS.CLASH]:        'Clash',
  [QUEUE_IDS.URF]:          'URF',
  [QUEUE_IDS.ARENA]:        'Arena',
}

// The five roles in Summoner's Rift
export const POSITIONS = ['TOP', 'JUNGLE', 'MIDDLE', 'ADC', 'SUPPORT'] as const
export type Position = typeof POSITIONS[number]

// Rank tiers ordered from lowest to highest
export const RANK_TIERS = [
  'IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM',
  'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER',
] as const
export type RankTier = typeof RANK_TIERS[number]

// Divisions within a tier (only IRON through DIAMOND have divisions)
export const RANK_DIVISIONS = ['IV', 'III', 'II', 'I'] as const
export type RankDivision = typeof RANK_DIVISIONS[number]
