type Theme = 'light' | 'dark'

type ThemeToggleProps = {
  theme: Theme
  onChange: (theme: Theme) => void
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className="flex items-center gap-1 text-sm" role="group" aria-label="Color theme">
      <button
        type="button"
        aria-pressed={theme === 'light'}
        className={`cursor-pointer rounded-card px-2.5 py-1.5 ${
          theme === 'light' ? 'bg-surface font-medium text-text' : 'text-muted hover:text-text'
        }`}
        onClick={() => onChange('light')}
      >
        Light
      </button>
      <button
        type="button"
        aria-pressed={theme === 'dark'}
        className={`cursor-pointer rounded-card px-2.5 py-1.5 ${
          theme === 'dark' ? 'bg-surface font-medium text-text' : 'text-muted hover:text-text'
        }`}
        onClick={() => onChange('dark')}
      >
        Dark
      </button>
    </div>
  )
}
