'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface AuditLog {
  id: string
  action: string
  target?: string
  adminEmail: string
  createdAt: string
}

export default function AdminAuditPage() {
  const router = useRouter()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/audit').then(r => {
      if (r.status === 401) { router.push('/admin/login'); return null }
      return r.json()
    }).then(data => { if (data) { setLogs(data); setLoading(false) } })
  }, [router])

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-[#1B4332] mb-6">Audit Log</h1>
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Timestamp</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Action</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Target</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map(l => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-[#6B6B6B] whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className="bg-[#1B4332]/10 text-[#1B4332] px-2 py-0.5 rounded font-mono text-xs">{l.action}</span>
                  </td>
                  <td className="px-4 py-3 text-[#6B6B6B] font-mono text-xs truncate max-w-xs">{l.target || '—'}</td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{l.adminEmail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
