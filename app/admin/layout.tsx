import { verifyAdminSession } from '@/lib/adminAuth'
import { redirect } from 'next/navigation'
import { AdminNav } from '@/components/layout/AdminNav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const isAdmin = await verifyAdminSession()
  // Don't redirect on login page
  return (
    <div className="flex min-h-screen">
      {isAdmin && <AdminNav />}
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  )
}
