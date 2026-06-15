'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'
import { cn } from '@/utils/cn'

const navItems = [
  { href: '/admin/dashboard', label: 'ダッシュボード', icon: '🏠' },
  { href: '/admin/clients', label: '利用者管理', icon: '👤' },
  { href: '/admin/staff', label: 'スタッフ管理', icon: '👥' },
  { href: '/admin/schedules', label: 'スケジュール', icon: '📅' },
  { href: '/admin/invoices', label: '請求管理', icon: '💴' },
  { href: '/admin/notifications', label: '通知', icon: '🔔' },
  { href: '/admin/settings', label: '設定', icon: '⚙️' },
]

export default function AdminSidebar({ userName }: { userName: string }) {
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
        <p className="text-xs text-gray-500">管理者</p>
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
                ? 'bg-blue-50 text-blue-700 font-medium'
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
