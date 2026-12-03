function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="grid h-8 w-8 place-items-center rounded-[8px] bg-accent text-bg"
    >
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
        <path
          d="M3 11.5 8 3.5l5 8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

function NavIcon({ name }: { name: 'progress' | 'programs' | 'settings' }) {
  const common = {
    viewBox: '0 0 16 16',
    className: 'h-4 w-4',
    fill: 'none',
    'aria-hidden': true as const,
  }
  if (name === 'progress') {
    return (
      <svg {...common}>
        <rect x="2" y="3" width="12" height="10" rx="1.5" stroke="currentColor" />
        <path d="M5 10V7M8 10V5M11 10V8" stroke="currentColor" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === 'programs') {
    return (
      <svg {...common}>
        <path
          d="M3 4.5h10M3 8h10M3 11.5h6"
          stroke="currentColor"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="8" cy="8" r="2" stroke="currentColor" />
      <path
        d="M8 2.5v1.2M8 12.3v1.2M2.5 8h1.2M12.3 8h1.2M4.1 4.1l.9.9M11 11l.9.9M11.9 4.1 11 5M5 11l-.9.9"
        stroke="currentColor"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Sidebar() {
  return (
    <aside className="flex flex-col border-b border-track bg-surface md:min-h-screen md:border-r md:border-b-0">
      <div className="flex items-center gap-2 px-4 py-4 md:px-5 md:py-5">
        <LogoMark />
        <span className="text-base font-semibold tracking-tight">Skillio</span>
      </div>

      <nav aria-label="Admin" className="px-3 pb-3 md:px-3 md:pb-0">
        <ul className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          <li>
            <a
              href="#learner-progress"
              aria-current="page"
              className="nav-active flex items-center gap-2 rounded-card px-3 py-2 text-sm font-medium whitespace-nowrap"
            >
              <NavIcon name="progress" />
              <span>Learner Progress</span>
            </a>
          </li>
          <li>
            <span
              className="flex items-center gap-2 rounded-card px-3 py-2 text-sm whitespace-nowrap text-muted"
              aria-disabled="true"
            >
              <NavIcon name="programs" />
              <span>Programs</span>
            </span>
          </li>
          <li>
            <span
              className="flex items-center gap-2 rounded-card px-3 py-2 text-sm whitespace-nowrap text-muted"
              aria-disabled="true"
            >
              <NavIcon name="settings" />
              <span>Settings</span>
            </span>
          </li>
        </ul>
      </nav>

      <div className="mt-auto hidden items-center gap-3 border-t border-track px-5 py-4 md:flex">
        <span
          aria-hidden="true"
          className="grid h-8 w-8 place-items-center rounded-full bg-track text-xs font-medium text-text"
        >
          A
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium">Admin</span>
          <span className="block text-xs text-muted">Program Lead</span>
        </span>
      </div>
    </aside>
  )
}
