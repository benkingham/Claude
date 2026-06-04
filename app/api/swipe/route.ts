import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendMatchEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { swipedId, direction } = await req.json()
  if (!swipedId || !direction) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  await prisma.swipe.upsert({
    where: { swiperId_swipedId: { swiperId: session.user.id, swipedId } },
    update: { direction },
    create: { swiperId: session.user.id, swipedId, direction },
  })

  if (direction === 'RIGHT') {
    const mutual = await prisma.swipe.findFirst({
      where: { swiperId: swipedId, swipedId: session.user.id, direction: 'RIGHT' },
    })

    if (mutual) {
      const existing = await prisma.match.findFirst({
        where: {
          OR: [
            { user1Id: session.user.id, user2Id: swipedId },
            { user1Id: swipedId, user2Id: session.user.id },
          ],
        },
      })

      if (!existing) {
        await prisma.match.create({ data: { user1Id: session.user.id, user2Id: swipedId } })

        // Send emails
        const [u1, u2] = await Promise.all([
          prisma.user.findUnique({ where: { id: session.user.id }, include: { profile: true } }),
          prisma.user.findUnique({ where: { id: swipedId }, include: { profile: true } }),
        ])
        if (u1?.profile && u2?.profile) {
          await Promise.all([
            sendMatchEmail(u1.email, u1.firstName, u2.firstName, u2.profile.contactEmail, u2.profile.contactPhone ?? null).catch(() => {}),
            sendMatchEmail(u2.email, u2.firstName, u1.firstName, u1.profile.contactEmail, u1.profile.contactPhone ?? null).catch(() => {}),
          ])
        }
        return NextResponse.json({ matched: true })
      }
    }
  }

  return NextResponse.json({ matched: false })
}
