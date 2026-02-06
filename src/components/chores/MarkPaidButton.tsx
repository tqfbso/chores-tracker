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
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@/lib/utils'
import { toast } from 'sonner'
import type { Chore } from '@/lib/types'

interface MarkPaidButtonProps {
  chore: Chore
  parentId: string
}

export function MarkPaidButton({ chore, parentId }: MarkPaidButtonProps) {
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const displayAmount = chore.amount_cents
    ? formatCurrency(chore.amount_cents)
    : '$0.00'

  async function handleMarkPaid() {
    setSubmitting(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('chores')
        .update({
          status: 'paid',
          paid_by: parentId,
          paid_at: new Date().toISOString(),
        })
        .eq('id', chore.id)

      if (error) {
        toast.error('Failed to mark as paid', {
          description: error.message,
        })
        return
      }

      toast.success('Marked as paid!', {
        description: `${displayAmount} payment recorded`,
      })

      setOpen(false)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        className="min-h-[44px] text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
      >
        Mark Paid
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              Mark as paid ({displayAmount})?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={submitting}
              className="min-h-[44px]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleMarkPaid}
              disabled={submitting}
              className="min-h-[44px]"
            >
              {submitting ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
