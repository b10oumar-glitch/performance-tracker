import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchOverview } from '../api/client'
import KpiCard    from '../components/KpiCard'
import DataTable  from '../components/DataTable'

const TABLE_COLS = [
  { key: 'category',     label: 'Category',    bold: true },
  { key: 'impressions',  label: 'Impressions',  format: 'number',   wowKey: 'impressions_wow' },
  { key: 'views',        label: 'Views',        format: 'number',   wowKey: 'views_wow' },
  { key: 'clicks',       label: 'Clicks',       format: 'number',   wowKey: 'clicks_wow' },
  { key: 'cr',           label: 'Conv. Rate',   format: 'pct',      wowKey: 'cr_wow' },
  { key: 'ctr',          label: 'CTR',          format: 'pct',      wowKey: 'ctr_wow' },
]

export default function Overview({ week }) {
  const [vendor, setVendor] = useState('all')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['overview', week, vendor],
    queryFn:  () => fetchOverview(week, vendor),
    keepPreviousData: true,
  })

  if (isLoading) return <Spinner />
  if (isError)   return <ErrMsg />

  const vendors = data?.vendors ?? []

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Overview</h1>
          <p className="text-sm text-slate-500">Week {data.week} vs {data.prev_week}</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600 font-medium">Vendor</label>
          <select
            value={vendor}
            onChange={e => setVendor(e.target.value)}
            className="select-field"
          >
            {vendors.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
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
        <h2 className="text-base font-semibold text-slate-700 mb-3">By Category</h2>
        <DataTable columns={TABLE_COLS} rows={data.table} />
      </div>

      {/* Export */}
      <ExportBtn data={data.table} filename={`overview_${week}.csv`} />
    </div>
  )
}

function ExportBtn({ data, filename }) {
  const handleExport = () => {
    if (!data?.length) return
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(r => Object.values(r).join(',')).join('\n')
    const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <button onClick={handleExport} className="btn-outline self-start">
      Export CSV
    </button>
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
