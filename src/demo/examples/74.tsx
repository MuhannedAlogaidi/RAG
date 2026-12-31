export const title = 'Responsive design'
export const note =
  'Switch between narrow, medium and wide containers. The same three cards reflow without changing their reading order. The preview never exceeds your screen.'
import { useState } from 'react'
import { ButtonGroup, Stack, Badge } from '../../ui'
const widths = { Narrow: 320, Medium: 570, Wide: 960 }
export default function Responsive() {
  const [mode, set] = useState<keyof typeof widths>('Wide')
  return (
    <Stack gap={24}>
      <ButtonGroup
        label="Preview width"
        options={['Narrow', 'Medium', 'Wide'] as const}
        value={mode}
        onChange={set}
      />
      <div
        className="ex-grid"
        style={{ maxWidth: widths[mode], width: '100%', marginInline: 'auto' }}
      >
        {['Draft', 'In review', 'Approved'].map((v, i) => (
          <div key={v} className="ex-box">
            <Badge tone={i === 2 ? 'positive' : 'info'}>{v}</Badge>
            <h2>{[12, 7, 31][i]}</h2>
            <span>Requests</span>
          </div>
        ))}
      </div>
    </Stack>
  )
}
