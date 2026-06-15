'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

const careLevels = [
  { value: 'support1', label: '要支援1' },
  { value: 'support2', label: '要支援2' },
  { value: 'care1', label: '要介護1' },
  { value: 'care2', label: '要介護2' },
  { value: 'care3', label: '要介護3' },
  { value: 'care4', label: '要介護4' },
  { value: 'care5', label: '要介護5' },
]

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', name_kana: '', birth_date: '', gender: 'male',
    care_level: 'care1', postal_code: '', prefecture: '', city: '', address_line: '', phone: '',
    emergency_contact_name: '', emergency_contact_phone: '', medical_notes: '',
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.from('clients').insert({ ...form, status: 'active' })

    if (error) { setError(error.message); setLoading(false); return }
    router.push('/admin/clients')
  }

  const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold text-gray-800 mb-6">利用者 新規登録</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">氏名 *</label>
            <input className={inp} value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">フリガナ</label>
            <input className={inp} value={form.name_kana} onChange={(e) => set('name_kana', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">生年月日 *</label>
            <input type="date" className={inp} value={form.birth_date} onChange={(e) => set('birth_date', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">性別 *</label>
            <select className={inp} value={form.gender} onChange={(e) => set('gender', e.target.value)}>
              <option value="male">男性</option>
              <option value="female">女性</option>
              <option value="other">その他</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">介護度 *</label>
          <select className={inp} value={form.care_level} onChange={(e) => set('care_level', e.target.value)}>
            {careLevels.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">郵便番号</label>
          <input className={inp} placeholder="例：310-0000" value={form.postal_code} onChange={(e) => set('postal_code', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">都道府県 *</label>
            <input className={inp} placeholder="例：茨城県" value={form.prefecture} onChange={(e) => set('prefecture', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">市区町村 *</label>
            <input className={inp} placeholder="例：水戸市" value={form.city} onChange={(e) => set('city', e.target.value)} required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">番地・建物名</label>
          <input className={inp} placeholder="例：中央1-2-3" value={form.address_line} onChange={(e) => set('address_line', e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">電話番号</label>
          <input type="tel" className={inp} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">緊急連絡先氏名</label>
            <input className={inp} value={form.emergency_contact_name} onChange={(e) => set('emergency_contact_name', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">緊急連絡先電話</label>
            <input type="tel" className={inp} value={form.emergency_contact_phone} onChange={(e) => set('emergency_contact_phone', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">医療メモ</label>
          <textarea className={`${inp} h-24 resize-none`} value={form.medical_notes} onChange={(e) => set('medical_notes', e.target.value)} />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()}
            className="flex-1 border border-gray-300 text-gray-700 rounded-lg py-2 text-sm hover:bg-gray-50">
            キャンセル
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm hover:bg-blue-700 disabled:opacity-50">
            {loading ? '登録中...' : '登録する'}
          </button>
        </div>
      </form>
    </div>
  )
}
