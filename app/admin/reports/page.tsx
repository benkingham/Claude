'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Report {
  id: string
  reason: string
  notes?: string
  resolved: boolean
  createdAt: string
  reporter: { firstName: string; lastName: string }
  reported: { firstName: string; lastName: string }
  reportedId: string
}

const REASON_LABELS: Record<string, string> = {
  FAKE_PROFILE: 'Fake Profile', INAPPROPRIATE_PHOTO: 'Inappropriate Photo',
  SPAM: 'Spam', HARASSMENT: 'Harassment',
}

export default function AdminReportsPage() {
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/reports').then(r => {
      if (r.status === 401) { router.push('/admin/login'); return null }
      return r.json()
    }).then(data => { if (data) { setReports(data); setLoading(false) } })
  }, [router])

  async function resolve(id: string) {
    await fetch(`/api/admin/reports/${id}/resolve`, { method: 'PUT' })
    setReports(prev => prev.map(r => r.id === id ? { ...r, resolved: true } : r))
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-[#1B4332] mb-6">Reports</h1>
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Reporter</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Reported</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Reason</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Notes</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Date</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Status</th>
                <th className="text-right px-4 py-3 font-medium text-[#6B6B6B]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reports.map(r => (
                <tr key={r.id} className={r.resolved ? 'opacity-50' : ''}>
                  <td className="px-4 py-3 text-[#1A1A1A]">{r.reporter.firstName} {r.reporter.lastName}</td>
                  <td className="px-4 py-3 text-[#1A1A1A]">{r.reported.firstName} {r.reported.lastName}</td>
                  <td className="px-4 py-3">
                    <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs">{REASON_LABELS[r.reason]}</span>
                  </td>
                  <td className="px-4 py-3 text-[#6B6B6B] max-w-xs truncate">{r.notes || '—'}</td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${r.resolved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {r.resolved ? 'Resolved' : 'Open'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => router.push(`/profile/${r.reportedId}`)} className="text-xs text-[#1B4332] hover:underline">View Profile</button>
                      {!r.resolved && <button onClick={() => resolve(r.id)} className="text-xs text-green-600 hover:underline">Resolve</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
