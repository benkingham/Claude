import { NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: { profile: true },
  })

  return NextResponse.json(users.map(u => ({
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    paused: u.paused,
    suspended: u.suspended,
    profileComplete: u.profileComplete,
    createdAt: u.createdAt,
    photoUrl: u.profile?.photoUrl,
  })))
}
