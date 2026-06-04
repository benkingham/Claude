'use client'
import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { FullProfile } from '@/components/profile/FullProfile'
import { Button } from '@/components/ui/Button'

export default function MyProfilePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [profileData, setProfileData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [paused, setPaused] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  useEffect(() => {
    fetch('/api/profile').then(r => r.json()).then(data => {
      setProfileData(data)
      setPaused(data.paused)
      setLoading(false)
    })
  }, [])

  async function togglePause() {
    const res = await fetch('/api/profile/pause', { method: 'PUT' })
    const data = await res.json()
    setPaused(data.paused)
  }

  async function deleteAccount() {
    await fetch('/api/profile', { method: 'DELETE' })
    await signOut({ redirect: false })
    router.push('/')
  }

  if (loading || !profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const p = profileData.profile
  const primaryClub = p?.profileClubs?.find((pc: any) => pc.isPrimary)?.club.name
  const additionalClubs = p?.profileClubs?.filter((pc: any) => !pc.isPrimary).map((pc: any) => pc.club.name) || []

  return (
    <div className="min-h-screen bg-[#F9F6EF] pb-20">
      {paused && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-700">
          Your profile is paused — you won't appear in searches
        </div>
      )}

      <FullProfile
        user={{ id: profileData.id, firstName: profileData.firstName, lastName: profileData.lastName }}
        profile={{
          photoUrl: p?.photoUrl || '',
          suburb: p?.suburb || '',
          playingLevel: p?.playingLevel,
          baseSystem: p?.baseSystem,
          systemTags: p?.systemTags || [],
          ambitions: p?.ambitions || [],
          aboutMe: p?.aboutMe,
          contactEmail: p?.contactEmail,
          contactPhone: p?.contactPhone,
          primaryClubId: p?.primaryClubId,
        }}
        primaryClubName={primaryClub}
        additionalClubs={additionalClubs}
        isOwn
      />

      <div className="max-w-lg mx-auto px-5 pb-8 flex flex-col gap-3">
        <Button
          variant="secondary"
          onClick={togglePause}
          className="w-full"
        >
          {paused ? '▶ Resume Profile' : '⏸ Pause Profile'}
        </Button>

        <Button
          variant="ghost"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full text-[#6B6B6B]"
        >
          Sign Out
        </Button>

        <button
          onClick={() => setShowDelete(true)}
          className="text-sm text-red-500 text-center mt-2 hover:underline"
        >
          Delete Account
        </button>
      </div>

      {showDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center p-6">
          <div className="bg-white rounded-[12px] p-6 w-full max-w-sm">
            <h3 className="font-display text-xl font-bold text-[#1A1A1A] mb-2">Delete Account?</h3>
            <p className="text-sm text-[#6B6B6B] mb-6">This will permanently delete all your data including matches and profile. This cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setShowDelete(false)} className="flex-1">Cancel</Button>
              <Button variant="danger" onClick={deleteAccount} className="flex-1">Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
