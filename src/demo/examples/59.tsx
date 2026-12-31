export const title = 'Layout primitives'
export const note =
  'Adjust the space between items. The row wraps on narrow screens, while the stack keeps a vertical reading order.'
import { useState } from 'react'
import { Stack, Flex, Divider, Badge, ButtonGroup } from '../../ui'
export default function Layout() {
  const [gap, set] = useState('16')
  const amount = Number(gap) as 8 | 16 | 32
  return (
    <Stack gap={24}>
      <ButtonGroup
        label="Spacing in pixels"
        options={['8', '16', '32']}
        value={gap}
        onChange={set}
      />
      <Divider />
      <Flex gap={amount}>
        {['Applicant', 'User', 'Admin'].map((name) => (
          <Badge key={name}>{name}</Badge>
        ))}
      </Flex>
      <Stack gap={amount}>
        {['Profile details', 'Account settings', 'Notifications'].map((label) => (
          <div key={label} className="ex-box">
            {label}
          </div>
        ))}
      </Stack>
    </Stack>
  )
}
