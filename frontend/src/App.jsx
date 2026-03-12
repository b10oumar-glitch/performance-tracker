import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchWeeks } from './api/client'
import Overview    from './pages/Overview'
import HomePage    from './pages/HomePage'
import Placements  from './pages/Placements'
import ChannelPerf from './pages/ChannelPerf'
import Upload      from './pages/Upload'
import SqlQuery    from './pages/SqlQuery'

const TABS = [
  { id: 'overview',     label: 'Overview' },
  { id: 'homepage',     label: 'Home Page' },
  { id: 'placements',   label: 'Other Placements' },
  { id: 'channel-perf', label: 'Channel Perf' },
  { id: 'upload',       label: 'Upload' },
  { id: 'sql',          label: 'SQL Query' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [week, setWeek] = useState('2026-W05')

  const { data: weeksData } = useQuery({
    queryKey: ['weeks'],
    queryFn: fetchWeeks,
    onSuccess: (d) => {
      if (d.weeks?.length) {
        const last = d.weeks[d.weeks.length - 1]
        setWeek(last)
      }
    },
  })

  const weeks = weeksData?.weeks ?? []

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-brand-900 text-white px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <svg className="w-7 h-7 text-brand-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-xl font-bold tracking-tight">Performance Tracker</span>
        </div>
        {/* Global week selector */}
        <div className="flex items-center gap-2">
          <label className="text-sm text-brand-100">Week</label>
          <select
            value={week}
            onChange={e => setWeek(e.target.value)}
            className="select-field text-slate-800 min-w-[130px]"
          >
            {weeks.map(w => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </div>
      </header>

      {/* Tab bar */}
      <nav className="bg-white border-b border-slate-200 px-6">
        <div className="flex gap-6">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 text-sm transition-colors ${
                activeTab === tab.id ? 'tab-active' : 'tab-inactive'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Page content */}
      <main className="flex-1 p-6">
        {activeTab === 'overview'     && <Overview    week={week} />}
        {activeTab === 'homepage'     && <HomePage    week={week} />}
        {activeTab === 'placements'   && <Placements  week={week} />}
        {activeTab === 'channel-perf' && <ChannelPerf week={week} />}
        {activeTab === 'upload'       && <Upload />}
        {activeTab === 'sql'          && <SqlQuery />}
      </main>
    </div>
  )
}
