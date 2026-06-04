import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const matches = await prisma.match.findMany({
    where: { OR: [{ user1Id: session.user.id }, { user2Id: session.user.id }] },
  })
  const matchedIds = new Set(matches.flatMap(m => [m.user1Id, m.user2Id]).filter(id => id !== session.user.id))

  const rightSwipesOnMe = await prisma.swipe.findMany({
    where: { swipedId: session.user.id, direction: 'RIGHT', swiperId: { notIn: Array.from(matchedIds) } },
    include: {
      swiper: {
        include: { profile: { include: { profileClubs: { include: { club: true } } } } },
      },
    },
  })

  const requests = rightSwipesOnMe
    .filter(s => !s.swiper.paused && !s.swiper.suspended)
    .map(s => ({
      id: s.swiperId,
      firstName: s.swiper.firstName,
      playingLevel: s.swiper.profile?.playingLevel,
      photoUrl: s.swiper.profile?.photoUrl,
      primaryClub: s.swiper.profile?.profileClubs.find(pc => pc.isPrimary)?.club.name,
    }))

  return NextResponse.json(requests)
}
