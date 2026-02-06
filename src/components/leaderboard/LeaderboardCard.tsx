import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn, formatCurrency } from '@/lib/utils'
import type { LeaderboardEntry } from '@/lib/types'

interface LeaderboardCardProps {
  entry: LeaderboardEntry
  rank: number
  maxChores: number
  maxEarned: number
}

const RANK_STYLES: Record<number, { badge: string; accent: string }> = {
  1: {
    badge: 'bg-amber-100 text-amber-700 border-amber-300',
    accent: 'border-l-amber-400',
  },
  2: {
    badge: 'bg-slate-100 text-slate-600 border-slate-300',
    accent: 'border-l-slate-400',
  },
}

export function LeaderboardCard({
  entry,
  rank,
  maxChores,
  maxEarned,
}: LeaderboardCardProps) {
  const rankStyle = RANK_STYLES[rank]
  const choresPercent = maxChores > 0 ? (entry.total_chores_done / maxChores) * 100 : 0
  const earnedPercent = maxEarned > 0 ? (entry.total_earned_cents / maxEarned) * 100 : 0

  return (
    <Card
      className={cn(
        'border-l-4 transition-all',
        rankStyle?.accent ?? 'border-l-purple-200'
      )}
    >
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <div
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-full text-2xl',
                rank === 1
                  ? 'bg-amber-50 ring-2 ring-amber-300'
                  : rank === 2
                    ? 'bg-slate-50 ring-2 ring-slate-300'
                    : 'bg-purple-50 ring-1 ring-purple-200'
              )}
            >
              {entry.avatar_emoji}
            </div>
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-full border text-xs font-bold h-6 min-w-6 px-1.5',
                rankStyle?.badge ?? 'bg-purple-50 text-purple-600 border-purple-200'
              )}
            >
              #{rank}
            </span>
          </div>

          {/* Stats */}
          <div className="flex-1 min-w-0 space-y-3">
            <h3 className="font-semibold text-foreground truncate text-lg">
              {entry.display_name}
            </h3>

            {/* Chores Done */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Chores Done</span>
                <span className="font-semibold text-foreground">
                  {entry.total_chores_done}
                </span>
              </div>
              <Progress value={choresPercent} className="h-2" />
            </div>

            {/* Money Earned */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Money Earned</span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(entry.total_earned_cents)}
                </span>
              </div>
              <Progress value={earnedPercent} className="h-2" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
