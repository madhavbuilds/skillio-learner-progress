import type { ReactNode } from 'react'

type SectionHeadingProps = {
  id: string
  title: string
  detail: string
  children?: ReactNode
}

export function SectionHeading({ id, title, detail, children }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h3 id={id} className="font-display text-2xl leading-none">
          {title}
        </h3>
        <p className="mt-2 font-mono text-xs text-muted">{detail}</p>
      </div>
      {children}
    </div>
  )
}
