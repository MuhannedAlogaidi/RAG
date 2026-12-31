import { useId, useRef } from 'react'
import { Star } from 'lucide-react'
import { Input, Button, ChoiceGroup } from './Controls'
import { Flex } from './Layout'
export function AutoComplete({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (text: string) => void
}) {
  const id = useId()
  return (
    <div>
      <Input label={label} list={id} value={value} onChange={(e) => onChange(e.target.value)} />
      <datalist id={id}>
        {options.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
    </div>
  )
}
export function Rating({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (n: number) => void
}) {
  const name = useId()
  return (
    <ChoiceGroup legend={label}>
      <Flex gap={4}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="ui-star">
            <input
              className="ui-star-radio"
              type="radio"
              name={name}
              checked={value === n}
              onChange={() => onChange(n)}
              aria-label={n + (n === 1 ? ' star' : ' stars')}
            />
            <Star size={24} fill={value >= n ? 'currentColor' : 'none'} aria-hidden="true" />
          </label>
        ))}
      </Flex>
    </ChoiceGroup>
  )
}
export function RichNote({ label, onChange }: { label: string; onChange: (text: string) => void }) {
  const editor = useRef<HTMLDivElement>(null)
  const id = useId()
  return (
    <div>
      <strong id={id}>{label}</strong>
      <Flex gap={4}>
        {(['Bold', 'Italic', 'Underline', 'Undo'] as const).map((command) => (
          <Button
            key={command}
            variant="quiet"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              editor.current?.focus()
              document.execCommand(command.toLowerCase())
            }}
          >
            {command}
          </Button>
        ))}
      </Flex>
      <div
        ref={editor}
        role="textbox"
        aria-labelledby={id}
        aria-multiline="true"
        contentEditable
        className="ui-note"
        onDrop={(e) => e.preventDefault()}
        onPaste={(e) => {
          e.preventDefault()
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
        }}
        onInput={(e) => onChange(e.currentTarget.innerText)}
      />
    </div>
  )
}
