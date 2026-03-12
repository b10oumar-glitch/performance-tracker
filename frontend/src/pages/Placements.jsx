import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchPlacements } from '../api/client'
import KpiCard   from '../components/KpiCard'
import DataTable from '../components/DataTable'

const TABLE_COLS = [
  { key: 'category',     label: 'Category',     bold: true },
  { key: 'impressions',  label: 'Impressions',  format: 'number',  wowKey: 'impressions_wow' },
  { key: 'views',        label: 'Views',        format: 'number',  wowKey: 'views_wow' },
  { key: 'clicks',       label: 'Clicks',       format: 'number',  wowKey: 'clicks_wow' },
  { key: 'cr',           label: 'Conv. Rate',   format: 'pct',     wowKey: 'cr_wow' },
  { key: 'ctr',          label: 'CTR',          format: 'pct',     wowKey: 'ctr_wow' },
]

export default function Placements({ week }) {
  const [placement, setPlacement] = useState('cart')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['placements', week, placement],
    queryFn:  () => fetchPlacements(week, placement),
    keepPreviousData: true,
  })

  const placements = data?.placements ?? ['cart', 'search', 'category', 'product', 'checkout']

  if (isLoading) return <Spinner />
  if (isError)   return <ErrMsg />

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Other Placements</h1>
          <p className="text-sm text-slate-500">Week {data.week} vs {data.prev_week}</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600 font-medium">Placement</label>
          <select
            value={placement}
            onChange={e => setPlacement(e.target.value)}
            className="select-field capitalize"
          >
            {placements.map(p => (
              <option key={p} value={p} className="capitalize">{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Placement badge */}
      <div className="flex gap-2 flex-wrap">
        {placements.map(p => (
          <button
            key={p}
            onClick={() => setPlacement(p)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              placement === p
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {data.kpis.map(k => (
          <KpiCard
            key={k.metric}
            metric={k.metric}
            value={k.value}
            prev={k.prev}
            wow={k.wow}
            format={k.format}
          />
        ))}
      </div>

      {/* By-category table */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3">
          By Category — <span className="capitalize">{placement}</span>
        </h2>
        <DataTable columns={TABLE_COLS} rows={data.table} />
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent" />
    </div>
  )
}
function ErrMsg() {
  return <div className="card p-6 text-red-500 text-sm">Failed to load data.</div>
}
