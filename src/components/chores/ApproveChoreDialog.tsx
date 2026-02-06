'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import type { Chore } from '@/lib/types'

interface ApproveChoreDialogProps {
  chore: Chore
  creatorName: string
  parentId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApproveChoreDialog({
  chore,
  creatorName,
  parentId,
  open,
  onOpenChange,
}: ApproveChoreDialogProps) {
  const [amount, setAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleApprove() {
    const dollarAmount = parseFloat(amount)

    if (isNaN(dollarAmount) || dollarAmount < 0) {
      toast.error('Please enter a valid amount')
      return
    }

    setSubmitting(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('chores')
        .update({
          status: 'approved',
          amount_cents: Math.round(dollarAmount * 100),
          approved_by: parentId,
          approved_at: new Date().toISOString(),
        })
        .eq('id', chore.id)

      if (error) {
        toast.error('Failed to approve chore', {
          description: error.message,
        })
        return
      }

      toast.success('Chore approved!', {
        description: `${creatorName} earned $${dollarAmount.toFixed(2)}`,
      })

      setAmount('')
      onOpenChange(false)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Approve Chore</DialogTitle>
          <DialogDescription>
            Review and approve this chore completed by {creatorName}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
            <p className="text-sm font-medium text-foreground">
              {chore.description}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>By {creatorName}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{formatDate(chore.chore_date)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">How much did they earn?</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7"
                disabled={submitting}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="min-h-[44px]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleApprove}
            disabled={submitting}
            className="min-h-[44px]"
          >
            {submitting ? 'Approving...' : 'Approve'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
