import type { ComponentType } from 'react'
import type { Theme } from '../types'
import { MoonIcon, SunIcon } from './icons'

type ThemeToggleProps = {
  theme: Theme
  onChange: (theme: Theme) => void
}

const OPTIONS: { value: Theme; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
]

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="flex gap-1 rounded-card border border-muted p-1 text-xs"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = theme === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            className={`flex items-center gap-2 rounded-card px-3 py-1 font-medium transition-colors pointer-coarse:py-2 ${
              active ? 'bg-text text-bg' : 'text-muted hover:text-text'
            }`}
            onClick={() => onChange(value)}
          >
            <Icon />
            {label}
          </button>
        )
      })}
    </div>
  )
}
