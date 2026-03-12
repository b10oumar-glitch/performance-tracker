import {
  ResponsiveContainer, LineChart, Line, CartesianGrid,
  XAxis, YAxis, Tooltip, Legend,
} from 'recharts'

function shortWeek(w) {
  // "2026-W05" → "W05"
  return w ? w.split('-')[1] : w
}

/**
 * lines: [{ key, label, color, format? }]
 */
export default function TrendChart({ data, lines, title }) {
  if (!data?.length) return null

  return (
    <div className="card p-5">
      {title && <p className="text-sm font-semibold text-slate-600 mb-4">{title}</p>}
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="week"
            tickFormatter={shortWeek}
            tick={{ fontSize: 11, fill: '#64748b' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            width={60}
            tickFormatter={v => v >= 1_000_000 ? (v / 1_000_000).toFixed(1) + 'M'
                              : v >= 1_000 ? (v / 1_000).toFixed(0) + 'k' : v}
          />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            formatter={(v, name) => [v?.toLocaleString(), name]}
            labelFormatter={shortWeek}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {lines.map(l => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              name={l.label}
              stroke={l.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
