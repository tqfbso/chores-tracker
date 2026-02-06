'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { NAV_LINKS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import type { Profile } from '@/lib/types'

interface MobileNavProps {
  profile: Profile
}

export function MobileNav({ profile }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const links = NAV_LINKS[profile.role]

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setOpen(false)
    router.push('/login')
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden h-11 w-11"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b px-6 py-4">
            <SheetTitle>
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="text-lg font-bold text-primary"
              >
                Family Chores
              </Link>
            </SheetTitle>
            <SheetDescription className="sr-only">
              Navigation menu
            </SheetDescription>
          </SheetHeader>

          <nav className="flex flex-col gap-1 px-4 py-4">
            {links.map((link) => {
              const isActive = pathname === link.href

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center rounded-md px-3 py-3 text-sm font-medium transition-colors',
                    'min-h-[44px]',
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

          <div className="mt-auto border-t px-4 py-4">
            <div className="flex items-center gap-3 px-3 py-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-lg">
                {profile.avatar_emoji}
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold">
                  {profile.display_name}
                </span>
                <Badge
                  variant="secondary"
                  className="w-fit text-xs capitalize"
                >
                  {profile.role}
                </Badge>
              </div>
            </div>
            <Separator className="my-3" />
            <button
              onClick={handleSignOut}
              className="flex w-full items-center rounded-md px-3 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 min-h-[44px]"
            >
              Sign Out
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
