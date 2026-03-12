/**
 * Shows a week-over-week percentage change.
 * positiveIsGood=true  → positive = green, negative = red
 * positiveIsGood=false → positive = red, negative = green  (e.g. cancel rate)
 */
export default function WoWBadge({ value, positiveIsGood = true }) {
  if (value == null) return <span className="text-slate-400 text-xs">—</span>

  const isPositive = value > 0
  const good = positiveIsGood ? isPositive : !isPositive

  const color = good ? 'text-emerald-600 bg-emerald-50' : 'text-red-500 bg-red-50'
  const arrow = isPositive ? '▲' : '▼'

  return (
    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium ${color}`}>
      {arrow} {Math.abs(value).toFixed(1)}%
    </span>
  )
}
