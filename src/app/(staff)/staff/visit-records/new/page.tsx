'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

export default function NewVisitRecordPage() {
  const router = useRouter()
  const [clients, setClients] = useState<{ id: string; full_name: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    client_id: '',
    visit_date: new Date().toISOString().split('T')[0],
    check_in_time: '',
    check_out_time: '',
    services_provided: '',
    physical_condition: '',
    mental_condition: '',
    meal_status: '',
    notes: '',
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    supabase
      .from('staff_assignments')
      .select('client_id, clients(id, full_name)')
      .then(({ data }) => {
        setClients(data?.map((d) => (d.clients as any)) ?? [])
      })
  }, [])

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('visit_records').insert({
      ...form,
      staff_id: user!.id,
    })

    if (error) { setError(error.message); setLoading(false); return }
    router.push('/staff/dashboard')
  }

  const textarea = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none h-20'
  const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500'

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold text-gray-800 mb-6">訪問記録 入力</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">利用者 *</label>
          <select className={inp} value={form.client_id} onChange={(e) => set('client_id', e.target.value)} required>
            <option value="">選択してください</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">訪問日 *</label>
          <input type="date" className={inp} value={form.visit_date} onChange={(e) => set('visit_date', e.target.value)} required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">開始時刻</label>
            <input type="time" className={inp} value={form.check_in_time} onChange={(e) => set('check_in_time', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">終了時刻</label>
            <input type="time" className={inp} value={form.check_out_time} onChange={(e) => set('check_out_time', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">提供サービス</label>
          <textarea className={textarea} value={form.services_provided} onChange={(e) => set('services_provided', e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">身体状態</label>
          <textarea className={textarea} value={form.physical_condition} onChange={(e) => set('physical_condition', e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">精神状態</label>
          <textarea className={textarea} value={form.mental_condition} onChange={(e) => set('mental_condition', e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">食事状況</label>
          <input className={inp} value={form.meal_status} onChange={(e) => set('meal_status', e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">特記事項</label>
          <textarea className={`${textarea} h-28`} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()}
            className="flex-1 border border-gray-300 text-gray-700 rounded-lg py-2 text-sm hover:bg-gray-50">
            キャンセル
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 bg-green-600 text-white rounded-lg py-2 text-sm hover:bg-green-700 disabled:opacity-50">
            {loading ? '保存中...' : '記録を保存'}
          </button>
        </div>
      </form>
    </div>
  )
}
