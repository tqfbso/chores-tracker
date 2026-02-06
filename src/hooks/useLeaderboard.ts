'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { LeaderboardEntry } from '@/lib/types'

interface UseLeaderboardParams {
  familyId: string
}

export function useLeaderboard(
  { familyId }: UseLeaderboardParams,
  initialEntries?: LeaderboardEntry[]
) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(initialEntries ?? [])
  const [loading, setLoading] = useState(!initialEntries)
  const [error, setError] = useState<string | null>(null)

  const fetchLeaderboard = useCallback(async () => {
    try {
      const supabase = createClient()

      const { data, error: fetchError } = await supabase
        .from('leaderboard_stats')
        .select('*')
        .eq('family_id', familyId)

      if (fetchError) {
        setError(fetchError.message)
        return
      }

      setEntries((data as LeaderboardEntry[]) ?? [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load leaderboard'
      )
    } finally {
      setLoading(false)
    }
  }, [familyId])

  useEffect(() => {
    if (!initialEntries) {
      fetchLeaderboard()
    }
  }, [fetchLeaderboard, initialEntries])

  // Re-fetch when familyId changes
  useEffect(() => {
    fetchLeaderboard()
  }, [familyId, fetchLeaderboard])

  return { entries, loading, error }
}
