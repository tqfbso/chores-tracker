import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { LeaderboardClient } from './client'
import type { Profile, LeaderboardEntry } from '@/lib/types'

export default async function LeaderboardPage() {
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

  const { data: entries } = await supabase
    .from('leaderboard_stats')
    .select('*')
    .eq('family_id', profile.family_id)

  return (
    <LeaderboardClient
      profile={profile}
      initialEntries={(entries as LeaderboardEntry[]) ?? []}
    />
  )
}
