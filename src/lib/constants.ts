import type { ChoreStatus, UserRole } from './types'

export const STATUS_CONFIG: Record<ChoreStatus, { label: string; color: string; bgColor: string }> = {
  pending: {
    label: 'Pending',
    color: 'text-amber-800',
    bgColor: 'bg-amber-100 border-amber-200',
  },
  approved: {
    label: 'Approved',
    color: 'text-emerald-800',
    bgColor: 'bg-emerald-100 border-emerald-200',
  },
  paid: {
    label: 'Paid',
    color: 'text-slate-500',
    bgColor: 'bg-slate-100 border-slate-200',
  },
} as const

export const CHORE_BORDER_COLORS: Record<ChoreStatus, string> = {
  pending: 'border-l-amber-400',
  approved: 'border-l-emerald-400',
  paid: 'border-l-slate-300',
} as const

export const NAV_LINKS: Record<UserRole, { href: string; label: string }[]> = {
  parent: [
    { href: '/parent/dashboard', label: 'Dashboard' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ],
  kid: [
    { href: '/kid/dashboard', label: 'My Chores' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ],
} as const
