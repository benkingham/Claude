import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { geocodeSuburb } from '@/lib/geocode'

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const updateData: Record<string, any> = {}

  if (data.suburb !== undefined) {
    updateData.suburb = data.suburb
    const geo = await geocodeSuburb(data.suburb)
    if (geo) { updateData.lat = geo.lat; updateData.lng = geo.lng }
  }
  if (data.playingLevel !== undefined) updateData.playingLevel = data.playingLevel
  if (data.baseSystem !== undefined) updateData.baseSystem = data.baseSystem
  if (data.systemTags !== undefined) updateData.systemTags = data.systemTags
  if (data.ambitions !== undefined) updateData.ambitions = data.ambitions
  if (data.aboutMe !== undefined) updateData.aboutMe = data.aboutMe
  if (data.contactEmail !== undefined) updateData.contactEmail = data.contactEmail
  if (data.contactPhone !== undefined) updateData.contactPhone = data.contactPhone
  if (data.prefLevel !== undefined) updateData.prefLevel = data.prefLevel
  if (data.prefRadiusKm !== undefined) updateData.prefRadiusKm = data.prefRadiusKm
  if (data.primaryClubId !== undefined) updateData.primaryClubId = data.primaryClubId

  await prisma.profile.update({
    where: { userId: session.user.id },
    data: updateData,
  })

  // Handle additional clubs
  if (data.additionalClubIds !== undefined) {
    await prisma.profileClub.deleteMany({ where: { profileId: session.user.id } })
    const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } })
    if (profile) {
      const allClubIds: string[] = data.primaryClubId
        ? [data.primaryClubId, ...data.additionalClubIds.filter((id: string) => id !== data.primaryClubId)]
        : data.additionalClubIds
      for (const clubId of allClubIds) {
        await prisma.profileClub.create({
          data: { profileId: profile.id, clubId, isPrimary: clubId === data.primaryClubId },
        })
      }
    }
  }

  // Mark complete if all required fields present
  if (data.complete) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { profileComplete: true },
    })
  }

  return NextResponse.json({ ok: true })
}
