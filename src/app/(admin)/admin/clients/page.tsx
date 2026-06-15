import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

const careLevelLabel: Record<string, string> = {
  support1: '要支援1', support2: '要支援2',
  care1: '要介護1', care2: '要介護2', care3: '要介護3', care4: '要介護4', care5: '要介護5',
}

const statusLabel: Record<string, string> = {
  active: 'アクティブ', inactive: '停止中', pending: '審査中',
}

export default async function ClientsPage() {
  const supabase = await createServerClient()
  const { data: clients } = await supabase
    .from('clients')
    .select('id, name, care_level, status, phone')
    .order('name')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">利用者管理</h1>
        <Link
          href="/admin/clients/new"
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + 新規登録
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-4 py-3">氏名</th>
              <th className="text-left px-4 py-3">介護度</th>
              <th className="text-left px-4 py-3">状態</th>
              <th className="text-left px-4 py-3">電話番号</th>
              <th className="text-left px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {clients?.map((c) => (
              <tr key={c.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{c.name}</td>
                <td className="px-4 py-3 text-gray-600">{careLevelLabel[c.care_level] ?? c.care_level}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    c.status === 'active' ? 'bg-green-100 text-green-700' :
                    c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {statusLabel[c.status] ?? c.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{c.phone ?? '—'}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/clients/${c.id}`} className="text-blue-600 hover:underline">
                    詳細
                  </Link>
                </td>
              </tr>
            ))}
            {!clients?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  利用者が登録されていません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
