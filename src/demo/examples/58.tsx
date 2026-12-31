export const title = 'Design tokens'
export const note =
  'Edit the sample to compare Orbit’s type scale across headings, paragraphs and captions.'
import { useState } from 'react'
import { Input } from '../../ui'
export default function Tokens() {
  const [sample, set] = useState('Design for everyone')
  return (
    <>
      <Input
        label="Sample text"
        value={sample}
        maxLength={54}
        onChange={(e) => set(e.target.value)}
      />
      {['display', 'heading', 'title', 'lead', 'body', 'small', 'caption'].map((name, i) => (
        <div className="ex-line" key={name}>
          <code>--type-{name}</code>
          <span
            style={{
              fontSize: 'var(--type-' + name + ')',
              fontWeight: i < 3 ? 700 : 400,
              letterSpacing: i < 3 ? '-.04em' : 'normal',
            }}
          >
            {sample || 'Orbit'}
          </span>
        </div>
      ))}
    </>
  )
}
