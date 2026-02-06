import { Badge } from '@/components/ui/badge'
import { STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ChoreStatus } from '@/lib/types'

interface ChoreStatusBadgeProps {
  status: ChoreStatus
}

export function ChoreStatusBadge({ status }: ChoreStatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  return (
    <Badge
      variant="outline"
      className={cn(
        'text-xs font-medium border',
        config.bgColor,
        config.color
      )}
    >
      {config.label}
    </Badge>
  )
}
