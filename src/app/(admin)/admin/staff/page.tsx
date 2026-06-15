import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function StaffPage() {
  const supabase = await createServerClient()
  const { data: staff } = await supabase
    .from('users')
    .select('id, name, name_kana, phone, is_active, created_at')
    .eq('role', 'staff')
    .order('name')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">スタッフ管理</h1>
        <Link href="/admin/staff/new"
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">
          + 新規登録
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-4 py-3">氏名</th>
              <th className="text-left px-4 py-3">電話番号</th>
              <th className="text-left px-4 py-3">状態</th>
              <th className="text-left px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {staff?.map((s) => (
              <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{s.name}</td>
                <td className="px-4 py-3 text-gray-600">{s.phone ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {s.is_active ? '在職中' : '退職'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/staff/${s.id}`} className="text-blue-600 hover:underline">詳細</Link>
                </td>
              </tr>
            ))}
            {!staff?.length && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  スタッフが登録されていません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
