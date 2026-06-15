import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

const statusLabel: Record<string, string> = {
  scheduled: '予定', in_progress: '進行中', completed: '完了', cancelled: 'キャンセル',
}

export default async function SchedulesPage() {
  const supabase = await createServerClient()

  const now = new Date().toISOString()

  const { data: schedules } = await supabase
    .from('schedules')
    .select('id, scheduled_at, duration_minutes, service_type, status, clients(name), users(name)')
    .gte('scheduled_at', now.split('T')[0])
    .order('scheduled_at')
    .limit(50)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">スケジュール管理</h1>
        <Link href="/admin/schedules/new"
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">
          + 新規作成
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-4 py-3">日付</th>
              <th className="text-left px-4 py-3">時刻</th>
              <th className="text-left px-4 py-3">利用者</th>
              <th className="text-left px-4 py-3">担当スタッフ</th>
              <th className="text-left px-4 py-3">サービス</th>
              <th className="text-left px-4 py-3">状態</th>
            </tr>
          </thead>
          <tbody>
            {schedules?.map((s) => {
              const dt = new Date(s.scheduled_at)
              const date = dt.toLocaleDateString('ja-JP', { month: '2-digit', day: '2-digit', weekday: 'short' })
              const time = dt.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
              return (
                <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800">{date}</td>
                  <td className="px-4 py-3 text-gray-600">{time}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{(s.clients as any)?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{(s.users as any)?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{s.service_type ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      s.status === 'completed' ? 'bg-green-100 text-green-700' :
                      s.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      s.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {statusLabel[s.status] ?? s.status}
                    </span>
                  </td>
                </tr>
              )
            })}
            {!schedules?.length && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  スケジュールがありません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
