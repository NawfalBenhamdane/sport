import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

/** Feuille modale iOS en verre dépoli, glisse depuis le bas. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <div
        className="glass-strong animate-sheet relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-[30px] px-5 pt-2"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 22px)' }}
      >
        <div
          className="mx-auto mb-3 mt-1 h-1.5 w-11 rounded-full"
          style={{ background: 'var(--text-2)', opacity: 0.3 }}
        />
        {title && (
          <h2 className="mb-3 text-center text-[20px] font-bold tracking-tight">{title}</h2>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
