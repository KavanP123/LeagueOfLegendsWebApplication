// League of Legends server regions

// 'as const' is a TypeScript trick that makes the array read-only and gives each
// element a specific string literal type instead of just 'string'.
// Without 'as const': string[]
// With 'as const':    readonly ['na1', 'euw1', 'eune1', ...]
export const REGION_TAGS = [
  'na1', 'euw1', 'eune1', 'kr', 'br1',
  'la1', 'la2', 'oc1',  'tr1', 'ru', 'jp1',
] as const

// This creates a union type from the array values:
// RegionTag = 'na1' | 'euw1' | 'eune1' | 'kr' | ...
// Now any function that accepts a RegionTag will reject typos at compile time
export type RegionTag = typeof REGION_TAGS[number]

// Riot's Match V5 API uses a different routing domain per regional cluster
// You call https://americas.api.riotgames.com for NA/BR/LA servers, etc.
// 'satisfies' (TS 4.9+) checks that this object matches the type without widening it
// Meaning: the values stay as 'americas' | 'europe' | 'asia' instead of just 'string'
export const ROUTING_REGIONS = {
  na1:   'americas',
  br1:   'americas',
  la1:   'americas',
  la2:   'americas',
  oc1:   'americas',
  euw1:  'europe',
  eune1: 'europe',
  tr1:   'europe',
  ru:    'europe',
  kr:    'asia',
  jp1:   'asia',
} as const satisfies Record<RegionTag, 'americas' | 'europe' | 'asia'>

export type RoutingRegion = typeof ROUTING_REGIONS[RegionTag]
// RoutingRegion = 'americas' | 'europe' | 'asia'
