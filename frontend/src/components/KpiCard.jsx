import WoWBadge from './WoWBadge'

function formatValue(value, fmt) {
  if (value == null) return '—'
  if (fmt === 'pct')      return (value * 100).toFixed(2) + '%'
  if (fmt === 'currency') return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
  return value.toLocaleString('en-US')
}

export default function KpiCard({ metric, value, prev, wow, format = 'number', positiveIsGood = true }) {
  return (
    <div className="card p-5 flex flex-col gap-3">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{metric}</p>
      <p className="text-2xl font-bold text-slate-800">{formatValue(value, format)}</p>
      <div className="flex items-center gap-2">
        <WoWBadge value={wow} positiveIsGood={positiveIsGood} />
        <span className="text-xs text-slate-400">vs {formatValue(prev, format)} prev wk</span>
      </div>
    </div>
  )
}
