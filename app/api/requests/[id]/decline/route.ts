import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.swipe.upsert({
    where: { swiperId_swipedId: { swiperId: session.user.id, swipedId: params.id } },
    update: { direction: 'LEFT' },
    create: { swiperId: session.user.id, swipedId: params.id, direction: 'LEFT' },
  })

  return NextResponse.json({ ok: true })
}
