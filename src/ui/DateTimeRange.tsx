import { Input } from './Controls'
export type Interval = { start: string; from: string; end: string; to: string }
export function rangeProblem(value: Interval) {
  const { start, from, end, to } = value
  if (!start || !from || !end || !to) return 'Choose both dates and times.'
  if (start > end || (start === end && from >= to)) return 'Choose an end after the start.'
  return ''
}
export function DateTimeRange({
  value,
  onChange,
}: {
  value: Interval
  onChange: (range: Interval) => void
}) {
  const problem = rangeProblem(value)
  function bind(key: keyof Interval) {
    return {
      value: value[key],
      required: true,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
        onChange({ ...value, [key]: event.target.value }),
    }
  }
  return (
    <div className="ui-range">
      <div>
        <Input label="Start date" type="date" {...bind('start')} />
        <Input label="Start time" type="time" {...bind('from')} />
      </div>
      <div>
        <Input label="End date" type="date" min={value.start} {...bind('end')} />
        <Input label="End time" type="time" {...bind('to')} error={problem || undefined} />
      </div>
    </div>
  )
}
