import { AlertTriangle, CheckCircle2, CircleDashed, ShieldAlert } from 'lucide-react'
import type { RunStatus } from '../types'

const iconMap = {
  Passed: CheckCircle2,
  Warning: AlertTriangle,
  Blocked: ShieldAlert,
  Running: CircleDashed,
} as const

export function StatusBadge({ status }: { status: RunStatus }) {
  const Icon = iconMap[status]
  return (
    <span className={`status-badge status-${status.toLowerCase()}`}>
      <Icon size={14} strokeWidth={2.2} aria-hidden="true" />
      <span>{status}</span>
    </span>
  )
}
