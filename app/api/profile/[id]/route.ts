import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: params.id },
    include: { profile: { include: { profileClubs: { include: { club: true } } } } },
  })

  if (!user || !user.profile) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isOwn = user.id === session.user.id
  const match = isOwn ? null : await prisma.match.findFirst({
    where: {
      OR: [
        { user1Id: session.user.id, user2Id: user.id },
        { user1Id: user.id, user2Id: session.user.id },
      ],
    },
  })

  const hasSwiped = isOwn ? false : !!(await prisma.swipe.findFirst({
    where: { swiperId: session.user.id, swipedId: user.id, direction: 'RIGHT' },
  }))

  const profile = user.profile
  return NextResponse.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    isOwn,
    isMatched: !!match,
    hasSwiped,
    profile: {
      photoUrl: profile.photoUrl,
      suburb: profile.suburb,
      playingLevel: profile.playingLevel,
      baseSystem: profile.baseSystem,
      systemTags: profile.systemTags,
      ambitions: profile.ambitions,
      aboutMe: profile.aboutMe,
      contactEmail: (isOwn || match) ? profile.contactEmail : undefined,
      contactPhone: (isOwn || match) ? profile.contactPhone : undefined,
      primaryClubId: profile.primaryClubId,
    },
    primaryClubName: profile.profileClubs.find(pc => pc.isPrimary)?.club.name,
    additionalClubs: profile.profileClubs.filter(pc => !pc.isPrimary).map(pc => pc.club.name),
  })
}
