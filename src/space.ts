export type Neo = { id: string; name: string; close_approach_data?: { close_approach_date?: string; miss_distance?: { kilometers?: string } }[]; is_potentially_hazardous_asteroid?: boolean }
export type Apod = { title: string; url: string; explanation: string; date: string; media_type: string }
const NASA = 'https://api.nasa.gov'
export async function getApod(): Promise<Apod> {
  const response = await fetch(`${NASA}/planetary/apod?api_key=DEMO_KEY`)
  if (!response.ok) throw new Error('NASA APOD is temporarily unavailable')
  return response.json()
}
export async function getNearEarthObjects(): Promise<Neo[]> {
  const response = await fetch(`${NASA}/neo_feed?api_key=DEMO_KEY`)
  if (!response.ok) throw new Error('NASA asteroid feed is temporarily unavailable')
  const data = await response.json()
  return Object.values(data.near_earth_objects || {}).flat() as Neo[]
}
export const sampleSatellites = [
  { name: 'International Space Station', norad: '25544', status: 'Orbiting' },
  { name: 'Hubble Space Telescope', norad: '20580', status: 'Orbiting' },
  { name: 'NOAA 20', norad: '43013', status: 'Orbiting' }
]