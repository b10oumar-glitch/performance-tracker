import WoWBadge from './WoWBadge'

function fmt(value, format) {
  if (value == null) return '—'
  if (format === 'pct')      return (value * 100).toFixed(2) + '%'
  if (format === 'currency') return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
  return value.toLocaleString('en-US')
}

/**
 * columns: [{ key, label, format?, wowKey?, positiveIsGood? }]
 */
export default function DataTable({ columns, rows, emptyMsg = 'No data' }) {
  if (!rows?.length) {
    return (
      <div className="card p-8 text-center text-slate-400 text-sm">{emptyMsg}</div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {columns.map(col => (
                <th key={col.key}
                    className="text-left px-4 py-3 font-semibold text-slate-600 whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={col.bold ? 'font-medium text-slate-800' : 'text-slate-700'}>
                        {fmt(row[col.key], col.format)}
                      </span>
                      {col.wowKey != null && (
                        <WoWBadge
                          value={row[col.wowKey]}
                          positiveIsGood={col.positiveIsGood ?? true}
                        />
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
