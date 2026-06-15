import { createServerClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

const careLevelLabel: Record<string, string> = {
  support1: '要支援1', support2: '要支援2',
  care1: '要介護1', care2: '要介護2', care3: '要介護3', care4: '要介護4', care5: '要介護5',
}

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerClient()

  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (!client) notFound()

  const { data: records } = await supabase
    .from('visit_records')
    .select('id, visit_date, physical_condition, mental_condition, meal_status, notes, users(name)')
    .eq('client_id', id)
    .order('visit_date', { ascending: false })
    .limit(10)

  const { data: assignments } = await supabase
    .from('staff_assignments')
    .select('id, users(name)')
    .eq('client_id', id)

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/clients" className="text-gray-400 hover:text-gray-600 text-sm">← 一覧に戻る</Link>
          <h1 className="text-xl font-bold text-gray-800">{client.name}</h1>
          <span className="text-sm text-gray-500">{client.name_kana}</span>
        </div>
        <Link href={`/admin/clients/${id}/edit`}
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">
          編集
        </Link>
      </div>

      {/* 基本情報 */}
      <Section title="基本情報">
        <Grid>
          <Item label="生年月日" value={client.birth_date} />
          <Item label="性別" value={client.gender === 'male' ? '男性' : client.gender === 'female' ? '女性' : 'その他'} />
          <Item label="介護度" value={careLevelLabel[client.care_level] ?? client.care_level} />
          <Item label="状態" value={client.status === 'active' ? 'アクティブ' : client.status === 'inactive' ? '停止中' : '審査中'} />
        </Grid>
      </Section>

      {/* 住所・連絡先 */}
      <Section title="住所・連絡先">
        <Grid>
          <Item label="郵便番号" value={client.postal_code} />
          <Item label="都道府県" value={client.prefecture} />
          <Item label="市区町村" value={client.city} />
          <Item label="番地・建物名" value={client.address_line} />
          <Item label="電話番号" value={client.phone} />
        </Grid>
      </Section>

      {/* 緊急連絡先 */}
      <Section title="緊急連絡先">
        <Grid>
          <Item label="氏名" value={client.emergency_contact_name} />
          <Item label="電話番号" value={client.emergency_contact_phone} />
        </Grid>
      </Section>

      {/* 医療情報 */}
      <Section title="医療情報">
        <div className="space-y-3">
          {client.medical_notes && <Item label="医療メモ" value={client.medical_notes} />}
          {client.medications && <Item label="服薬情報" value={client.medications} />}
          {client.allergy_notes && <Item label="アレルギー" value={client.allergy_notes} />}
          {!client.medical_notes && !client.medications && !client.allergy_notes && (
            <p className="text-sm text-gray-400">登録なし</p>
          )}
        </div>
      </Section>

      {/* 担当スタッフ */}
      <Section title="担当スタッフ">
        {assignments?.length ? (
          <div className="flex flex-wrap gap-2">
            {assignments.map((a) => (
              <span key={a.id} className="bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full">
                {(a.users as any)?.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">担当スタッフ未割当</p>
        )}
      </Section>

      {/* 最近の訪問記録 */}
      <Section title="最近の訪問記録">
        {records?.length ? (
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r.id} className="border border-gray-100 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-gray-800">{r.visit_date}</p>
                  <p className="text-xs text-gray-500">{(r.users as any)?.name}</p>
                </div>
                {r.physical_condition && <p className="text-sm text-gray-600">身体: {r.physical_condition}</p>}
                {r.mental_condition && <p className="text-sm text-gray-600">精神: {r.mental_condition}</p>}
                {r.meal_status && <p className="text-sm text-gray-600">食事: {r.meal_status}</p>}
                {r.notes && <p className="text-sm text-gray-500 mt-1 border-t pt-1">{r.notes}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">記録がありません</p>
        )}
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <h2 className="font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">{title}</h2>
      {children}
    </div>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>
}

function Item({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="text-sm text-gray-800">{value || '—'}</p>
    </div>
  )
}
