'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Input } from '@/components/ui/Input'

interface SearchResult {
  id: string
  firstName: string
  lastName: string
  photoUrl?: string
  playingLevel?: string
  primaryClub?: string
}

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'Beginner', NOVICE: 'Novice', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced', EXPERT: 'Expert',
}

export default function SearchPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSearch(q: string) {
    setQuery(q)
    if (q.length < 2) { setResults([]); setSearched(false); return }
    setLoading(true)
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
    setResults(await res.json())
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#F9F6EF] pb-20">
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <h1 className="font-display text-2xl font-bold text-[#1B4332] mb-4">⌕ Search</h1>
        <Input
          placeholder="Search by name…"
          value={query}
          onChange={e => handleSearch(e.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="px-4 py-4">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : searched && results.length === 0 ? (
          <div className="text-center py-12 text-[#6B6B6B]">
            <p className="text-sm">No players found for "{query}"</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {results.map(r => (
              <div
                key={r.id}
                onClick={() => router.push(`/profile/${r.id}`)}
                className="bg-white rounded-[12px] shadow-sm p-4 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                  {r.photoUrl ? (
                    <Image src={r.photoUrl} alt={r.firstName} width={48} height={48} className="object-cover w-full h-full" />
                  ) : <div className="w-full h-full flex items-center justify-center">🂡</div>}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-[#1A1A1A]">{r.firstName} {r.lastName}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {r.playingLevel && <span className="text-xs text-[#6B6B6B]">{LEVEL_LABELS[r.playingLevel]}</span>}
                    {r.primaryClub && <span className="text-xs text-[#1B4332] truncate">· {r.primaryClub}</span>}
                  </div>
                </div>
                <span className="text-[#6B6B6B]">›</span>
              </div>
            ))}
          </div>
        )}

        {!searched && query.length === 0 && (
          <div className="text-center py-16 text-[#6B6B6B]">
            <p className="text-3xl mb-3">🔍</p>
            <p className="text-sm">Search for bridge players by name</p>
          </div>
        )}
      </div>
    </div>
  )
}
