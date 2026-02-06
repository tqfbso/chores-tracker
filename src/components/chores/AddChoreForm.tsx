'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface AddChoreFormProps {
  userId: string
  familyId: string
}

export function AddChoreForm({ userId, familyId }: AddChoreFormProps) {
  const [description, setDescription] = useState('')
  const [choreDate, setChoreDate] = useState(() => {
    return new Date().toISOString().split('T')[0]
  })
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const trimmed = description.trim()
    if (trimmed.length < 3) {
      toast.error('Description must be at least 3 characters')
      return
    }

    setSubmitting(true)

    try {
      const supabase = createClient()

      const { error } = await supabase.from('chores').insert({
        description: trimmed,
        chore_date: choreDate,
        created_by: userId,
        family_id: familyId,
        status: 'pending',
      })

      if (error) {
        toast.error('Failed to add chore: ' + error.message)
        return
      }

      toast.success('Chore added!')
      setDescription('')
      setChoreDate(new Date().toISOString().split('T')[0])
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="chore-description">What did you do?</Label>
            <Input
              id="chore-description"
              placeholder="What did you do today?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              minLength={3}
              required
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="chore-date">Date</Label>
            <Input
              id="chore-date"
              type="date"
              value={choreDate}
              onChange={(e) => setChoreDate(e.target.value)}
              disabled={submitting}
              className="min-h-[44px]"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px]"
          >
            {submitting ? 'Adding...' : 'Add Chore'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
