import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function PUT(_: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const suggestion = await prisma.clubSuggestion.findUnique({ where: { id: params.id } })
  if (!suggestion) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.club.create({ data: { name: suggestion.clubName, suburb: suggestion.suburb, state: 'VIC', country: 'Australia' } })
  await prisma.clubSuggestion.update({ where: { id: params.id }, data: { status: 'APPROVED' } })
  await prisma.auditLog.create({
    data: { action: 'APPROVE_CLUB_SUGGESTION', target: params.id, adminEmail: process.env.ADMIN_EMAIL! },
  })

  return NextResponse.json({ ok: true })
}
