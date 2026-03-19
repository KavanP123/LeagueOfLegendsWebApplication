// Application-wide constants

// Riot's static data CDN — champion images, item images, etc.
export const DATA_DRAGON_VERSION_URL = 'https://ddragon.leagueoflegends.com/api/versions.json'
export const DATA_DRAGON_BASE_URL    = 'https://ddragon.leagueoflegends.com/cdn'

// How many recent matches to fetch per summoner during initial crawl
// 100 is the maximum Riot allows per request
export const INITIAL_MATCH_FETCH_COUNT = 100

// Minimum game duration in seconds to store in our database
// Anything shorter is a "remake" — not useful for statistics
export const MIN_GAME_DURATION_SECONDS = 300 // 5 minutes

// Riot API base URL builders
// Arrow functions that return strings — called like: RIOT_API_BASE('na1')
export const RIOT_API_BASE      = (region: string)  => `https://${region}.api.riotgames.com`
export const RIOT_ROUTING_BASE  = (routing: string) => `https://${routing}.api.riotgames.com`

// How long to cache aggregate stats in Redis (in seconds)
export const CACHE_TTL_CHAMPION_STATS   = 60 * 60      // 1 hour
export const CACHE_TTL_SUMMONER_PROFILE = 60 * 5       // 5 minutes (refreshes more often)
