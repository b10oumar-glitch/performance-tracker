import { useQuery } from '@tanstack/react-query'
import { fetchSqlQuery } from '../api/client'

function CodeBlock({ title, code }) {
  const copy = () => navigator.clipboard?.writeText(code)
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 text-white">
        <span className="text-sm font-medium">{title}</span>
        <button
          onClick={copy}
          className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 transition-colors"
        >
          Copy
        </button>
      </div>
      <pre className="overflow-x-auto p-4 bg-slate-900 text-emerald-300 text-sm leading-relaxed">
        {code}
      </pre>
    </div>
  )
}

export default function SqlQuery() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['sql-query'],
    queryFn:  fetchSqlQuery,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-500 border-t-transparent" />
    </div>
  )
  if (isError) return <div className="card p-6 text-red-500 text-sm">Failed to load.</div>

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">SQL Query</h1>
        <p className="text-sm text-slate-500 mt-1">
          Reference queries used to aggregate the underlying data.
        </p>
      </div>
      <CodeBlock title="x_visibility — overview query" code={data.visibility_query} />
      <CodeBlock title="x_perf — channel performance query" code={data.perf_query} />
    </div>
  )
}
