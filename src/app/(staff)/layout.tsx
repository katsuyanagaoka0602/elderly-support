import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import StaffSidebar from '@/components/staff/StaffSidebar'

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role, name')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'staff') redirect('/login')

  return (
    <div className="flex h-screen bg-gray-100">
      <StaffSidebar userName={profile.name} />
      <main className="flex-1 overflow-auto p-6">
        {children}
      </main>
    </div>
  )
}
