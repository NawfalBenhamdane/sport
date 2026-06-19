// Icônes minimalistes (trait, currentColor) — s'adaptent au thème et à l'accent.
import type { SVGProps } from 'react'

const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function DumbbellIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M6.5 8.5v7M3.5 10v4M17.5 8.5v7M20.5 10v4M6.5 12h11" />
    </svg>
  )
}

export function AppleIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 8c-1.5-2-4.5-2.2-6 0-1.6 2.4-.8 7 2 9.4 1.2 1 2.8 1 4 0 2.8-2.4 3.6-7 2-9.4-1.2-1.8-3.5-1.8-4-.3" />
      <path d="M12 8c.2-1.6 1.3-2.8 3-3" />
    </svg>
  )
}

export function ChartIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M4 19V5M4 19h16M8 16l3.5-4 3 2.5L20 8" />
    </svg>
  )
}

export function GearIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.5a7.8 7.8 0 0 0 0-3l1.5-1.2-1.5-2.6-1.8.6a7.6 7.6 0 0 0-2.6-1.5L14.2 2H9.8l-.5 1.8a7.6 7.6 0 0 0-2.6 1.5l-1.8-.6L3.4 7.3 4.9 8.5a7.8 7.8 0 0 0 0 3l-1.5 1.2 1.5 2.6 1.8-.6a7.6 7.6 0 0 0 2.6 1.5l.5 1.8h4.4l.5-1.8a7.6 7.6 0 0 0 2.6-1.5l1.8.6 1.5-2.6-1.5-1.2Z" />
    </svg>
  )
}

export function CloseIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function ShareIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 15V4M8.5 7.5 12 4l3.5 3.5M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" />
    </svg>
  )
}

export function ChevronRightIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

export function CheckIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  )
}

export function PlatesIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M4 12h16M6 8v8M10 6v12M14 6v12M18 8v8" />
    </svg>
  )
}

export function InfoIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  )
}

export function FlameIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3c1 3-2 4-2 7a2 2 0 0 0 4 0c0-1 0-1 .3-1.8 1.4 1.2 2.7 3 2.7 5.3a5 5 0 0 1-10 0C7 12 9 9 12 3Z" />
    </svg>
  )
}
