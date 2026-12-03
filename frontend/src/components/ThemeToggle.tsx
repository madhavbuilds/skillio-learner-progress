type Theme = 'light' | 'dark'

type ThemeToggleProps = {
  theme: Theme
  onChange: (theme: Theme) => void
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div
      className="flex rounded-full border border-track bg-surface p-1"
      role="group"
      aria-label="Color theme"
    >
      <button
        type="button"
        aria-pressed={theme === 'light'}
        className={`grid h-8 w-8 place-items-center rounded-full ${
          theme === 'light' ? 'bg-bg text-accent' : 'text-muted'
        }`}
        onClick={() => onChange('light')}
      >
        <span className="sr-only">Light theme</span>
        <SunIcon />
      </button>
      <button
        type="button"
        aria-pressed={theme === 'dark'}
        className={`grid h-8 w-8 place-items-center rounded-full ${
          theme === 'dark' ? 'bg-bg text-accent' : 'text-muted'
        }`}
        onClick={() => onChange('dark')}
      >
        <span className="sr-only">Dark theme</span>
        <MoonIcon />
      </button>
    </div>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="none">
      <circle cx="8" cy="8" r="2.4" stroke="currentColor" />
      <path
        d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.5 3.5l1 1M11.5 11.5l1 1M12.5 3.5l-1 1M4.5 11.5l-1 1"
        stroke="currentColor"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="none">
      <path
        d="M9.2 2.2A5.2 5.2 0 1 0 13.8 9 4.2 4.2 0 0 1 9.2 2.2Z"
        stroke="currentColor"
        strokeLinejoin="round"
      />
    </svg>
  )
}
