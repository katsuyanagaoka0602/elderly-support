'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

export default function NewSchedulePage() {
  const router = useRouter()
  const [clients, setClients] = useState<{ id: string; name: string }[]>([])
  const [staff, setStaff] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    client_id: '', staff_id: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    duration_minutes: '60',
    service_type: '',
    notes: '',
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    Promise.all([
      supabase.from('clients').select('id, name').eq('status', 'active').order('name'),
      supabase.from('users').select('id, name').eq('role', 'staff').eq('is_active', true).order('name'),
    ]).then(([c, s]) => {
      setClients(c.data ?? [])
      setStaff(s.data ?? [])
    })
  }, [])

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const scheduled_at = `${form.date}T${form.time}:00`

    const { error } = await supabase.from('schedules').insert({
      client_id: form.client_id,
      staff_id: form.staff_id,
      scheduled_at,
      duration_minutes: parseInt(form.duration_minutes),
      service_type: form.service_type || null,
      notes: form.notes || null,
      status: 'scheduled',
    })

    if (error) { setError(error.message); setLoading(false); return }
    router.push('/admin/schedules')
  }

  const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-bold text-gray-800 mb-6">スケジュール 新規作成</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">利用者 *</label>
          <select className={inp} value={form.client_id} onChange={(e) => set('client_id', e.target.value)} required>
            <option value="">選択してください</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">担当スタッフ *</label>
          <select className={inp} value={form.staff_id} onChange={(e) => set('staff_id', e.target.value)} required>
            <option value="">選択してください</option>
            {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">日付 *</label>
            <input type="date" className={inp} value={form.date} onChange={(e) => set('date', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">時刻 *</label>
            <input type="time" className={inp} value={form.time} onChange={(e) => set('time', e.target.value)} required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">所要時間（分）</label>
          <select className={inp} value={form.duration_minutes} onChange={(e) => set('duration_minutes', e.target.value)}>
            <option value="30">30分</option>
            <option value="60">1時間</option>
            <option value="90">1時間30分</option>
            <option value="120">2時間</option>
            <option value="180">3時間</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">サービス種別</label>
          <input className={inp} placeholder="例：身体介護、生活援助" value={form.service_type} onChange={(e) => set('service_type', e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
          <textarea className={`${inp} h-20 resize-none`} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()}
            className="flex-1 border border-gray-300 text-gray-700 rounded-lg py-2 text-sm hover:bg-gray-50">
            キャンセル
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm hover:bg-blue-700 disabled:opacity-50">
            {loading ? '作成中...' : '作成する'}
          </button>
        </div>
      </form>
    </div>
  )
}
