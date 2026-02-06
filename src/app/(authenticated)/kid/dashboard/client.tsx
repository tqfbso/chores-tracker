'use client'

import { useState, useMemo } from 'react'
import { useChores } from '@/hooks/useChores'
import { AddChoreForm } from '@/components/chores/AddChoreForm'
import { EditChoreDialog } from '@/components/chores/EditChoreDialog'
import { DeleteChoreButton } from '@/components/chores/DeleteChoreButton'
import { ChoreList } from '@/components/chores/ChoreList'
import { ChoreCardSkeleton } from '@/components/chores/ChoreCardSkeleton'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { Chore, ChoreStatus, Profile } from '@/lib/types'

interface KidDashboardClientProps {
  profile: Profile
  initialChores: Chore[]
}

type FilterTab = 'all' | ChoreStatus

export function KidDashboardClient({ profile, initialChores }: KidDashboardClientProps) {
  const { chores, loading } = useChores(
    {
      familyId: profile.family_id,
      userId: profile.id,
      filterByUser: true,
    },
    initialChores
  )

  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [editingChore, setEditingChore] = useState<Chore | null>(null)

  const stats = useMemo(() => {
    const pendingCount = chores.filter((c) => c.status === 'pending').length
    const approvedCents = chores
      .filter((c) => c.status === 'approved')
      .reduce((sum, c) => sum + (c.amount_cents ?? 0), 0)
    const paidCents = chores
      .filter((c) => c.status === 'paid')
      .reduce((sum, c) => sum + (c.amount_cents ?? 0), 0)

    return { pendingCount, approvedCents, paidCents }
  }, [chores])

  const filteredChores = useMemo(() => {
    if (activeTab === 'all') return chores
    return chores.filter((c) => c.status === activeTab)
  }, [chores, activeTab])

  function renderActions(chore: Chore) {
    if (chore.status !== 'pending') return null

    return (
      <>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setEditingChore(chore)}
          className="min-h-[44px] min-w-[44px]"
        >
          <Pencil className="size-4" />
          <span className="sr-only">Edit</span>
        </Button>
        <DeleteChoreButton choreId={chore.id} choreName={chore.description} />
      </>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Hi, {profile.display_name}! {profile.avatar_emoji}
        </h1>
        <p className="text-muted-foreground mt-1">
          Keep up the great work! Log your chores below.
        </p>
      </div>

      {/* Earnings summary stat cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="pt-0">
            <p className="text-sm font-medium text-amber-800">Pending</p>
            <p className="text-2xl font-bold text-amber-900 mt-1">
              {stats.pendingCount}
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              chore{stats.pendingCount !== 1 ? 's' : ''} waiting
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardContent className="pt-0">
            <p className="text-sm font-medium text-emerald-800">Approved</p>
            <p className="text-2xl font-bold text-emerald-900 mt-1">
              {formatCurrency(stats.approvedCents)}
            </p>
            <p className="text-xs text-emerald-700 mt-0.5">
              ready for payment
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50/50">
          <CardContent className="pt-0">
            <p className="text-sm font-medium text-purple-800">Earned</p>
            <p className="text-2xl font-bold text-purple-900 mt-1">
              {formatCurrency(stats.paidCents)}
            </p>
            <p className="text-xs text-purple-700 mt-0.5">
              total earned so far
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Add chore form */}
      <AddChoreForm userId={profile.id} familyId={profile.family_id} />

      {/* Filter tabs and chore list */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as FilterTab)}
      >
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="all" className="min-h-[44px]">
            All
          </TabsTrigger>
          <TabsTrigger value="pending" className="min-h-[44px]">
            Pending
          </TabsTrigger>
          <TabsTrigger value="approved" className="min-h-[44px]">
            Approved
          </TabsTrigger>
          <TabsTrigger value="paid" className="min-h-[44px]">
            Paid
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <ChoreCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <ChoreList
              chores={filteredChores}
              renderActions={renderActions}
              emptyMessage={
                activeTab === 'all'
                  ? 'No chores yet. Add your first one above!'
                  : `No ${activeTab} chores`
              }
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Edit chore dialog */}
      {editingChore && (
        <EditChoreDialog
          chore={editingChore}
          open={!!editingChore}
          onOpenChange={(open) => {
            if (!open) setEditingChore(null)
          }}
        />
      )}
    </div>
  )
}
