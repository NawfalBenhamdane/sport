import type { ReactNode } from 'react'

interface ScreenProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children?: ReactNode
}

/** Conteneur d'écran : grand titre iOS, largeur mobile, marges + safe-areas. */
export function Screen({ title, subtitle, action, children }: ScreenProps) {
  return (
    <div
      className="mx-auto w-full max-w-md px-5 pb-36"
      style={{ paddingTop: 'max(env(safe-area-inset-top), 14px)' }}
    >
      <header className="mb-5 mt-3 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[34px] font-bold leading-none tracking-tight">{title}</h1>
          {subtitle && (
            <p className="mt-1.5 text-[15px]" style={{ color: 'var(--text-2)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </header>
      {children}
    </div>
  )
}
