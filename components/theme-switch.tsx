'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

export function ThemeSwitch({ showLabel = false, menuClassName }: { showLabel?: boolean; menuClassName?: string }) {
  const { forcedTheme, theme, setTheme } = useTheme()
  if (forcedTheme) return null

  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="ghost" size={showLabel ? 'default' : 'icon'}
        aria-label="Color mode" title="Color mode">
        <Sun className="dark:hidden" aria-hidden="true" />
        <Moon className="hidden dark:block" aria-hidden="true" />
        {showLabel && 'Color mode'}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className={menuClassName}>
      <DropdownMenuRadioGroup value={theme} onValueChange={setTheme} aria-label="Color mode">
        <DropdownMenuRadioItem value="light"><Sun size={16} aria-hidden="true" />Light</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="dark"><Moon size={16} aria-hidden="true" />Dark</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="system"><Monitor size={16} aria-hidden="true" />System</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
}
