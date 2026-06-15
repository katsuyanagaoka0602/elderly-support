import { createServerClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerClient()

  const { data: staff } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .eq('role', 'staff')
    .single()

  if (!staff) notFound()

  const { data: assignments } = await supabase
    .from('staff_assignments')
    .select('id, client_id, clients(name, care_level)')
    .eq('staff_id', id)

  const { data: records } = await supabase
    .from('visit_records')
    .select('id, visit_date, clients(name)')
    .eq('staff_id', id)
    .order('visit_date', { ascending: false })
    .limit(10)

  const careLevelLabel: Record<string, string> = {
    support1: '要支援1', support2: '要支援2',
    care1: '要介護1', care2: '要介護2', care3: '要介護3', care4: '要介護4', care5: '要介護5',
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/staff" className="text-gray-400 hover:text-gray-600 text-sm">← 一覧に戻る</Link>
        <h1 className="text-xl font-bold text-gray-800">{staff.name}</h1>
        {staff.name_kana && <span className="text-sm text-gray-500">{staff.name_kana}</span>}
        <span className={`ml-auto px-2 py-0.5 rounded-full text-xs font-medium ${
          staff.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
        }`}>
          {staff.is_active ? '在職中' : '退職'}
        </span>
      </div>

      {/* 基本情報 */}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">基本情報</h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-gray-500 mb-0.5">電話番号</p>
            <p className="text-sm text-gray-800">{staff.phone || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">登録日</p>
            <p className="text-sm text-gray-800">{staff.created_at?.split('T')[0]}</p>
          </div>
        </div>
      </div>

      {/* 担当利用者 */}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">
          担当利用者（{assignments?.length ?? 0}名）
        </h2>
        {assignments?.length ? (
          <div className="space-y-2">
            {assignments.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <Link href={`/admin/clients/${a.client_id}`} className="text-sm font-medium text-blue-600 hover:underline">
                  {(a.clients as any)?.name}
                </Link>
                <span className="text-xs text-gray-500">
                  {careLevelLabel[(a.clients as any)?.care_level] ?? ''}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">担当利用者なし</p>
        )}
      </div>

      {/* 最近の訪問記録 */}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">最近の訪問記録</h2>
        {records?.length ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2">日付</th>
                <th className="pb-2">利用者</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="py-2 text-gray-600">{r.visit_date}</td>
                  <td className="py-2 text-gray-800">{(r.clients as any)?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gray-400">記録がありません</p>
        )}
      </div>
    </div>
  )
}
