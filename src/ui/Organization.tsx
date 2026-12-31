import { useId, useState, type ReactNode } from 'react'
export function Tabs({
  items,
  panels,
  label = 'Record information',
}: {
  label?: string
  items: string[]
  panels: ReactNode[]
}) {
  const [active, setActive] = useState(0),
    id = useId()
  return (
    <>
      <div role="tablist" aria-label={label}>
        {items.map((v, i) => (
          <button
            key={v}
            id={id + i}
            type="button"
            role="tab"
            aria-controls={id + 'panel' + i}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: (i + 1) % items.length,
                  ArrowLeft: (i + items.length - 1) % items.length,
                  Home: 0,
                  End: items.length - 1,
                } as Record<string, number>
              )[e.key]
              if (next !== undefined) {
                e.preventDefault()
                setActive(next)
                document.getElementById(id + next)?.focus()
              }
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {panels.map((node, i) => (
        <div
          key={items[i]}
          role="tabpanel"
          tabIndex={0}
          id={id + 'panel' + i}
          aria-labelledby={id + i}
          hidden={active !== i}
        >
          {node}
        </div>
      ))}
    </>
  )
}
export function Accordion({ items }: { items: { label: string; body: ReactNode }[] }) {
  const id = useId()
  const [open, set] = useState(-1)
  return (
    <div className="ui-accordion">
      {items.map(({ label, body }, i) => (
        <div key={label}>
          <h2>
            <button
              type="button"
              aria-expanded={open === i}
              aria-controls={id + i}
              onClick={() => set(open === i ? -1 : i)}
            >
              {label}
              <span aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
          </h2>
          <div hidden={open !== i} id={id + i}>
            {body}
          </div>
        </div>
      ))}
    </div>
  )
}
