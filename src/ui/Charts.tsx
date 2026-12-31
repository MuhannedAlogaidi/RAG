export function BarChart({ values, labels }: { values: number[]; labels: string[] }) {
  const max = Math.max(1, ...values)
  return (
    <ul className="ui-bars">
      {values.map((value, i) => (
        <li key={labels[i]}>
          {labels[i]}
          <div>
            <div style={{ width: Math.max(0, value / max) * 100 + '%' }} />
          </div>
          <strong>{value}</strong>
        </li>
      ))}
    </ul>
  )
}
export function Gauge({
  label,
  value,
  max,
  unit = 'requests',
}: {
  label: string
  value: number
  max: number
  unit?: string
}) {
  const percent = Math.round(100 * Math.min(1, Math.max(0, value / Math.max(1, max))))
  return (
    <div className="ui-gauge">
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ background: 'conic-gradient(var(--accent) ' + percent + '%, var(--wash) 0)' }}
      >
        <strong>{percent}%</strong>
      </div>
      <span>
        {value} of {max} {unit}
      </span>
    </div>
  )
}
export function Heatmap({
  labels,
  rows,
  data,
}: {
  labels: string[]
  rows: string[]
  data: number[][]
}) {
  const max = Math.max(1, ...data.flat())
  return (
    <div
      className="ui-heat"
      style={{ gridTemplateColumns: 'repeat(' + labels.length + ',minmax(0,1fr))' }}
    >
      {labels.map((day, i) => (
        <div key={day}>
          {day}
          {data.map((row, j) => (
            <div
              key={rows[j]}
              style={{
                background:
                  'color-mix(in srgb,var(--accent) ' + (row[i] / max) * 35 + '%,var(--paper))',
              }}
            >
              <span className="ui-sr">{day} </span>
              {rows[j]} <strong>{row[i]}</strong>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
