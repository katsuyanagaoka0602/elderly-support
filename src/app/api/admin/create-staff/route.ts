import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { createClient } from '@supabase/supabase-js'

const adminSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export async function POST(req: NextRequest) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: '未認証' }, { status: 401 })

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: '権限なし' }, { status: 403 })

  const { name, name_kana, email, password, phone } = await req.json()
  if (!name || !email) return NextResponse.json({ error: '氏名・メールは必須です' }, { status: 400 })

  // 既存ユーザーをメールで検索
  const { data: existingUsers } = await adminSupabase.auth.admin.listUsers()
  const existingUser = existingUsers?.users.find((u) => u.email === email)

  let userId: string

  if (existingUser) {
    // 既存ユーザーが管理者の場合は上書き禁止
    const { data: existingProfile } = await adminSupabase
      .from('users')
      .select('role')
      .eq('id', existingUser.id)
      .single()

    if (existingProfile?.role === 'admin') {
      return NextResponse.json({ error: 'このメールアドレスは管理者アカウントのため登録できません' }, { status: 400 })
    }

    userId = existingUser.id
  } else {
    // 新規作成
    if (!password) return NextResponse.json({ error: 'パスワードは必須です' }, { status: 400 })

    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (authError) return NextResponse.json({ error: authError.message }, { status: 400 })
    userId = authData.user.id
  }

  // usersテーブルをスタッフとして更新
  const { error: updateError } = await adminSupabase
    .from('users')
    .update({ name, name_kana: name_kana || null, phone: phone || null, role: 'staff', is_active: true })
    .eq('id', userId)

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
