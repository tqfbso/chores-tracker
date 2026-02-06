'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ChoreList } from '@/components/chores/ChoreList'
import { ApproveChoreDialog } from '@/components/chores/ApproveChoreDialog'
import { MarkPaidButton } from '@/components/chores/MarkPaidButton'
import { useChores } from '@/hooks/useChores'
import { formatCurrency } from '@/lib/utils'
import type { Profile, Chore } from '@/lib/types'

interface ParentDashboardClientProps {
  profile: Profile
  initialChores: Chore[]
  familyProfiles: Profile[]
}

export function ParentDashboardClient({
  profile,
  initialChores,
  familyProfiles,
}: ParentDashboardClientProps) {
  const { chores } = useChores(
    { familyId: profile.family_id },
    initialChores
  )

  const [approveDialogOpen, setApproveDialogOpen] = useState(false)
  const [selectedChore, setSelectedChore] = useState<Chore | null>(null)

  const profileMap = useMemo(
    () => new Map(familyProfiles.map((p) => [p.id, p])),
    [familyProfiles]
  )

  const pendingChores = useMemo(
    () => chores.filter((c) => c.status === 'pending'),
    [chores]
  )

  const approvedUnpaidChores = useMemo(
    () => chores.filter((c) => c.status === 'approved'),
    [chores]
  )

  const paidChores = useMemo(
    () => chores.filter((c) => c.status === 'paid'),
    [chores]
  )

  const pendingCount = pendingChores.length

  const approvedUnpaidTotal = approvedUnpaidChores.reduce(
    (sum, c) => sum + (c.amount_cents ?? 0),
    0
  )

  const paidTotal = paidChores.reduce(
    (sum, c) => sum + (c.amount_cents ?? 0),
    0
  )

  function openApproveDialog(chore: Chore) {
    setSelectedChore(chore)
    setApproveDialogOpen(true)
  }

  function getCreatorName(chore: Chore): string {
    const creator = profileMap.get(chore.created_by)
    return creator?.display_name ?? 'Unknown'
  }

  function renderActions(chore: Chore) {
    if (chore.status === 'pending') {
      return (
        <Button
          size="sm"
          onClick={() => openApproveDialog(chore)}
          className="min-h-[44px] bg-amber-600 hover:bg-amber-700 text-white"
        >
          Approve
        </Button>
      )
    }

    if (chore.status === 'approved') {
      return <MarkPaidButton chore={chore} parentId={profile.id} />
    }

    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Family Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, {profile.display_name}. Here is what your family has been up to.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-amber-400">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">
              Pending Approval
            </p>
            <p className="text-3xl font-bold text-amber-600 mt-1">
              {pendingCount}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {pendingCount === 1 ? 'chore' : 'chores'} waiting
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-400">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">
              Approved (Unpaid)
            </p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">
              {formatCurrency(approvedUnpaidTotal)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {approvedUnpaidChores.length}{' '}
              {approvedUnpaidChores.length === 1 ? 'chore' : 'chores'} to pay
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-400">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">
              Total Paid
            </p>
            <p className="text-3xl font-bold text-purple-600 mt-1">
              {formatCurrency(paidTotal)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {paidChores.length}{' '}
              {paidChores.length === 1 ? 'chore' : 'chores'} completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="pending" className="min-h-[44px]">
            Pending Approval
            {pendingCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-amber-100 text-amber-700 text-xs font-semibold h-5 min-w-5 px-1.5">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all" className="min-h-[44px]">
            All Chores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <ChoreList
            chores={pendingChores}
            profiles={familyProfiles}
            showCreator
            renderActions={(chore) => (
              <Button
                size="sm"
                onClick={() => openApproveDialog(chore)}
                className="min-h-[44px] bg-amber-600 hover:bg-amber-700 text-white"
              >
                Approve
              </Button>
            )}
            emptyMessage="No chores pending approval"
          />
        </TabsContent>

        <TabsContent value="all" className="mt-4">
          <ChoreList
            chores={chores}
            profiles={familyProfiles}
            showCreator
            renderActions={renderActions}
            emptyMessage="No chores yet"
          />
        </TabsContent>
      </Tabs>

      {/* Approve Dialog */}
      {selectedChore && (
        <ApproveChoreDialog
          chore={selectedChore}
          creatorName={getCreatorName(selectedChore)}
          parentId={profile.id}
          open={approveDialogOpen}
          onOpenChange={setApproveDialogOpen}
        />
      )}
    </div>
  )
}
