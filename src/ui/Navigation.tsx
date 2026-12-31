import { useState, useId, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from './Controls'
import { Prompt } from './Prompt'
import type { MenuAction } from './ActionsMenu'
export function Breadcrumbs({
  links,
  current,
}: {
  links: { name: string; to: string }[]
  current: string
}) {
  return (
    <div role="navigation" aria-label="Breadcrumb">
      <ol className="ui-crumbs">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to}>{link.name}</Link>
            <span aria-hidden="true"> / </span>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </div>
  )
}
export function CommandPalette({ items }: { items: MenuAction[] }) {
  const [open, set] = useState(false)
  const [query, filter] = useState('')
  const [index, select] = useState(0)
  const list = useId()
  const results = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase().trim())
  )
  function close() {
    set(false)
    select(0)
    filter('')
  }
  function run(item: MenuAction) {
    close()
    item.run()
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        set(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <div>
      <Button aria-keyshortcuts="Control+Shift+K Meta+Shift+K" onClick={() => set(true)}>
        Commands
      </Button>
      {open && (
        <Prompt title="Commands" cancel={close}>
          <input
            role="combobox"
            aria-label="Find a command"
            placeholder="Find a command"
            value={query}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={list}
            aria-activedescendant={results[index] ? list + index : undefined}
            onChange={(e) => {
              filter(e.target.value)
              select(0)
            }}
            onKeyDown={(e) => {
              if (!results.length) return
              if (e.key === 'Enter') {
                e.preventDefault()
                if (results[index]) run(results[index])
              }
              if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
                e.preventDefault()
                select((index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
              }
            }}
          />
          <ul role="listbox" id={list} aria-label="Available commands" className="ui-command">
            {results.map((item, i) => (
              <li
                key={item.label}
                role="option"
                id={list + i}
                aria-selected={i === index}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => run(item)}
              >
                {item.label}
              </li>
            ))}
          </ul>
          {!results.length && <p role="status">No matching commands</p>}
          <Button variant="secondary" onClick={close}>
            Close commands
          </Button>
        </Prompt>
      )}
    </div>
  )
}
