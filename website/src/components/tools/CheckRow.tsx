import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import type { Check } from '@/lib/emailRules'

export default function CheckRow({ c }: { c: Check }) {
  const Icon = c.ok === true ? CheckCircle2 : c.ok === 'warn' ? AlertTriangle : XCircle
  const color = c.ok === true ? 'text-[#16A34A]' : c.ok === 'warn' ? 'text-[#B45309]' : 'text-[#B42318]'
  const label = c.ok === true ? 'Pass' : c.ok === 'warn' ? 'Warning' : 'Fail'
  return (
    <div className="flex gap-3 py-3">
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} aria-label={label} />
      <div>
        <p className="text-sm font-semibold text-sg-ink">{c.label}</p>
        <p className="text-sm text-sg-muted">{c.detail}</p>
      </div>
    </div>
  )
}
