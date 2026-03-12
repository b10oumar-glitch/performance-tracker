import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { uploadVisibility, uploadPerf } from '../api/client'

function UploadZone({ label, accept, onUpload, status }) {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    await onUpload(file)
  }

  return (
    <div
      className={`card p-6 border-2 border-dashed transition-colors cursor-pointer
        ${dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 hover:border-brand-400'}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => {
        e.preventDefault(); setDragging(false)
        handleFile(e.dataTransfer.files[0])
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={e => handleFile(e.target.files[0])}
      />
      <div className="flex flex-col items-center gap-3 text-center">
        <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <div>
          <p className="font-semibold text-slate-700">{label}</p>
          <p className="text-sm text-slate-400 mt-1">Click to select or drag & drop a CSV file</p>
        </div>
        {status && (
          <div className={`mt-2 px-3 py-1.5 rounded-lg text-sm font-medium
            ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700'
            : status.type === 'error'   ? 'bg-red-50 text-red-600'
            : 'bg-blue-50 text-blue-600'}`}>
            {status.message}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Upload() {
  const qc = useQueryClient()
  const [visStatus, setVisStatus] = useState(null)
  const [perfStatus, setPerfStatus] = useState(null)

  const handleVisibility = async (file) => {
    setVisStatus({ type: 'loading', message: 'Uploading…' })
    try {
      const r = await uploadVisibility(file)
      setVisStatus({ type: 'success', message: `✓ ${r.rows.toLocaleString()} rows loaded (${r.weeks.length} weeks)` })
      qc.invalidateQueries()
    } catch (e) {
      setVisStatus({ type: 'error', message: e.response?.data?.detail ?? e.message })
    }
  }

  const handlePerf = async (file) => {
    setPerfStatus({ type: 'loading', message: 'Uploading…' })
    try {
      const r = await uploadPerf(file)
      setPerfStatus({ type: 'success', message: `✓ ${r.rows.toLocaleString()} rows loaded (${r.weeks.length} weeks)` })
      qc.invalidateQueries()
    } catch (e) {
      setPerfStatus({ type: 'error', message: e.response?.data?.detail ?? e.message })
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Upload Data</h1>
        <p className="text-sm text-slate-500 mt-1">Replace the demo data with your own CSV exports.</p>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-700 mb-1">Visibility (x_visibility.csv)</h2>
          <p className="text-xs text-slate-400 mb-3">
            Required columns: year_week, category, vendor, page_type, impression, views, click, CR, CTR
          </p>
          <UploadZone
            label="Upload x_visibility.csv"
            accept=".csv"
            onUpload={handleVisibility}
            status={visStatus}
          />
        </div>

        <div>
          <h2 className="text-base font-semibold text-slate-700 mb-1">Performance (x_perf.csv)</h2>
          <p className="text-xs text-slate-400 mb-3">
            Required columns: Country Name, Channel Hierarchy - Channel One, Week, # Gross Orders, GMV ($), …
          </p>
          <UploadZone
            label="Upload x_perf.csv"
            accept=".csv"
            onUpload={handlePerf}
            status={perfStatus}
          />
        </div>
      </div>
    </div>
  )
}
