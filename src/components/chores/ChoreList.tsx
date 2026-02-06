import { ChoreCard } from '@/components/chores/ChoreCard'
import type { Chore, Profile } from '@/lib/types'

interface ChoreListProps {
  chores: Chore[]
  profiles?: Profile[]
  showCreator?: boolean
  renderActions?: (chore: Chore) => React.ReactNode
  emptyMessage?: string
}

export function ChoreList({
  chores,
  profiles = [],
  showCreator = false,
  renderActions,
  emptyMessage = 'No chores yet',
}: ChoreListProps) {
  if (chores.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-5xl mb-4" role="img" aria-label="sparkles">
          &#10024;
        </span>
        <p className="text-lg font-medium text-muted-foreground">
          {emptyMessage}
        </p>
        <p className="text-sm text-muted-foreground/70 mt-1">
          Chores will appear here once they are added.
        </p>
      </div>
    )
  }

  const profileMap = new Map(profiles.map((p) => [p.id, p]))

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {chores.map((chore) => {
        const creator = profileMap.get(chore.created_by)

        return (
          <ChoreCard
            key={chore.id}
            chore={chore}
            showCreator={showCreator}
            creatorName={creator?.display_name}
            creatorEmoji={creator?.avatar_emoji}
            actions={renderActions?.(chore)}
          />
        )
      })}
    </div>
  )
}
