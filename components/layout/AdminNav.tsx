'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/reports', label: 'Reports' },
  { href: '/admin/clubs', label: 'Clubs' },
  { href: '/admin/audit', label: 'Audit Log' },
]

export function AdminNav() {
  const pathname = usePathname()
  return (
    <aside className="w-48 min-h-screen bg-[#1B4332] text-white flex flex-col">
      <div className="p-5 border-b border-white/10">
        <h1 className="font-display text-lg font-bold">🂡 Admin</h1>
        <p className="text-xs text-white/60 mt-0.5">Bridge Partner Finder</p>
      </div>
      <nav className="flex flex-col p-3 gap-1 flex-1">
        {links.map(l => (
          <Link
            key={l.href}
            href={l.href}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === l.href ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <form action="/api/admin/logout" method="POST" className="p-3">
        <button className="w-full text-left px-3 py-2 text-sm text-white/60 hover:text-white transition-colors">
          Sign out
        </button>
      </form>
    </aside>
  )
}
