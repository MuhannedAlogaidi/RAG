import { useRef } from 'react'
import { Choice, ChoiceGroup } from './Controls'
import { Flex } from './Layout'
import { Chip } from './Patterns'
export function MultiSelect({
  label,
  options,
  value,
  onChange,
  empty = 'No groups selected',
}: {
  label: string
  options: readonly string[]
  value: readonly string[]
  onChange: (items: string[]) => void
  empty?: string
}) {
  const root = useRef<HTMLDivElement>(null)
  function toggle(option: string) {
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option])
  }
  return (
    <div ref={root}>
      <ChoiceGroup legend={label}>
        <Flex gap={16}>
          {options.map((option) => (
            <Choice
              key={option}
              label={option}
              checked={value.includes(option)}
              onChange={() => toggle(option)}
            />
          ))}
        </Flex>
      </ChoiceGroup>
      <div style={{ marginBlock: 16 }}>
        <Flex gap={8}>
          <span role="status">{value.length ? value.length + ' selected' : empty}</span>
          {value.map((v) => (
            <Chip
              key={v}
              onRemove={() => {
                toggle(v)
                root.current?.querySelectorAll('input')[options.indexOf(v)]?.focus()
              }}
            >
              {v}
            </Chip>
          ))}
        </Flex>
      </div>
    </div>
  )
}
