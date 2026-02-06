'use client'

import { useMemo } from 'react'
import { useLeaderboard } from '@/hooks/useLeaderboard'
import { LeaderboardCard } from '@/components/leaderboard/LeaderboardCard'
import { LeaderboardChart } from '@/components/leaderboard/LeaderboardChart'
import { StatsOverview } from '@/components/leaderboard/StatsOverview'
import type { Profile, LeaderboardEntry } from '@/lib/types'

interface LeaderboardClientProps {
  profile: Profile
  initialEntries: LeaderboardEntry[]
}

export function LeaderboardClient({
  profile,
  initialEntries,
}: LeaderboardClientProps) {
  const { entries } = useLeaderboard(
    { familyId: profile.family_id },
    initialEntries
  )

  const choresSorted = useMemo(
    () =>
      [...entries].sort(
        (a, b) => b.total_chores_done - a.total_chores_done
      ),
    [entries]
  )

  const earnedSorted = useMemo(
    () =>
      [...entries].sort(
        (a, b) => b.total_earned_cents - a.total_earned_cents
      ),
    [entries]
  )

  const maxChores = useMemo(
    () => Math.max(...entries.map((e) => e.total_chores_done), 1),
    [entries]
  )

  const maxEarned = useMemo(
    () => Math.max(...entries.map((e) => e.total_earned_cents), 1),
    [entries]
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          Family Leaderboard
          <span className="text-2xl" role="img" aria-label="trophy">
            &#127942;
          </span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          See how everyone is doing with their chores!
        </p>
      </div>

      {/* Stats Overview */}
      <StatsOverview entries={entries} />

      {/* Most Chores Done section */}
      {choresSorted.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span role="img" aria-label="star">&#11088;</span>
            Most Chores Done
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {choresSorted.map((entry, idx) => (
              <LeaderboardCard
                key={entry.kid_id}
                entry={entry}
                rank={idx + 1}
                maxChores={maxChores}
                maxEarned={maxEarned}
              />
            ))}
          </div>
        </section>
      )}

      {/* Most Money Earned section */}
      {earnedSorted.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <span role="img" aria-label="money">&#128176;</span>
            Most Money Earned
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {earnedSorted.map((entry, idx) => (
              <LeaderboardCard
                key={entry.kid_id}
                entry={entry}
                rank={idx + 1}
                maxChores={maxChores}
                maxEarned={maxEarned}
              />
            ))}
          </div>
        </section>
      )}

      {/* Chart comparison */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          Visual Comparison
        </h2>
        <LeaderboardChart entries={entries} />
      </section>

      {/* Empty state */}
      {entries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-5xl mb-4" role="img" aria-label="chart">
            &#128200;
          </span>
          <p className="text-lg font-medium text-muted-foreground">
            No leaderboard data yet
          </p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Stats will appear once chores are approved.
          </p>
        </div>
      )}
    </div>
  )
}
