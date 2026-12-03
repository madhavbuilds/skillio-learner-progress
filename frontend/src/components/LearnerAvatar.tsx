import { initials } from '../format'

type LearnerAvatarProps = {
  name: string
  highlighted?: boolean
}

export function LearnerAvatar({ name, highlighted = false }: LearnerAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-card font-mono text-xs ${
        highlighted ? 'bg-accent text-bg' : 'bg-track text-text'
      }`}
    >
      {initials(name)}
    </span>
  )
}
