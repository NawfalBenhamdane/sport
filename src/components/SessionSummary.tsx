import { Sheet } from './ui/Sheet'
import { Confetti } from './Confetti'
import { FlameIcon } from './icons'
import type { PR } from '../types'

export interface SummaryData {
  sessionName: string
  durationSec: number
  totalVolume: number
  setsDone: number
  totalSets: number
  prs: PR[]
}

function mmss(sec: number): string {
  const m = Math.floor(sec / 60)
  return `${m} min`
}

const PR_LABEL: Record<PR['kind'], string> = {
  weight: 'Charge max',
  e1rm: '1RM estimé',
  volume: 'Volume',
  reps: 'Reps',
}

export function SessionSummary({
  open,
  onClose,
  data,
}: {
  open: boolean
  onClose: () => void
  data: SummaryData | null
}) {
  if (!data) return null
  const hasPR = data.prs.length > 0

  return (
    <>
      <Confetti show={open && hasPR} />
      <Sheet open={open} onClose={onClose} title="Séance terminée 💪">
        <p className="-mt-1 mb-4 text-center text-[15px]" style={{ color: 'var(--text-2)' }}>
          {data.sessionName}
        </p>

        <div className="mb-4 grid grid-cols-3 gap-3">
          <Stat value={`${data.setsDone}`} label={`/ ${data.totalSets} séries`} />
          <Stat value={mmss(data.durationSec)} label="durée" />
          <Stat value={`${Math.round(data.totalVolume).toLocaleString('fr-FR')}`} label="kg volume" />
        </div>

        {hasPR && (
          <div className="glass mb-4 p-4" style={{ borderColor: 'rgba(var(--accent-rgb),0.4)' }}>
            <div className="mb-2 flex items-center gap-2" style={{ color: 'var(--accent)' }}>
              <FlameIcon width={20} height={20} />
              <span className="text-[15px] font-bold">
                {data.prs.length} record{data.prs.length > 1 ? 's' : ''} battu{data.prs.length > 1 ? 's' : ''} !
              </span>
            </div>
            <ul className="space-y-1.5">
              {data.prs.map((pr, i) => (
                <li key={i} className="flex items-center justify-between text-[14px]">
                  <span className="truncate pr-2">{pr.name}</span>
                  <span className="shrink-0 font-semibold" style={{ color: 'var(--accent)' }}>
                    {PR_LABEL[pr.kind]} {Math.round(pr.value * 10) / 10}
                    {pr.kind === 'weight' || pr.kind === 'e1rm' ? ' kg' : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button className="btn btn-accent w-full" onClick={onClose}>
          Terminé
        </button>
      </Sheet>
    </>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="glass flex flex-col items-center justify-center py-3">
      <span className="text-[22px] font-bold tabular-nums leading-none">{value}</span>
      <span className="mt-1 text-[12px]" style={{ color: 'var(--text-2)' }}>
        {label}
      </span>
    </div>
  )
}
