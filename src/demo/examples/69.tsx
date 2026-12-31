export const title = 'Progress indicators'
export const note =
  'Advance the sample transfer to compare a busy button, loading skeleton, progress bar and current step.'
import { useState } from 'react'
import { Button, Progress, Stepper, Skeleton, Stack, Flex } from '../../ui'
export default function ProgressDemo() {
  const [step, set] = useState(0)
  const done = step === 2
  return (
    <Stack gap={24}>
      <Stepper label="Transfer steps" steps={['Prepare', 'Upload', 'Complete']} current={step} />
      <Progress label="Upload progress" value={[10, 65, 100][step]} />
      {!done ? <Skeleton label="Loading preview" /> : <div role="status">Preview ready</div>}
      <Flex>
        <Button busy={!done} disabled>
          {done ? 'Uploaded' : 'Uploading'}
        </Button>
        <Button variant="secondary" onClick={() => set(done ? 0 : step + 1)}>
          {done ? 'Start again' : 'Advance transfer'}
        </Button>
      </Flex>
    </Stack>
  )
}
