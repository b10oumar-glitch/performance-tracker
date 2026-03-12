import { useQuery } from '@tanstack/react-query'
import { fetchChannelPerf } from '../api/client'
import KpiCard    from '../components/KpiCard'
import DataTable  from '../components/DataTable'
import TrendChart from '../components/TrendChart'

const TABLE_COLS = [
  { key: 'channel',    label: 'Channel',   bold: true },
  { key: 'orders',     label: 'Orders',    format: 'number',   wowKey: 'orders_wow' },
  { key: 'items',      label: 'Items',     format: 'number' },
  { key: 'gmv',        label: 'GMV ($)',   format: 'currency', wowKey: 'gmv_wow' },
  { key: 'pvs',        label: 'Page Views',format: 'number' },
  { key: 'customers',  label: 'Customers', format: 'number' },
  { key: 'cr',         label: 'Gross CR',  format: 'pct',      wowKey: 'cr_wow' },
]

const TREND_LINES = [
  { key: 'orders', label: 'Orders', color: '#3b82f6' },
  { key: 'gmv',    label: 'GMV',    color: '#8b5cf6' },
]

// Metrics where lower is better
const LOWER_IS_BETTER = new Set(['Cancel Rate', 'Return Rate'])

export default function ChannelPerf({ week }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['channel-perf', week],
    queryFn:  () => fetchChannelPerf(week),
    keepPreviousData: true,
  })

  if (isLoading) return <Spinner />
  if (isError)   return <ErrMsg />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Channel Performance</h1>
        <p className="text-sm text-slate-500">Week {data.week} vs {data.prev_week}</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {data.kpis.map(k => (
          <KpiCard
            key={k.metric}
            metric={k.metric}
            value={k.value}
            prev={k.prev}
            wow={k.wow}
            format={k.format}
            positiveIsGood={!LOWER_IS_BETTER.has(k.metric)}
          />
        ))}
      </div>

      {/* Trend + table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart data={data.trend} lines={TREND_LINES} title="Trend (last 8 weeks)" />
        <div>
          <h2 className="text-base font-semibold text-slate-700 mb-3">By Channel</h2>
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
