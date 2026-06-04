'use client'
import { useState, useEffect, useCallback } from 'react'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { AnimatePresence, motion } from 'framer-motion'

interface FeedProfile {
  id: string
  firstName: string
  profile: {
    photoUrl: string
    suburb: string
    playingLevel: string | null
    baseSystem: string | null
    systemTags: string[]
    ambitions: string[]
    primaryClubId: string | null
  }
  badge: 'EXCELLENT' | 'GOOD' | 'POSSIBLE'
  primaryClubName?: string
}

export default function SwipePage() {
  const [feed, setFeed] = useState<FeedProfile[]>([])
  const [current, setCurrent] = useState(0)
  const [loading, setLoading] = useState(true)
  const [matched, setMatched] = useState(false)
  const [matchName, setMatchName] = useState('')
  const [page, setPage] = useState(1)
  const [exhausted, setExhausted] = useState(false)

  const loadFeed = useCallback(async (p: number) => {
    const res = await fetch(`/api/feed?page=${p}`)
    const data = await res.json()
    if (data.length === 0) setExhausted(true)
    else setFeed(prev => [...prev, ...data])
    setLoading(false)
  }, [])

  useEffect(() => { loadFeed(1) }, [loadFeed])

  async function handleSwipe(direction: 'LEFT' | 'RIGHT') {
    const profile = feed[current]
    if (!profile) return

    if (direction === 'RIGHT') {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ swipedId: profile.id, direction: 'RIGHT' }),
      })
      const data = await res.json()
      if (data.matched) {
        setMatchName(profile.firstName)
        setMatched(true)
      }
    } else {
      await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ swipedId: profile.id, direction: 'LEFT' }),
      })
    }

    const next = current + 1
    setCurrent(next)
    if (next >= feed.length - 3 && !exhausted) {
      setPage(p => {
        loadFeed(p + 1)
        return p + 1
      })
    }
  }

  const activeProfile = feed[current]

  return (
    <div className="min-h-screen bg-[#F9F6EF] flex flex-col items-center justify-center pb-20 px-4">
      {/* Match overlay */}
      <AnimatePresence>
        {matched && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1B4332]/90 z-50 flex flex-col items-center justify-center text-white text-center px-8"
          >
            <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="text-7xl mb-4">🎉</motion.div>
            <h2 className="font-display text-4xl font-bold mb-3">It's a Match!</h2>
            <p className="text-white/80 text-lg mb-8">You and {matchName} are both interested. Check your email for their contact details.</p>
            <button
              onClick={() => setMatched(false)}
              className="bg-[#C9A84C] text-white px-8 py-3 rounded-full font-semibold text-lg"
            >
              Keep Swiping
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="w-full max-w-sm mb-4 px-2">
        <h1 className="font-display text-2xl font-bold text-[#1B4332]">🂡 Discover</h1>
      </div>

      {loading ? (
        <div className="flex flex-col items-center gap-3 text-[#6B6B6B]">
          <div className="w-12 h-12 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm">Finding players…</p>
        </div>
      ) : !activeProfile ? (
        <div className="text-center px-8 py-16">
          <div className="text-5xl mb-4">🂡</div>
          <h2 className="font-display text-xl font-bold text-[#1B4332] mb-2">All caught up!</h2>
          <p className="text-[#6B6B6B] text-sm leading-relaxed">No more profiles right now. Check back soon — new players join every day.</p>
        </div>
      ) : (
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait">
            <motion.div key={activeProfile.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -100 }}>
              <ProfileCard profile={activeProfile} onSwipe={handleSwipe} />
            </motion.div>
          </AnimatePresence>

          {/* Buttons */}
          <div className="flex justify-center gap-8 mt-6">
            <button onClick={() => handleSwipe('LEFT')} className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-2xl border border-gray-100 hover:scale-110 transition-transform active:scale-95">
              ✕
            </button>
            <button onClick={() => handleSwipe('RIGHT')} className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-2xl border border-gray-100 hover:scale-110 transition-transform active:scale-95">
              ❤️
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
