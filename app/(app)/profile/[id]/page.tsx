'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FullProfile } from '@/components/profile/FullProfile'

export default function UserProfilePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [swiped, setSwiped] = useState(false)

  useEffect(() => {
    fetch(`/api/profile/${params.id}`).then(r => r.json()).then(d => {
      setData(d)
      setSwiped(d.hasSwiped)
      setLoading(false)
    })
  }, [params.id])

  async function handleSwipeRight() {
    await fetch('/api/swipe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ swipedId: params.id, direction: 'RIGHT' }),
    })
    setSwiped(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!data || data.error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#6B6B6B]">
        <p>Profile not found.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F9F6EF] pb-20">
      <button
        onClick={() => router.back()}
        className="fixed top-4 left-4 z-10 bg-white/80 backdrop-blur rounded-full w-10 h-10 flex items-center justify-center shadow-sm text-[#1B4332]"
      >
        ‹
      </button>

      <FullProfile
        user={{ id: data.id, firstName: data.firstName, lastName: data.lastName }}
        profile={data.profile}
        primaryClubName={data.primaryClubName}
        additionalClubs={data.additionalClubs || []}
        isOwn={data.isOwn}
        isMatched={data.isMatched}
        hasSwiped={swiped}
        onSwipeRight={handleSwipeRight}
      />
    </div>
  )
}
