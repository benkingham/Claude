import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { buildSwipeFeed } from '@/lib/swipeFeed'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const page = Number(req.nextUrl.searchParams.get('page') || 1)
  const profiles = await buildSwipeFeed(session.user.id, page)

  // Enrich with club names
  const enriched = await Promise.all(profiles.map(async p => {
    if (!p.profile.primaryClubId) return p
    const club = await prisma.club.findUnique({ where: { id: p.profile.primaryClubId } })
    return { ...p, primaryClubName: club?.name }
  }))

  return NextResponse.json(enriched)
}
