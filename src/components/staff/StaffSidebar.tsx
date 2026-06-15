'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'
import { cn } from '@/utils/cn'

const navItems = [
  { href: '/staff/dashboard', label: 'ダッシュボード', icon: '🏠' },
  { href: '/staff/schedules', label: '本日の予定', icon: '📅' },
  { href: '/staff/visit-records', label: '訪問記録', icon: '📝' },
  { href: '/staff/clients', label: '担当利用者', icon: '👤' },
  { href: '/staff/notifications', label: '通知', icon: '🔔' },
]

export default function StaffSidebar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <p className="text-xs text-gray-500">支援員</p>
        <p className="font-semibold text-gray-800 truncate">{userName}</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition',
              pathname.startsWith(item.href)
                ? 'bg-green-50 text-green-700 font-medium'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          🚪 ログアウト
        </button>
      </div>
    </aside>
  )
}
