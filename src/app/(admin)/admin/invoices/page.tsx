import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

const statusLabel: Record<string, string> = {
  draft: '下書き', issued: '発行済', paid: '支払済', overdue: '延滞',
}

export default async function InvoicesPage() {
  const supabase = await createServerClient()
  const { data: invoices } = await supabase
    .from('invoices')
    .select('id, invoice_number, billing_month, total_amount, status, clients(name)')
    .order('billing_month', { ascending: false })
    .limit(50)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">請求管理</h1>
        <Link href="/admin/invoices/new"
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">
          + 新規作成
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-4 py-3">請求番号</th>
              <th className="text-left px-4 py-3">利用者</th>
              <th className="text-left px-4 py-3">請求月</th>
              <th className="text-right px-4 py-3">金額</th>
              <th className="text-left px-4 py-3">状態</th>
            </tr>
          </thead>
          <tbody>
            {invoices?.map((inv) => (
              <tr key={inv.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-blue-600">{inv.invoice_number}</td>
                <td className="px-4 py-3 text-gray-800">{(inv.clients as any)?.name}</td>
                <td className="px-4 py-3 text-gray-600">{inv.billing_month}</td>
                <td className="px-4 py-3 text-right font-medium">¥{inv.total_amount.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    inv.status === 'paid' ? 'bg-green-100 text-green-700' :
                    inv.status === 'issued' ? 'bg-blue-100 text-blue-700' :
                    inv.status === 'overdue' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {statusLabel[inv.status] ?? inv.status}
                  </span>
                </td>
              </tr>
            ))}
            {!invoices?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">請求データがありません</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
