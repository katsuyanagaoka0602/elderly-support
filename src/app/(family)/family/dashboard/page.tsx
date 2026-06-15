import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function FamilyDashboard() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: familyMember } = await supabase
    .from('family_members')
    .select('client_id, relationship, clients(name, care_level, address_line, phone)')
    .eq('user_id', user!.id)
    .single()

  const client = (familyMember?.clients as any)

  const { data: recentRecords } = await supabase
    .from('visit_records')
    .select('id, visit_date, physical_condition, notes, users(name)')
    .eq('client_id', familyMember?.client_id)
    .order('visit_date', { ascending: false })
    .limit(3)

  const careLevelLabel: Record<string, string> = {
    support1: '要支援1', support2: '要支援2',
    care1: '要介護1', care2: '要介護2', care3: '要介護3', care4: '要介護4', care5: '要介護5',
  }

  return (
    <div className="space-y-4 pt-4">
      {client && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-xs text-gray-500 mb-1">ご家族の情報</p>
          <h2 className="text-lg font-bold text-gray-800">{client.name}</h2>
          <p className="text-sm text-gray-600">{careLevelLabel[client.care_level] ?? client.care_level}</p>
          {client.address_line && <p className="text-sm text-gray-500 mt-1">{client.address_line}</p>}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">最近の訪問記録</h2>
          <Link href="/family/records" className="text-sm text-blue-600">すべて見る</Link>
        </div>

        {recentRecords?.map((r) => (
          <div key={r.id} className="border-b last:border-0 py-3">
            <div className="flex items-center justify-between mb-1">
              <p className="font-medium text-gray-800">{r.visit_date}</p>
              <p className="text-xs text-gray-500">{(r.users as any)?.name}</p>
            </div>
            {r.physical_condition && (
              <p className="text-sm text-gray-600">身体: {r.physical_condition}</p>
            )}
            {r.notes && (
              <p className="text-sm text-gray-500 mt-1">{r.notes}</p>
            )}
          </div>
        ))}

        {!recentRecords?.length && (
          <p className="text-sm text-gray-400 text-center py-4">記録がありません</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/family/records"
          className="bg-white rounded-xl shadow-sm p-4 text-center hover:bg-gray-50">
          <p className="text-2xl mb-1">📋</p>
          <p className="text-sm font-medium text-gray-700">訪問記録</p>
        </Link>
        <Link href="/family/invoices"
          className="bg-white rounded-xl shadow-sm p-4 text-center hover:bg-gray-50">
          <p className="text-2xl mb-1">💴</p>
          <p className="text-sm font-medium text-gray-700">請求明細</p>
        </Link>
      </div>
    </div>
  )
}
