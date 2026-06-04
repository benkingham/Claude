import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.user.delete({ where: { id: params.id } })
  await prisma.auditLog.create({
    data: { action: 'DELETE_USER', target: params.id, adminEmail: process.env.ADMIN_EMAIL! },
  })

  return NextResponse.json({ ok: true })
}
