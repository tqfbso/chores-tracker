'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Chore } from '@/lib/types'

interface UseChoresParams {
  familyId: string
  userId?: string
  filterByUser?: boolean
}

export function useChores({ familyId, userId, filterByUser = false }: UseChoresParams, initialChores?: Chore[]) {
  const [chores, setChores] = useState<Chore[]>(initialChores ?? [])
  const [loading, setLoading] = useState(!initialChores)
  const [error, setError] = useState<string | null>(null)

  const fetchChores = useCallback(async () => {
    try {
      const supabase = createClient()

      let query = supabase
        .from('chores')
        .select('*')
        .eq('family_id', familyId)
        .order('created_at', { ascending: false })

      if (filterByUser && userId) {
        query = query.eq('created_by', userId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) {
        setError(fetchError.message)
        return
      }

      setChores(data as Chore[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chores')
    } finally {
      setLoading(false)
    }
  }, [familyId, userId, filterByUser])

  useEffect(() => {
    if (!initialChores) {
      fetchChores()
    }
  }, [fetchChores, initialChores])

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`chores-family-${familyId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chores',
          filter: `family_id=eq.${familyId}`,
        },
        () => {
          fetchChores()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [familyId, fetchChores])

  return { chores, loading, error }
}
