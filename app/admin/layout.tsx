import Link from 'next/link'

const NAV = [
  { href: '/admin', label: 'All Applications', icon: '📋' },
  { href: '/admin?status=submitted', label: 'Submitted', icon: '📬' },
  { href: '/admin?status=under_review', label: 'Under Review', icon: '🔍' },
  { href: '/admin?status=approved', label: 'Approved', icon: '✅' },
  { href: '/admin?status=denied', label: 'Denied', icon: '❌' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        {/* Brand */}
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm flex-shrink-0">
              <span className="text-white text-[10px] font-bold">TX</span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-gray-900 text-sm leading-none">Odyssey Admin</p>
              <p className="text-[11px] text-gray-400 mt-0.5 truncate">Texas ESA Program</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              <span className="text-base">{icon}</span>
              <span className="truncate">{label}</span>
            </Link>
          ))}

          <div className="pt-2 mt-2 border-t border-gray-100">
            <a
              href="/api/admin/export"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              <span className="text-base">⬇️</span>
              <span>Export CSV</span>
            </a>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Internal use only.<br />
            Credentials: <code className="text-gray-500">admin / odyssey2025</code>
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
