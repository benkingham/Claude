'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  paused: boolean
  suspended: boolean
  profileComplete: boolean
  createdAt: string
  photoUrl?: string
}

export default function AdminUsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/users').then(r => {
      if (r.status === 401) { router.push('/admin/login'); return null }
      return r.json()
    }).then(data => { if (data) { setUsers(data); setLoading(false) } })
  }, [router])

  async function suspend(id: string) {
    await fetch(`/api/admin/users/${id}/suspend`, { method: 'PUT' })
    setUsers(prev => prev.map(u => u.id === id ? { ...u, suspended: !u.suspended } : u))
  }

  async function deleteUser(id: string) {
    if (!confirm('Delete this user permanently?')) return
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-[#1B4332] mb-6">Users</h1>
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">User</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Email</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Status</th>
                <th className="text-left px-4 py-3 font-medium text-[#6B6B6B]">Joined</th>
                <th className="text-right px-4 py-3 font-medium text-[#6B6B6B]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                        {u.photoUrl ? <Image src={u.photoUrl} alt="" width={32} height={32} className="object-cover" /> : <div className="w-full h-full flex items-center justify-center text-sm">🂡</div>}
                      </div>
                      <span className="font-medium text-[#1A1A1A]">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.suspended ? 'bg-red-100 text-red-700' : u.paused ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {u.suspended ? 'Suspended' : u.paused ? 'Paused' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => router.push(`/profile/${u.id}`)} className="text-xs text-[#1B4332] hover:underline">View</button>
                      <button onClick={() => suspend(u.id)} className="text-xs text-amber-600 hover:underline">{u.suspended ? 'Unsuspend' : 'Suspend'}</button>
                      <button onClick={() => deleteUser(u.id)} className="text-xs text-red-500 hover:underline">Delete</button>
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
