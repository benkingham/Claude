import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const q = req.nextUrl.searchParams.get('q') || ''
  if (q.length < 2) return NextResponse.json([])

  const users = await prisma.user.findMany({
    where: {
      paused: false,
      suspended: false,
      profileComplete: true,
      OR: [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
      ],
    },
    include: { profile: { include: { profileClubs: { include: { club: true } } } } },
    take: 20,
  })

  return NextResponse.json(users.map(u => ({
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    photoUrl: u.profile?.photoUrl,
    playingLevel: u.profile?.playingLevel,
    primaryClub: u.profile?.profileClubs.find(pc => pc.isPrimary)?.club.name,
  })))
}
