import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function PUT(_: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { id: params.id } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.user.update({ where: { id: params.id }, data: { suspended: !user.suspended } })
  await prisma.auditLog.create({
    data: { action: user.suspended ? 'UNSUSPEND_USER' : 'SUSPEND_USER', target: params.id, adminEmail: process.env.ADMIN_EMAIL! },
  })

  return NextResponse.json({ suspended: !user.suspended })
}
