import ky from 'ky'
import { DATA_DRAGON_VERSION_URL, DATA_DRAGON_BASE_URL } from '@lol/shared'
import type { DataDragonChampionListDto } from '../types/riot-api.js'

// ============================================================
// DATA DRAGON
// Riot's static data CDN — no API key required, no rate limits
// Contains champion names, item names, images, etc.
// Documentation: https://developer.riotgames.com/docs/lol#data-dragon
//
// These functions are called:
//   1. On app startup — to seed the champions and patches tables
//   2. After a new patch drops — to sync new champion data
// ============================================================

// TODO: Implement this function
// Fetches the list of all available patch versions from Data Dragon
// The list is ordered newest-first: ['14.11.1', '14.10.1', '14.9.1', ...]
// We use this to know the latest patch and to seed the patches table
//
// Endpoint: https://ddragon.leagueoflegends.com/api/versions.json
// No auth required — plain public URL
export async function fetchLatestPatchVersion(): Promise<string> {
  // TODO:
  // 1. Fetch the versions.json URL
  // 2. Parse as string[] (the response IS the array — no wrapper object)
  // 3. Return versions[0] which is the latest patch
  throw new Error('TODO: implement fetchLatestPatchVersion()')
}

// TODO: Implement this function
// Fetches all champion data for a given patch version
// Returns a map from champion key (e.g., 'Ahri') to champion data
//
// Endpoint: https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/champion.json
// Example:  https://ddragon.leagueoflegends.com/cdn/14.10.1/data/en_US/champion.json
export async function fetchChampionData(version: string): Promise<DataDragonChampionListDto> {
  // TODO:
  // 1. Build the URL using DATA_DRAGON_BASE_URL and the version
  // 2. Fetch and parse as DataDragonChampionListDto
  // 3. Return the result
  //
  // Note: Data Dragon version strings look like '14.10.1' (with a third segment)
  // but Riot API version strings look like '14.10.484.7380' (from match data)
  // You'll need to normalize: '14.10.484.7380' → '14.10.1' when building Data Dragon URLs
  throw new Error('TODO: implement fetchChampionData()')
}

// Helper: Build a champion portrait image URL
// Usage: getChampionImageUrl('14.10.1', 'Ahri') → 'https://ddragon.../Ahri.png'
export function getChampionImageUrl(version: string, championKey: string): string {
  return `${DATA_DRAGON_BASE_URL}/${version}/img/champion/${championKey}.png`
}

// Helper: Build an item image URL
export function getItemImageUrl(version: string, itemId: number): string {
  return `${DATA_DRAGON_BASE_URL}/${version}/img/item/${itemId}.png`
}
