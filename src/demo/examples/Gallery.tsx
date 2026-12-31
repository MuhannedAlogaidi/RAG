import { type ComponentType, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Layers3, RotateCcw } from 'lucide-react'
import { Button } from '../../ui'
import './gallery.css'
type Example = { title: string; note: string; default: ComponentType }
const files = import.meta.glob<Example>('./[0-9][0-9].tsx', { eager: true })
export const examples = Object.entries(files)
  .map(([path, item]) => ({ id: path.slice(2, 4), ...item }))
  .sort((a, b) => a.id.localeCompare(b.id))
export function Gallery() {
  const [params, set] = useSearchParams()
  const [version, reset] = useState(0)
  const item = examples.find((e) => e.id === params.get('example')) ?? examples[0]
  const View = item.default
  return (
    <div className="ex-gallery">
      <div className="ex-bar">
        <Link to="/ui">
          <Layers3 size={18} aria-hidden="true" /> UI library
        </Link>
        <select
          aria-label="Choose example"
          value={item.id}
          onChange={(e) => set({ example: e.target.value })}
        >
          {examples.map((e) => (
            <option key={e.id} value={e.id}>
              {e.id} · {e.title}
            </option>
          ))}
        </select>
      </div>
      <div className="ex-head">
        <div>
          <span className="eyebrow">Orbit · Example {item.id}</span>
          <h1>{item.title}</h1>
          <p>{item.note}</p>
        </div>
        <Button variant="secondary" onClick={() => reset((v) => v + 1)}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset example
        </Button>
      </div>
      <section className="ex-body" key={item.id + '-' + version} aria-label="Interactive example">
        <View />
      </section>
    </div>
  )
}
