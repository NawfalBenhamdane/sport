import { useEffect, useState } from 'react'
import { CloseIcon, ShareIcon } from './icons'

const KEY = 'sport.installHint.dismissed'

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

/** Bandeau iOS « Ajouter à l'écran d'accueil » (iOS n'a pas de bouton d'installation natif). */
export function InstallHint() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (isIos() && !isStandalone() && !localStorage.getItem(KEY)) {
      const t = setTimeout(() => setShow(true), 1200)
      return () => clearTimeout(t)
    }
  }, [])

  if (!show) return null

  function dismiss() {
    localStorage.setItem(KEY, '1')
    setShow(false)
  }

  return (
    <div
      className="fixed inset-x-0 z-50 flex justify-center px-5"
      style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 12px) + 86px)' }}
    >
      <div className="glass-strong animate-sheet flex w-full max-w-md items-center gap-3 rounded-3xl p-3.5">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: 'var(--accent)', color: '#fff' }}
        >
          <ShareIcon width={20} height={20} />
        </div>
        <p className="flex-1 text-[13.5px] leading-snug">
          Installe l'app : appuie sur <span className="font-semibold">Partager</span> puis{' '}
          <span className="font-semibold">Sur l'écran d'accueil</span>.
        </p>
        <button
          onClick={dismiss}
          aria-label="Fermer"
          className="flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-90"
          style={{ color: 'var(--text-2)' }}
        >
          <CloseIcon width={18} height={18} />
        </button>
      </div>
    </div>
  )
}
