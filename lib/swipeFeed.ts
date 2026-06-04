import { prisma } from './prisma'
import { calculateCompatibility } from './compatibility'

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function shuffleWithSeed<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(seededRandom(seed + i) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export async function buildSwipeFeed(userId: string, page = 1, pageSize = 20) {
  const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)

  const matches = await prisma.match.findMany({
    where: { OR: [{ user1Id: userId }, { user2Id: userId }] },
  })
  const matchedIds = matches.flatMap(m => [m.user1Id, m.user2Id]).filter(id => id !== userId)

  const recentLeftSwipes = await prisma.swipe.findMany({
    where: { swiperId: userId, direction: 'LEFT', createdAt: { gte: sixtyDaysAgo } },
  })
  const rightSwipes = await prisma.swipe.findMany({
    where: { swiperId: userId, direction: 'RIGHT' },
  })

  const excludeIds = new Set([
    userId,
    ...matchedIds,
    ...recentLeftSwipes.map(s => s.swipedId),
    ...rightSwipes.map(s => s.swipedId),
  ])

  const currentUserProfile = await prisma.profile.findUnique({
    where: { userId },
    include: { profileClubs: { include: { club: true } } },
  })

  const candidates = await prisma.user.findMany({
    where: {
      id: { notIn: Array.from(excludeIds) },
      paused: false,
      suspended: false,
      profileComplete: true,
    },
    include: {
      profile: {
        include: { profileClubs: { include: { club: true } } },
      },
    },
  })

  type ScoredCandidate = {
    user: typeof candidates[0]
    badge: 'EXCELLENT' | 'GOOD' | 'POSSIBLE'
    isNew: boolean
  }

  const scored: ScoredCandidate[] = candidates
    .filter(c => c.profile)
    .map(c => ({
      user: c,
      badge: currentUserProfile
        ? calculateCompatibility(currentUserProfile as any, c.profile as any)
        : 'POSSIBLE',
      isNew: c.createdAt >= fourteenDaysAgo,
    }))

  const tiers: Record<string, ScoredCandidate[]> = { EXCELLENT: [], GOOD: [], POSSIBLE: [] }
  for (const s of scored) tiers[s.badge].push(s)

  const daySeed = Math.floor(Date.now() / 86400000) + userId.charCodeAt(0)

  const sorted = [
    ...shuffleWithSeed(tiers.EXCELLENT.filter(x => x.isNew), daySeed),
    ...shuffleWithSeed(tiers.EXCELLENT.filter(x => !x.isNew), daySeed + 1),
    ...shuffleWithSeed(tiers.GOOD.filter(x => x.isNew), daySeed + 2),
    ...shuffleWithSeed(tiers.GOOD.filter(x => !x.isNew), daySeed + 3),
    ...shuffleWithSeed(tiers.POSSIBLE.filter(x => x.isNew), daySeed + 4),
    ...shuffleWithSeed(tiers.POSSIBLE.filter(x => !x.isNew), daySeed + 5),
  ]

  const start = (page - 1) * pageSize
  return sorted.slice(start, start + pageSize).map(({ user, badge }) => ({
    id: user.id,
    firstName: user.profile!.contactEmail ? user.firstName : user.firstName,
    profile: {
      photoUrl: user.profile!.photoUrl,
      suburb: user.profile!.suburb,
      playingLevel: user.profile!.playingLevel,
      baseSystem: user.profile!.baseSystem,
      systemTags: user.profile!.systemTags,
      ambitions: user.profile!.ambitions,
      primaryClubId: user.profile!.primaryClubId,
    },
    badge,
  }))
}
