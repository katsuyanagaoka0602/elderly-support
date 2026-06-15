import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import FamilyHeader from '@/components/family/FamilyHeader'

export default async function FamilyLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role, name')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'family') redirect('/login')

  return (
    <div className="min-h-screen bg-gray-50">
      <FamilyHeader userName={profile.name} />
      <main className="max-w-2xl mx-auto p-4">
        {children}
      </main>
    </div>
  )
}
