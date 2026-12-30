import { useState } from 'react'
import { UserPlus, UserCheck, UserX, Mail, Users } from 'lucide-react'
import { Button, SearchInput, Badge, DataTable, Input, Select, ConfirmAction } from '../ui'
import { Portrait } from '../demo/account/AccountLayout'
import { useRequest, changeRole, setAccess, invite, useSettings, type Person } from '../demo/store'
import { Feedback } from '../demo/Feedback'
import { allows } from '../demo/admin/policy'
import { samplePassword } from '../demo/auth/simulation'

const filters = ['All', 'Active', 'Invited', 'Suspended'] as const
const symbols = [Users, UserCheck, Mail, UserX]
export function PeopleTable({ people, me }: { people: Person[]; me: Person }) {
  const settings = useSettings()
  const request = useRequest()
  const [filter, search] = useState('')
  const [status, select] = useState<(typeof filters)[number]>('All')
  const [inviting, show] = useState(false)
  const [choice, choose] = useState('')
  const target = people.find((p) => p.id === choice)
  const matches = people.filter(
    (p) =>
      (status === 'All' || p.status === status) &&
      (p.name + ' ' + p.email).toLowerCase().includes(filter.trim().toLowerCase())
  )
  const allowInvite = allows(me, 'invitations', settings)
  const pending = request.pending
  return (
    <>
      <div className="ad-counts" role="group" aria-label="Account status">
        {filters.map((name, i) => {
          const Icon = symbols[i]
          return (
            <button
              key={name}
              aria-pressed={status === name}
              onClick={() => {
                select(name)
                choose('')
              }}
            >
              <span className="ad-symbol">
                <Icon />
              </span>
              <span>
                {name === 'All' ? 'All users' : name}
                <strong>{people.filter((p) => name === 'All' || p.status === name).length}</strong>
              </span>
            </button>
          )
        })}
      </div>
      <div className="ad-card">
        <div className="ad-tools">
          <h2>People</h2>
          <SearchInput
            label="Search people"
            placeholder="Search name or email"
            value={filter}
            onChange={(e) => {
              search(e.target.value)
              choose('')
            }}
          />
          {allowInvite ? (
            <Button
              onClick={() => {
                choose('')
                show(!inviting)
              }}
              disabled={pending}
              aria-expanded={inviting}
            >
              <UserPlus /> {inviting ? 'Close invitation' : 'Invite user'}
            </Button>
          ) : (
            <span>Invitations paused</span>
          )}
        </div>
        {inviting && allowInvite && (
          <form
            className="ad-invite"
            onSubmit={(e) => {
              e.preventDefault()
              const fields = new FormData(e.currentTarget)
              const name = String(fields.get('name'))
              void request.run(
                () => {
                  invite(name, String(fields.get('email')), fields.get('role') === 'Admin')
                  select('Invited')
                  search('')
                  show(false)
                },
                'Invitation created for ' + name.trim() + '. Activate the account to allow sign-in.'
              )
            }}
          >
            <p>Local invitation only. No email will be sent.</p>
            <div className="ad-fields">
              <Input name="name" label="Full name" maxLength={60} required />
              <Input
                label="Invitation email"
                type="email"
                placeholder="name@example.test"
                name="email"
                maxLength={120}
                required
              />
              <Select name="role" label="Initial role" options={['User', 'Admin']} />
              <Button type="submit" busy={pending}>
                Create invitation
              </Button>
            </div>
          </form>
        )}
        {target && (
          <div className="ad-confirm">
            <ConfirmAction
              message={(target.status === 'Active' ? 'Suspend ' : 'Activate ') + target.name + '?'}
              confirmText={target.status === 'Active' ? 'Confirm suspension' : 'Confirm activation'}
              busy={pending}
              onCancel={() => choose('')}
              onConfirm={() => {
                const next = target.status === 'Active' ? 'Suspended' : 'Active'
                void request.run(
                  () => {
                    setAccess(target.id, next)
                    choose('')
                    select('All')
                  },
                  next === 'Active'
                    ? target.name +
                        ' is active.' +
                        (target.status === 'Invited'
                          ? ' Sign in with ' + target.email + ' and ' + samplePassword + '.'
                          : '')
                    : target.name + ' is suspended.'
                )
              }}
            />
          </div>
        )}
        <Feedback request={request} />
        <DataTable
          key={status + ':' + filter}
          caption="Accounts"
          rows={matches}
          pageSize={settings.pageSize}
          rowKey={(p) => p.id}
          empty="No matching accounts."
          columns={[
            {
              key: 'name',
              header: 'Name',
              sortValue: (p) => p.name,
              render: (p) => (
                <div className="ui-person">
                  <Portrait name={p.name} avatar={p.avatar} />
                  <strong>{p.name}</strong>
                </div>
              ),
            },
            { key: 'email', header: 'Email', sortValue: (p) => p.email, render: (p) => p.email },
            {
              key: 'role',
              header: 'Role',
              sortValue: (p) => Number(!p.admin),
              render: (p) => (
                <Badge tone={p.admin ? 'info' : 'neutral'}>{p.admin ? 'Admin' : 'User'}</Badge>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              sortValue: (p) => p.status,
              render: (p) => (
                <span className="ad-status" data-value={p.status}>
                  {p.status}
                </span>
              ),
            },
            {
              key: 'actions',
              header: 'Access',
              render: (p) =>
                p.id === me.id ? (
                  'Current account'
                ) : (
                  <div className="ad-buttons">
                    {p.status === 'Active' && allows(me, 'roles', settings) && (
                      <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={() =>
                          request.run(() => changeRole(p.id), 'Role updated for ' + p.name + '.')
                        }
                      >
                        {p.admin ? 'Remove admin' : 'Make admin'}
                      </Button>
                    )}
                    {allows(me, 'access', settings) && (
                      <Button
                        variant="quiet"
                        disabled={pending}
                        onClick={() => {
                          show(false)
                          choose(p.id)
                        }}
                      >
                        {p.status === 'Active'
                          ? 'Suspend'
                          : p.status === 'Suspended'
                            ? 'Reactivate'
                            : 'Activate'}
                      </Button>
                    )}
                  </div>
                ),
            },
          ]}
        />
      </div>
    </>
  )
}
