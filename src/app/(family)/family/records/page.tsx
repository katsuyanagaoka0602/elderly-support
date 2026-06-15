import { createServerClient } from '@/lib/supabase/server'

export default async function FamilyRecordsPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: fm } = await supabase
    .from('family_members')
    .select('client_id')
    .eq('user_id', user!.id)
    .single()

  const { data: records } = await supabase
    .from('visit_records')
    .select('id, visit_date, check_in_time, check_out_time, physical_condition, mental_condition, meal_status, notes, users(name)')
    .eq('client_id', fm?.client_id)
    .order('visit_date', { ascending: false })

  return (
    <div className="pt-4 space-y-3">
      <h1 className="text-lg font-bold text-gray-800">訪問記録</h1>

      {records?.map((r) => (
        <div key={r.id} className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="font-bold text-gray-800">{r.visit_date}</p>
            <p className="text-xs text-gray-500">担当: {(r.users as any)?.name}</p>
          </div>
          {(r.check_in_time || r.check_out_time) && (
            <p className="text-xs text-gray-500 mb-2">
              {r.check_in_time?.slice(0, 5)} 〜 {r.check_out_time?.slice(0, 5)}
            </p>
          )}
          {r.physical_condition && <p className="text-sm text-gray-700">身体状態: {r.physical_condition}</p>}
          {r.mental_condition && <p className="text-sm text-gray-700">精神状態: {r.mental_condition}</p>}
          {r.meal_status && <p className="text-sm text-gray-700">食事: {r.meal_status}</p>}
          {r.notes && <p className="text-sm text-gray-600 mt-2 border-t pt-2">{r.notes}</p>}
        </div>
      ))}

      {!records?.length && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
          記録がありません
        </div>
      )}
    </div>
  )
}
