import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import type { LeaderboardEntry } from '@/lib/types'

interface StatsOverviewProps {
  entries: LeaderboardEntry[]
}

export function StatsOverview({ entries }: StatsOverviewProps) {
  const totalChoresCompleted = entries.reduce(
    (sum, e) => sum + e.total_chores_done,
    0
  )

  const totalEarned = entries.reduce(
    (sum, e) => sum + e.total_earned_cents,
    0
  )

  const totalPending = entries.reduce(
    (sum, e) => sum + e.pending_payment_cents,
    0
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="border-l-4 border-l-purple-400">
        <CardContent className="pt-6">
          <p className="text-sm font-medium text-muted-foreground">
            Total Chores Completed
          </p>
          <p className="text-3xl font-bold text-purple-600 mt-1">
            {totalChoresCompleted}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            across all kids
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-emerald-400">
        <CardContent className="pt-6">
          <p className="text-sm font-medium text-muted-foreground">
            Total Money Earned
          </p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">
            {formatCurrency(totalEarned)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            paid out
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-amber-400">
        <CardContent className="pt-6">
          <p className="text-sm font-medium text-muted-foreground">
            Pending Payment
          </p>
          <p className="text-3xl font-bold text-amber-600 mt-1">
            {formatCurrency(totalPending)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            approved, not yet paid
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
