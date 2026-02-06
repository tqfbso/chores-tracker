import { Card, CardContent } from '@/components/ui/card'
import { ChoreStatusBadge } from '@/components/chores/ChoreStatusBadge'
import { CHORE_BORDER_COLORS } from '@/lib/constants'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import type { Chore } from '@/lib/types'

interface ChoreCardProps {
  chore: Chore
  creatorName?: string
  creatorEmoji?: string
  showCreator?: boolean
  actions?: React.ReactNode
}

export function ChoreCard({
  chore,
  creatorName,
  creatorEmoji,
  showCreator = false,
  actions,
}: ChoreCardProps) {
  const isPaid = chore.status === 'paid'
  const borderColor = CHORE_BORDER_COLORS[chore.status]

  return (
    <Card
      className={cn(
        'border-l-4 py-0 gap-0 overflow-hidden transition-opacity',
        borderColor,
        isPaid && 'opacity-60'
      )}
    >
      <CardContent className="px-4 py-4">
        {/* Top row: status badge + date */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <ChoreStatusBadge status={chore.status} />
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(chore.chore_date)}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed text-foreground mb-3">
          {chore.description}
        </p>

        {/* Bottom row: creator + amount */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {showCreator && creatorName && (
              <div className="flex items-center gap-1.5 min-w-0">
                {creatorEmoji && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs shrink-0">
                    {creatorEmoji}
                  </span>
                )}
                <span className="text-xs text-muted-foreground truncate">
                  {creatorName}
                </span>
              </div>
            )}
          </div>
          {chore.amount_cents != null && chore.amount_cents > 0 && (
            <span className="text-sm font-semibold text-primary whitespace-nowrap">
              {formatCurrency(chore.amount_cents)}
            </span>
          )}
        </div>

        {/* Actions slot */}
        {actions && (
          <div className="mt-3 pt-3 border-t flex items-center gap-2">
            {actions}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
