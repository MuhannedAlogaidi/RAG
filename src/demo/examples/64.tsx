export const title = 'Advanced controls'
export const note =
  'Find a team, rate your experience, then format a note. Pasted content is treated as plain text.'
import { useState } from 'react'
import { AutoComplete, Rating, RichNote, Stack } from '../../ui'
export default function Advanced() {
  const [team, select] = useState(''),
    [score, rate] = useState(0),
    [note, write] = useState('')
  return (
    <Stack gap={24}>
      <AutoComplete
        label="Find a team"
        options={['Design', 'Engineering', 'Research', 'Operations']}
        value={team}
        onChange={select}
      />
      <Rating label="Experience" value={score} onChange={rate} />
      <RichNote label="Review notes" onChange={write} />
      <output className="ex-result">
        {team || 'No team'} · {score}/5 · {note.trim().length} characters
      </output>
    </Stack>
  )
}
