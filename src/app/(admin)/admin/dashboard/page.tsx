import { createServerClient } from '@/lib/supabase/server'

export default async function AdminDashboard() {
  const supabase = await createServerClient()

  const [{ count: clientCount }, { count: staffCount }, { count: todaySchedules }, { count: pendingInvoices }] =
    await Promise.all([
      supabase.from('clients').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'staff'),
      supabase.from('schedules').select('*', { count: 'exact', head: true })
        .gte('scheduled_at', new Date().toISOString().split('T')[0] + 'T00:00:00')
        .lt('scheduled_at', new Date().toISOString().split('T')[0] + 'T23:59:59'),
      supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('status', 'issued'),
    ])

  const stats = [
    { label: '利用者数（アクティブ）', value: clientCount ?? 0, color: 'bg-blue-500' },
    { label: 'スタッフ数', value: staffCount ?? 0, color: 'bg-green-500' },
    { label: '本日の訪問予定', value: todaySchedules ?? 0, color: 'bg-orange-500' },
    { label: '未収請求', value: pendingInvoices ?? 0, color: 'bg-red-500' },
  ]

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">ダッシュボード</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm p-4">
            <div className={`w-2 h-8 ${s.color} rounded mb-3`} />
            <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <RecentActivities />
    </div>
  )
}

async function RecentActivities() {
  const supabase = await createServerClient()

  const { data: records } = await supabase
    .from('visit_records')
    .select('id, visit_date, clients(name), users(name)')
    .order('visit_date', { ascending: false })
    .limit(5)

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <h2 className="font-semibold text-gray-800 mb-4">最近の訪問記録</h2>
      {!records?.length ? (
        <p className="text-sm text-gray-500">記録がありません</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="pb-2">日付</th>
              <th className="pb-2">利用者</th>
              <th className="pb-2">担当スタッフ</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b last:border-0">
                <td className="py-2">{r.visit_date}</td>
                <td className="py-2">{(r.clients as any)?.name}</td>
                <td className="py-2">{(r.users as any)?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
