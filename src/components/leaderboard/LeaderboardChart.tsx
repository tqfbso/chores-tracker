'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import type { LeaderboardEntry } from '@/lib/types'

const BAR_COLORS = [
  'bg-purple-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-blue-500',
  'bg-rose-500',
  'bg-cyan-500',
]

interface LeaderboardChartProps {
  entries: LeaderboardEntry[]
}

function AnimatedBar({
  percent,
  color,
  delay,
}: {
  percent: number
  color: string
  delay: number
}) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setWidth(percent), delay)
    return () => clearTimeout(timer)
  }, [percent, delay])

  return (
    <div className="h-8 w-full rounded-full bg-muted overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ease-out ${color}`}
        style={{ width: `${Math.max(width, 2)}%` }}
      />
    </div>
  )
}

export function LeaderboardChart({ entries }: LeaderboardChartProps) {
  if (entries.length === 0) return null

  const maxChores = Math.max(...entries.map((e) => e.total_chores_done), 1)
  const maxEarned = Math.max(...entries.map((e) => e.total_earned_cents), 1)

  const choresSorted = [...entries].sort(
    (a, b) => b.total_chores_done - a.total_chores_done
  )

  const earnedSorted = [...entries].sort(
    (a, b) => b.total_earned_cents - a.total_earned_cents
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Most Chores Done */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Most Chores Done</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {choresSorted.map((entry, idx) => (
            <div key={entry.kid_id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base shrink-0">{entry.avatar_emoji}</span>
                  <span className="font-medium truncate">
                    {entry.display_name}
                  </span>
                </div>
                <span className="font-semibold tabular-nums shrink-0">
                  {entry.total_chores_done}
                </span>
              </div>
              <AnimatedBar
                percent={(entry.total_chores_done / maxChores) * 100}
                color={BAR_COLORS[idx % BAR_COLORS.length]}
                delay={idx * 100}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Most Money Earned */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Most Money Earned</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {earnedSorted.map((entry, idx) => (
            <div key={entry.kid_id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base shrink-0">{entry.avatar_emoji}</span>
                  <span className="font-medium truncate">
                    {entry.display_name}
                  </span>
                </div>
                <span className="font-semibold tabular-nums shrink-0">
                  {formatCurrency(entry.total_earned_cents)}
                </span>
              </div>
              <AnimatedBar
                percent={(entry.total_earned_cents / maxEarned) * 100}
                color={BAR_COLORS[idx % BAR_COLORS.length]}
                delay={idx * 100}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
