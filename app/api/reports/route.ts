import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { reportedId, reason, notes } = await req.json()

  await prisma.report.create({
    data: { reporterId: session.user.id, reportedId, reason, notes },
  })

  return NextResponse.json({ ok: true })
}
