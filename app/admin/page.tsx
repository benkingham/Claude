import { verifyAdminSession } from '@/lib/adminAuth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export default async function AdminDashboard() {
  if (!await verifyAdminSession()) redirect('/admin/login')

  const [totalUsers, activeProfiles, pendingReports, pendingClubs, newUsers] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { profileComplete: true, paused: false, suspended: false } }),
    prisma.report.count({ where: { resolved: false } }),
    prisma.clubSuggestion.count({ where: { status: 'PENDING' } }),
    prisma.user.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
  ])

  const stats = [
    { label: 'Total Users', value: totalUsers, icon: '👥' },
    { label: 'Active Profiles', value: activeProfiles, icon: '✅' },
    { label: 'Pending Reports', value: pendingReports, icon: '⚠️' },
    { label: 'Club Suggestions', value: pendingClubs, icon: '🏛' },
    { label: 'New (7 days)', value: newUsers, icon: '🆕' },
  ]

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-[#1B4332] mb-8">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-[12px] shadow-sm p-5 flex flex-col items-center text-center">
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-3xl font-bold text-[#1B4332] font-display">{s.value}</div>
            <div className="text-xs text-[#6B6B6B] mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
