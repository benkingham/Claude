import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { geocodeSuburb } from '@/lib/geocode'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: { include: { profileClubs: { include: { club: true } } } } },
  })

  return NextResponse.json(user)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const updateData: Record<string, any> = {}

  const fields = ['suburb', 'playingLevel', 'baseSystem', 'systemTags', 'ambitions', 'aboutMe', 'contactEmail', 'contactPhone', 'prefLevel', 'prefRadiusKm', 'primaryClubId']
  for (const f of fields) {
    if (data[f] !== undefined) updateData[f] = data[f]
  }

  if (data.suburb) {
    const geo = await geocodeSuburb(data.suburb)
    if (geo) { updateData.lat = geo.lat; updateData.lng = geo.lng }
  }

  await prisma.profile.update({ where: { userId: session.user.id }, data: updateData })
  return NextResponse.json({ ok: true })
}

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Anonymise reports where user is reporter
  await prisma.report.updateMany({
    where: { reporterId: session.user.id },
    data: { reporterId: 'deleted' },
  })

  await prisma.user.delete({ where: { id: session.user.id } })
  return NextResponse.json({ ok: true })
}
