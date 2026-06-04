import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function PUT(_: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.report.update({ where: { id: params.id }, data: { resolved: true } })
  await prisma.auditLog.create({
    data: { action: 'RESOLVE_REPORT', target: params.id, adminEmail: process.env.ADMIN_EMAIL! },
  })

  return NextResponse.json({ ok: true })
}
