import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  })

  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const p = user.profile
  const step = !p ? 1
    : !p.photoUrl ? 2
    : !p.suburb ? 3
    : !p.primaryClubId ? 4
    : !p.playingLevel ? 5
    : p.ambitions.length === 0 ? 6
    : !p.contactEmail ? 8
    : !p.prefLevel ? 9
    : 9

  return NextResponse.json({ profileComplete: user.profileComplete, currentStep: step, profile: p })
}
