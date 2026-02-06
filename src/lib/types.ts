export type UserRole = 'parent' | 'kid'
export type ChoreStatus = 'pending' | 'approved' | 'paid'

export interface Profile {
  id: string
  family_id: string
  display_name: string
  role: UserRole
  avatar_emoji: string
  created_at: string
  updated_at: string
}

export interface Chore {
  id: string
  family_id: string
  created_by: string
  description: string
  chore_date: string
  status: ChoreStatus
  amount_cents: number | null
  approved_by: string | null
  approved_at: string | null
  paid_by: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
  // Joined data
  creator?: Profile
  approver?: Profile
  payer?: Profile
}

export interface LeaderboardEntry {
  kid_id: string
  display_name: string
  avatar_emoji: string
  family_id: string
  total_chores_done: number
  total_earned_cents: number
  pending_payment_cents: number
}
