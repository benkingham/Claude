import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { clubName, suburb } = await req.json()
  if (!clubName) return NextResponse.json({ error: 'Club name required' }, { status: 400 })

  await prisma.clubSuggestion.create({
    data: { suggestedBy: session.user.id, clubName, suburb: suburb || '' },
  })

  return NextResponse.json({ ok: true })
}
