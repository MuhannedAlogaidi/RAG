export const title = 'Data visualization'
export const note =
  'Switch teams to update the chart, gauge and heatmap. Show the table to read the same sample counts without relying on color.'
import { useState } from 'react'
import { BarChart, Heatmap, Gauge, ButtonGroup, Button, Stack, Flex } from '../../ui'
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const teams = {
  Design: [
    [2, 5, 8, 3, 1],
    [4, 6, 3, 7, 2],
  ],
  Research: [
    [7, 2, 4, 1, 6],
    [2, 3, 4, 8, 5],
  ],
}
export default function Charts() {
  const [name, set] = useState<keyof typeof teams>('Design')
  const [table, show] = useState(false)
  const data = teams[name]
  const totals = days.map((_, i) => data[0][i] + data[1][i])
  const sum = totals.reduce((a, b) => a + b, 0)
  return (
    <Stack gap={24}>
      <Flex justify="space-between">
        <ButtonGroup
          label="Team"
          options={['Design', 'Research'] as const}
          value={name}
          onChange={set}
        />
        <Button variant="secondary" onClick={() => show(!table)}>
          {table ? 'Show charts' : 'Show table'}
        </Button>
      </Flex>
      {table ? (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <caption>
              {name} · {sum} of 50 requests
            </caption>
            <thead>
              <tr>
                {['Day', 'AM', 'PM', 'Total'].map((k) => (
                  <th key={k} scope="col">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day, i) => (
                <tr key={day}>
                  <th scope="row">{day}</th>
                  <td>{data[0][i]}</td>
                  <td>{data[1][i]}</td>
                  <td>{totals[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="ex-grid">
            <div className="ex-box">
              <h2>Daily requests</h2>
              <BarChart labels={days} values={totals} />
            </div>
            <div className="ex-box">
              <h2>Weekly goal</h2>
              <Gauge label="Requests processed" value={sum} max={50} />
            </div>
          </div>
          <div className="ex-box">
            <h2>Activity by time</h2>
            <Heatmap labels={days} rows={['AM', 'PM']} data={data} />
          </div>
        </>
      )}
    </Stack>
  )
}
