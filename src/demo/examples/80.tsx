import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Input, Select, Button } from '../../ui'
import { catalog } from './catalog'
export const title = 'UI documentation'
export const note =
  'Find all 80 Orbit features by number, name or topic. Use fictional data. Sign in as Sam for admin pages and Maya for applicant pages.'
const areas = [...new Set(catalog.map((item) => item.area))]
export default function Directory({ items }: { items: { id: string; note: string }[] }) {
  const [q, search] = useState(''),
    [area, filter] = useState('All topics')
  const term = q.trim().replace(/^#/, '').toLowerCase()
  const rows = catalog
    .map((item) => ({ ...item, hint: item.hint || items.find((v) => v.id === item.id)?.note }))
    .filter(
      (item) =>
        (area === 'All topics' || item.area === area) &&
        (!term ||
          (/^\d+$/.test(term)
            ? Number(term) === Number(item.id)
            : [item.title, item.hint, item.area].join(' ').toLowerCase().includes(term)))
    )
  return (
    <>
      <div className="ex-grid orbit-filters">
        <Input
          label="Find a feature"
          type="search"
          placeholder="Try 55, calendar or buttons"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <Select
          label="Topic"
          value={area}
          onChange={(e) => filter(e.target.value)}
          options={['All topics', ...areas]}
        />
      </div>
      <div className="ex-line">
        <output>{rows.length} of 80 features</output>
        <Button
          variant="secondary"
          onClick={() => {
            filter('All topics')
            search('')
          }}
        >
          Clear filters
        </Button>
      </div>
      {!rows.length && <p>No matching features. Try another word or clear the filters.</p>}
      {areas.map((group) => {
        const list = rows.filter((v) => v.area === group)
        if (!list.length) return null
        return (
          <section className="orbit-group" key={group}>
            <h2>{group}</h2>
            {list.map((v) => (
              <div className="orbit-index" key={v.id}>
                <span aria-hidden="true">{v.id}</span>
                <div>
                  <Link
                    to={v.path}
                    aria-label={v.id + ' ' + v.title}
                    aria-describedby={'hint-' + v.id}
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    {v.title}
                  </Link>
                  <p id={'hint-' + v.id}>{v.hint}</p>
                </div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}
