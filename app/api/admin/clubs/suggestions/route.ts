import { NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  if (!await verifyAdminSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const suggestions = await prisma.clubSuggestion.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(suggestions)
}
