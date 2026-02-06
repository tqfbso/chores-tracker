'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Chore } from '@/lib/types'

interface EditChoreDialogProps {
  chore: Chore
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditChoreDialog({ chore, open, onOpenChange }: EditChoreDialogProps) {
  const [description, setDescription] = useState(chore.description)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    const trimmed = description.trim()
    if (trimmed.length < 3) {
      toast.error('Description must be at least 3 characters')
      return
    }

    if (chore.status !== 'pending') {
      toast.error('Only pending chores can be edited')
      return
    }

    setSaving(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('chores')
        .update({ description: trimmed })
        .eq('id', chore.id)

      if (error) {
        toast.error('Failed to update chore: ' + error.message)
        return
      }

      toast.success('Chore updated!')
      onOpenChange(false)
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Chore</DialogTitle>
          <DialogDescription>
            Update the description for this chore.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label htmlFor="edit-description">Description</Label>
          <Input
            id="edit-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={saving}
            minLength={3}
            className="min-h-[44px]"
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="min-h-[44px]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="min-h-[44px]"
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
