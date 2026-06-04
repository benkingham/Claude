'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Club { id: string; name: string; suburb: string; approved: boolean; createdAt: string }
interface Suggestion { id: string; clubName: string; suburb: string; status: string; createdAt: string }

export default function AdminClubsPage() {
  const router = useRouter()
  const [clubs, setClubs] = useState<Club[]>([])
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [newSuburb, setNewSuburb] = useState('')
  const [adding, setAdding] = useState(false)

  async function load() {
    const [c, s] = await Promise.all([
      fetch('/api/admin/clubs').then(r => r.json()),
      fetch('/api/admin/clubs/suggestions').then(r => r.json()),
    ])
    setClubs(c)
    setSuggestions(s)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function addClub() {
    if (!newName) return
    setAdding(true)
    await fetch('/api/admin/clubs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, suburb: newSuburb }),
    })
    setNewName('')
    setNewSuburb('')
    setAdding(false)
    await load()
  }

  async function approve(id: string) {
    await fetch(`/api/admin/clubs/suggestions/${id}/approve`, { method: 'PUT' })
    await load()
  }

  async function reject(id: string) {
    await fetch(`/api/admin/clubs/suggestions/${id}/reject`, { method: 'PUT' })
    setSuggestions(prev => prev.map(s => s.id === id ? { ...s, status: 'REJECTED' } : s))
  }

  const pending = suggestions.filter(s => s.status === 'PENDING')

  return (
    <div className="p-8 flex flex-col gap-8">
      <h1 className="font-display text-3xl font-bold text-[#1B4332]">Clubs</h1>

      {/* Add club */}
      <div className="bg-white rounded-[12px] shadow-sm p-6">
        <h2 className="font-semibold text-[#1B4332] mb-4">Add New Club</h2>
        <div className="flex gap-3 flex-wrap">
          <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Club name" className="flex-1 min-w-48 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]/40" />
          <input value={newSuburb} onChange={e => setNewSuburb(e.target.value)} placeholder="Suburb (optional)" className="flex-1 min-w-32 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]/40" />
          <button onClick={addClub} disabled={adding || !newName} className="bg-[#1B4332] text-white px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-[#15362a] transition-colors">
            Add Club
          </button>
        </div>
      </div>

      {/* Pending suggestions */}
      {pending.length > 0 && (
        <div className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-[#1B4332]">Pending Suggestions ({pending.length})</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Club Name</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Suburb</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Date</th>
                <th className="text-right px-4 py-3 font-medium text-[#6B6B6B]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pending.map(s => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium">{s.clubName}</td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{s.suburb || '—'}</td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right flex gap-2 justify-end">
                    <button onClick={() => approve(s.id)} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200">Approve</button>
                    <button onClick={() => reject(s.id)} className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Clubs list */}
      <div className="bg-white rounded-[12px] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#1B4332]">All Clubs ({clubs.length})</h2>
        </div>
        {loading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-[#6B6B6B]">Name</th>
                  <th className="text-left px-4 py-2 font-medium text-[#6B6B6B]">Suburb</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {clubs.map(c => (
                  <tr key={c.id}>
                    <td className="px-4 py-2 text-[#1A1A1A]">{c.name}</td>
                    <td className="px-4 py-2 text-[#6B6B6B]">{c.suburb || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
