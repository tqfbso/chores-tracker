import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ParentDashboardClient } from './client'
import type { Profile, Chore } from '@/lib/types'

export default async function ParentDashboardPage() {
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

  if (!profile || profile.role !== 'parent') {
    redirect('/login')
  }

  const { data: chores } = await supabase
    .from('chores')
    .select('*')
    .eq('family_id', profile.family_id)
    .order('created_at', { ascending: false })

  const { data: familyProfiles } = await supabase
    .from('profiles')
    .select('*')
    .eq('family_id', profile.family_id)

  return (
    <ParentDashboardClient
      profile={profile}
      initialChores={(chores as Chore[]) ?? []}
      familyProfiles={(familyProfiles as Profile[]) ?? []}
    />
  )
}
