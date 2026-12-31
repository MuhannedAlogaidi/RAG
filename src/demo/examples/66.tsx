export const title = 'Data display'
export const note =
  'Toggle the sample data to compare populated and empty states. Each card pairs a status with a named person and a value.'
import { useState } from 'react'
import { Avatar, Button, Flex, Grid, Card, Badge, Stack, EmptyState } from '../../ui'
export default function DataDisplay() {
  const [empty, toggle] = useState(false)
  return (
    <Stack>
      <Flex justify="space-between">
        <h2>Requests</h2>
        <Button variant="secondary" onClick={() => toggle(!empty)}>
          {empty ? 'Restore samples' : 'Clear samples'}
        </Button>
      </Flex>
      {empty ? (
        <EmptyState title="No requests">
          <p>Restore the examples to explore request details.</p>
        </EmptyState>
      ) : (
        <Grid>
          {['Maya Chen', 'Jordan Lee', 'Sam Rivera'].map((name, i) => (
            <Card key={name}>
              <Flex>
                <Avatar name={name} />
                {name}
              </Flex>
              <h3>{['Workspace access', 'Profile review', 'Team invitation'][i]}</h3>
              <Badge tone={i === 0 ? 'positive' : i === 1 ? 'warning' : 'info'}>
                {['Approved', 'In review', 'Submitted'][i]}
              </Badge>
              <p>
                {i + 1} {i ? 'attachments' : 'attachment'}
              </p>
            </Card>
          ))}
        </Grid>
      )}
    </Stack>
  )
}
