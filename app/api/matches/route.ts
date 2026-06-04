import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const matches = await prisma.match.findMany({
    where: { OR: [{ user1Id: session.user.id }, { user2Id: session.user.id }] },
    include: {
      user1: { include: { profile: { include: { profileClubs: { include: { club: true } } } } } },
      user2: { include: { profile: { include: { profileClubs: { include: { club: true } } } } } },
    },
  })

  return NextResponse.json(matches.map(m => {
    const other = m.user1Id === session.user.id ? m.user2 : m.user1
    return {
      matchId: m.id,
      userId: other.id,
      firstName: other.firstName,
      lastName: other.lastName,
      photoUrl: other.profile?.photoUrl,
      playingLevel: other.profile?.playingLevel,
      contactEmail: other.profile?.contactEmail,
      contactPhone: other.profile?.contactPhone,
      primaryClub: other.profile?.profileClubs.find(pc => pc.isPrimary)?.club.name,
      matchedAt: m.createdAt,
    }
  }))
}
