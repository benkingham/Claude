import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'admin-secret-fallback')
const COOKIE = 'admin_session'

export async function createAdminToken(): Promise<string> {
  return new SignJWT({ admin: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('8h')
    .sign(SECRET)
}

export async function verifyAdminSession(): Promise<boolean> {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get(COOKIE)?.value
    if (!token) return false
    await jwtVerify(token, SECRET)
    return true
  } catch {
    return false
  }
}

export { COOKIE as ADMIN_COOKIE }
