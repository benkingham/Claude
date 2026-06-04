import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const { email, password, firstName, lastName } = await req.json()

  if (!email || !password || !firstName || !lastName) {
    return NextResponse.json({ error: 'All fields required' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return NextResponse.json({ error: 'Email already registered' }, { status: 409 })

  const hashed = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { email, password: hashed, firstName, lastName },
  })

  // Create empty profile
  await prisma.profile.create({
    data: { userId: user.id, contactEmail: email },
  })

  return NextResponse.json({ id: user.id })
}
