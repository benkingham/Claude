import { Profile, Club, ProfileClub } from '@prisma/client'

type ProfileWithClubs = Profile & {
  profileClubs: (ProfileClub & { club: Club })[]
}

const LEVEL_ORDER = ['BEGINNER', 'NOVICE', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function calculateCompatibility(
  a: ProfileWithClubs,
  b: ProfileWithClubs
): 'EXCELLENT' | 'GOOD' | 'POSSIBLE' {
  let score = 0

  // Playing level within 1 tier
  if (a.playingLevel && b.playingLevel) {
    const ai = LEVEL_ORDER.indexOf(a.playingLevel)
    const bi = LEVEL_ORDER.indexOf(b.playingLevel)
    if (Math.abs(ai - bi) <= 1) score += 2
  }

  // 2+ shared ambitions
  const sharedAmbitions = a.ambitions.filter(x => b.ambitions.includes(x))
  if (sharedAmbitions.length >= 2) score += 2

  // Within preferred radius (both users)
  if (a.lat && a.lng && b.lat && b.lng) {
    const dist = haversineKm(a.lat, a.lng, b.lat, b.lng)
    const aRadius = a.prefRadiusKm === 0 ? Infinity : a.prefRadiusKm
    const bRadius = b.prefRadiusKm === 0 ? Infinity : b.prefRadiusKm
    if (dist <= aRadius && dist <= bRadius) score += 2
  }

  // Same base system
  if (a.baseSystem && b.baseSystem && a.baseSystem === b.baseSystem) score += 1

  // Shared club
  const aClubIds = a.profileClubs.map(pc => pc.clubId)
  const bClubIds = b.profileClubs.map(pc => pc.clubId)
  if (aClubIds.some(id => bClubIds.includes(id))) score += 1

  // 1+ overlapping system tags
  const sharedTags = a.systemTags.filter(t => b.systemTags.includes(t))
  if (sharedTags.length >= 1) score += 1

  if (score >= 7) return 'EXCELLENT'
  if (score >= 4) return 'GOOD'
  return 'POSSIBLE'
}
