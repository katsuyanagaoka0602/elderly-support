import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function StaffDashboard() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  const today = new Date().toISOString().split('T')[0]

  const { data: todaySchedules } = await supabase
    .from('schedules')
    .select('id, scheduled_at, duration_minutes, status, clients(name, address_line)')
    .eq('staff_id', user!.id)
    .gte('scheduled_at', today + 'T00:00:00')
    .lt('scheduled_at', today + 'T23:59:59')
    .order('scheduled_at')

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">本日の予定</h1>

      <div className="space-y-3">
        {todaySchedules?.map((s) => (
          <div key={s.id} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <div className="text-center min-w-16">
              <p className="text-lg font-bold text-gray-800">
                {new Date(s.scheduled_at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-800">{(s.clients as any)?.name}</p>
              <p className="text-sm text-gray-500">{(s.clients as any)?.address_line ?? '住所未登録'}</p>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              s.status === 'completed' ? 'bg-green-100 text-green-700' :
              s.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {s.status === 'completed' ? '完了' : s.status === 'in_progress' ? '進行中' : '予定'}
            </span>
          </div>
        ))}
        {!todaySchedules?.length && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
            本日の予定はありません
          </div>
        )}
      </div>

      <div className="mt-6">
        <Link
          href="/staff/visit-records/new"
          className="inline-block bg-green-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-green-700"
        >
          + 訪問記録を入力
        </Link>
      </div>
    </div>
  )
}
