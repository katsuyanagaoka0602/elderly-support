import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const LINE_API = 'https://api.line.me/v2/bot/message/push'

serve(async (req) => {
  const { emergency_log_id } = await req.json()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // 緊急ログを取得
  const { data: log } = await supabase
    .from('emergency_logs')
    .select('*, clients(name), users!reporter_id(name)')
    .eq('id', emergency_log_id)
    .single()

  if (!log) return new Response('Not found', { status: 404 })

  const severityLabel: Record<string, string> = {
    low: '⚠️ 要注意',
    medium: '🚨 緊急',
    high: '🆘 重篤',
    critical: '🚑 生命危機',
  }

  const message = [
    `${severityLabel[log.severity]} 緊急連絡`,
    `利用者: ${log.clients?.name}`,
    `報告者: ${log.users?.name}`,
    `状況: ${log.description}`,
    `発生日時: ${new Date(log.occurred_at).toLocaleString('ja-JP')}`,
  ].join('\n')

  // 通知対象の家族を取得
  const { data: families } = await supabase
    .from('family_members')
    .select('line_user_id, name')
    .eq('client_id', log.client_id)
    .eq('notify_emergency', true)
    .not('line_user_id', 'is', null)

  const token = Deno.env.get('LINE_CHANNEL_ACCESS_TOKEN')!
  const results = []

  for (const family of families ?? []) {
    const res = await fetch(LINE_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        to: family.line_user_id,
        messages: [{ type: 'text', text: message }],
      }),
    })
    results.push({ name: family.name, ok: res.ok })
  }

  // notified_at を更新
  await supabase
    .from('emergency_logs')
    .update({ notified_at: new Date().toISOString() })
    .eq('id', emergency_log_id)

  return new Response(JSON.stringify({ results }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
