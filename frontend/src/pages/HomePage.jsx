import { useQuery } from '@tanstack/react-query'
import { fetchHomepage } from '../api/client'
import KpiCard   from '../components/KpiCard'
import DataTable from '../components/DataTable'
import TrendChart from '../components/TrendChart'

const TABLE_COLS = [
  { key: 'vendor',       label: 'Vendor',       bold: true },
  { key: 'impressions',  label: 'Impressions',  format: 'number',  wowKey: 'impressions_wow' },
  { key: 'views',        label: 'Views',        format: 'number',  wowKey: 'views_wow' },
  { key: 'clicks',       label: 'Clicks',       format: 'number',  wowKey: 'clicks_wow' },
  { key: 'cr',           label: 'Conv. Rate',   format: 'pct',     wowKey: 'cr_wow' },
  { key: 'ctr',          label: 'CTR',          format: 'pct',     wowKey: 'ctr_wow' },
]

const TREND_LINES = [
  { key: 'impressions', label: 'Impressions', color: '#3b82f6' },
  { key: 'clicks',      label: 'Clicks',      color: '#10b981' },
]

export default function HomePage({ week }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['homepage', week],
    queryFn:  () => fetchHomepage(week),
    keepPreviousData: true,
  })

  if (isLoading) return <Spinner />
  if (isError)   return <ErrMsg />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Home Page</h1>
        <p className="text-sm text-slate-500">Week {data.week} vs {data.prev_week} — homepage placements</p>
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

      {/* Trend + table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart data={data.trend} lines={TREND_LINES} title="Trend (last 8 weeks)" />
        <div>
          <h2 className="text-base font-semibold text-slate-700 mb-3">By Vendor</h2>
          <DataTable columns={TABLE_COLS} rows={data.table} />
        </div>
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
