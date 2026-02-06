'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { UserMenu } from '@/components/layout/UserMenu'
import { MobileNav } from '@/components/layout/MobileNav'
import type { Profile } from '@/lib/types'

interface NavbarProps {
  profile: Profile
}

export function Navbar({ profile }: NavbarProps) {
  const pathname = usePathname()
  const links = NAV_LINKS[profile.role]

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-6xl mx-auto flex h-14 items-center px-4">
        {/* Mobile hamburger */}
        <MobileNav profile={profile} />

        {/* App name */}
        <Link
          href="/"
          className="mr-6 flex items-center font-bold text-lg text-primary"
        >
          Family Chores
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {links.map((link) => {
            const isActive = pathname === link.href

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Desktop user menu */}
        <div className="hidden md:flex items-center ml-auto">
          <UserMenu profile={profile} />
        </div>
      </div>
    </header>
  )
}
