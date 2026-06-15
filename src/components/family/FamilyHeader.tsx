'use client'

import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

export default function FamilyHeader({ userName }: { userName: string }) {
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
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <h1 className="font-bold text-gray-800">高齢者ライフサポート</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">{userName}</span>
        <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-800">
          ログアウト
        </button>
      </div>
    </header>
  )
}
