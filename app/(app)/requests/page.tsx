'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface Request {
  id: string
  firstName: string
  playingLevel: string | null
  photoUrl: string
  primaryClub?: string
}

interface Match {
  matchId: string
  userId: string
  firstName: string
  lastName: string
  photoUrl?: string
  playingLevel?: string
  contactEmail?: string
  contactPhone?: string | null
  primaryClub?: string
  matchedAt: string
}

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'Beginner', NOVICE: 'Novice', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced', EXPERT: 'Expert',
}

export default function RequestsPage() {
  const router = useRouter()
  const [tab, setTab] = useState<'requests' | 'connections'>('requests')
  const [requests, setRequests] = useState<Request[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/requests').then(r => r.json()),
      fetch('/api/matches').then(r => r.json()),
    ]).then(([req, mat]) => {
      setRequests(req)
      setMatches(mat)
      setLoading(false)
    })
  }, [])

  async function accept(id: string) {
    await fetch(`/api/requests/${id}/accept`, { method: 'POST' })
    setRequests(prev => prev.filter(r => r.id !== id))
    const res = await fetch('/api/matches')
    setMatches(await res.json())
  }

  async function decline(id: string) {
    await fetch(`/api/requests/${id}/decline`, { method: 'POST' })
    setRequests(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div className="min-h-screen bg-[#F9F6EF] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <h1 className="font-display text-2xl font-bold text-[#1B4332]">♥ Requests</h1>
        <div className="flex gap-1 mt-4">
          {(['requests', 'connections'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-sm font-medium rounded-full transition-colors ${
                tab === t ? 'bg-[#1B4332] text-white' : 'text-[#6B6B6B] hover:bg-gray-100'
              }`}
            >
              {t === 'requests' ? `Requests${requests.length ? ` (${requests.length})` : ''}` : 'Connections'}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tab === 'requests' ? (
          requests.length === 0 ? (
            <div className="text-center py-16 text-[#6B6B6B]">
              <p className="text-3xl mb-3">💌</p>
              <p className="text-sm">No requests yet. Keep swiping!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {requests.map(r => (
                <div key={r.id} className="bg-white rounded-[12px] shadow-sm p-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                    {r.photoUrl ? (
                      <Image src={r.photoUrl} alt={r.firstName} width={56} height={56} className="object-cover w-full h-full" />
                    ) : <div className="w-full h-full flex items-center justify-center text-2xl">🂡</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#1A1A1A]">{r.firstName}</p>
                    {r.playingLevel && <p className="text-xs text-[#6B6B6B]">{LEVEL_LABELS[r.playingLevel]}</p>}
                    {r.primaryClub && <p className="text-xs text-[#1B4332] truncate">{r.primaryClub}</p>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => accept(r.id)} className="px-3 py-1.5 bg-[#1B4332] text-white text-xs rounded-full font-medium">Accept</button>
                    <button onClick={() => decline(r.id)} className="px-3 py-1.5 bg-gray-100 text-[#6B6B6B] text-xs rounded-full font-medium">Decline</button>
                    <button onClick={() => router.push(`/profile/${r.id}`)} className="px-3 py-1.5 border border-gray-200 text-[#1B4332] text-xs rounded-full font-medium">View</button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          matches.length === 0 ? (
            <div className="text-center py-16 text-[#6B6B6B]">
              <p className="text-3xl mb-3">🤝</p>
              <p className="text-sm">No connections yet. Keep going!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {matches.map(m => (
                <div
                  key={m.matchId}
                  onClick={() => router.push(`/profile/${m.userId}`)}
                  className="bg-white rounded-[12px] shadow-sm p-4 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                    {m.photoUrl ? (
                      <Image src={m.photoUrl} alt={m.firstName} width={56} height={56} className="object-cover w-full h-full" />
                    ) : <div className="w-full h-full flex items-center justify-center text-2xl">🂡</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#1A1A1A]">{m.firstName} {m.lastName}</p>
                    {m.contactEmail && <p className="text-xs text-[#1B4332] truncate">📧 {m.contactEmail}</p>}
                    {m.contactPhone && <p className="text-xs text-[#6B6B6B]">📱 {m.contactPhone}</p>}
                    {m.primaryClub && <p className="text-xs text-[#6B6B6B] truncate">{m.primaryClub}</p>}
                  </div>
                  <span className="text-[#6B6B6B] text-lg">›</span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
