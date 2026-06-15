import { createServerClient } from '@/lib/supabase/server'

export default async function FamilyInvoicesPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: fm } = await supabase
    .from('family_members')
    .select('client_id')
    .eq('user_id', user!.id)
    .single()

  const { data: invoices } = await supabase
    .from('invoices')
    .select('id, invoice_number, billing_month, total_amount, status, due_date')
    .eq('client_id', fm?.client_id)
    .order('billing_month', { ascending: false })

  const statusLabel: Record<string, string> = {
    draft: '準備中', issued: '未払い', paid: '支払済', overdue: '延滞',
  }

  return (
    <div className="pt-4 space-y-3">
      <h1 className="text-lg font-bold text-gray-800">請求明細</h1>

      {invoices?.map((inv) => (
        <div key={inv.id} className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-1">
            <p className="font-bold text-gray-800">{inv.billing_month}</p>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              inv.status === 'paid' ? 'bg-green-100 text-green-700' :
              inv.status === 'issued' ? 'bg-blue-100 text-blue-700' :
              inv.status === 'overdue' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {statusLabel[inv.status] ?? inv.status}
            </span>
          </div>
          <p className="text-xs text-gray-500 mb-2">請求番号: {inv.invoice_number}</p>
          <p className="text-xl font-bold text-gray-800">¥{inv.total_amount.toLocaleString()}</p>
          {inv.due_date && (
            <p className="text-xs text-gray-500 mt-1">お支払期限: {inv.due_date}</p>
          )}
        </div>
      ))}

      {!invoices?.length && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
          請求データがありません
        </div>
      )}
    </div>
  )
}
