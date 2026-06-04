'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (res?.error) {
      setError(res.error === 'Account suspended' ? 'Your account has been suspended.' : 'Invalid email or password.')
    } else {
      router.push('/swipe')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-[#F9F6EF] flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🂡</div>
          <h1 className="font-display text-3xl font-bold text-[#1B4332]">Welcome back</h1>
          <p className="text-[#6B6B6B] mt-1 text-sm">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-[12px] shadow-sm p-6 flex flex-col gap-4">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}
          <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
          <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
            {loading ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>

        <p className="text-center text-sm text-[#6B6B6B] mt-4">
          New here?{' '}
          <Link href="/register" className="text-[#1B4332] font-medium hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  )
}
