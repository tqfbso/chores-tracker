import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile, Chore } from '@/lib/types'
import { KidDashboardClient } from './client'

export default async function KidDashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single<Profile>()

  if (!profile) {
    redirect('/login')
  }

  if (profile.role !== 'kid') {
    redirect('/parent/dashboard')
  }

  const { data: chores } = await supabase
    .from('chores')
    .select('*')
    .eq('family_id', profile.family_id)
    .eq('created_by', user.id)
    .order('created_at', { ascending: false })

  return (
    <KidDashboardClient
      profile={profile}
      initialChores={(chores as Chore[]) ?? []}
    />
  )
}
