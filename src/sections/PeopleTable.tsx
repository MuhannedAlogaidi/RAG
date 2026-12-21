import { useState } from 'react'
import { Avatar, Button, SearchInput, Badge, SectionHeader, DataTable } from '../ui'
type Person = { id: string; name: string; email: string; admin: boolean }
export function PeopleTable({
  people,
  currentId,
  pending,
  onChangeRole,
}: {
  people: readonly Person[]
  currentId: string
  pending?: boolean
  onChangeRole: (person: Person) => void
}) {
  const [filter, search] = useState('')

  const matches = people.filter((p) =>
    (p.name + ' ' + p.email).toLowerCase().includes(filter.trim().toLowerCase())
  )
  return (
    <>
      <SectionHeader title="People">
        <SearchInput
          label="Search people"
          placeholder="Search name or email"
          value={filter}
          onChange={(e) => search(e.target.value)}
        />
      </SectionHeader>
      <DataTable
        key={filter}
        caption="Accounts"
        rows={matches}
        rowKey={(p) => p.id}
        empty="No matching accounts."
        columns={[
          {
            key: 'name',
            header: 'Name',
            sortValue: (p) => p.name,
            render: (p) => (
              <div className="ui-person">
                <Avatar name={p.name} />
                <strong>{p.name}</strong>
              </div>
            ),
          },
          { key: 'email', header: 'Email', sortValue: (p) => p.email, render: (p) => p.email },
          {
            key: 'role',
            header: 'Role',
            sortValue: (p) => Number(!p.admin),
            render: (p) => <Badge>{p.admin ? 'Admin' : 'Candidate'}</Badge>,
          },
          {
            key: 'action',
            header: 'Access',
            render: (p) =>
              p.id === currentId ? (
                'Current account'
              ) : (
                <Button variant="secondary" disabled={pending} onClick={() => onChangeRole(p)}>
                  {p.admin ? 'Remove admin' : 'Make admin'}
                </Button>
              ),
          },
        ]}
      />
    </>
  )
}
