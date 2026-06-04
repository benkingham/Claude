import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const clubs = await prisma.club.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(clubs)
}

export async function POST(req: NextRequest) {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { name, suburb } = await req.json()
  const club = await prisma.club.create({ data: { name, suburb: suburb || '', state: 'VIC', country: 'Australia' } })
  await prisma.auditLog.create({
    data: { action: 'ADD_CLUB', target: club.id, adminEmail: process.env.ADMIN_EMAIL! },
  })
  return NextResponse.json(club)
}
