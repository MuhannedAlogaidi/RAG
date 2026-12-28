import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { it, expect, vi } from 'vitest'
import LibraryPage from '../pages/LibraryPage'
import { Button, DataTable, Input, Select, TextArea, ConfirmAction } from './index'

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function gallery() {
  render(
    <MemoryRouter>
      <LibraryPage />
    </MemoryRouter>
  )
}

it('connects errors, hints and independent field labels', () => {
  render(
    <>
      <Input label="City" hint="Optional" />
      <Input label="City" error="Invalid city" />
      <Select label="Office" options={['NYC', { value: 'bos', label: 'Boston', disabled: true }]} />
      <TextArea label="Notes" error="Too long" />
    </>
  )
  const [first, second] = screen.getAllByLabelText('City')
  expect(first).toHaveAccessibleDescription('Optional')
  expect(second).toHaveAccessibleDescription('Invalid city')
  expect(second).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText('Notes')).toHaveAccessibleDescription('Too long')
  expect(screen.getByRole('option', { name: 'Boston' })).toBeDisabled()
})
it('keeps non-submit actions safe in forms and blocks duplicate saves', () => {
  const submit = vi.fn()
  render(
    <form onSubmit={submit}>
      <Button>Inspect</Button>
      <Button busy type="submit">
        Save
      </Button>
    </form>
  )
  click('Inspect')
  expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  expect(submit).not.toHaveBeenCalled()
})
it('cancels an inline confirmation independently of the destructive action', () => {
  const cancel = vi.fn(),
    confirm = vi.fn()
  render(
    <ConfirmAction message="Delete?" confirmText="Delete" onCancel={cancel} onConfirm={confirm} />
  )
  click('Cancel')
  expect(cancel).toHaveBeenCalledOnce()
  expect(confirm).not.toHaveBeenCalled()
})
it('sorts numeric rows before slicing and preserves the input array', () => {
  const rows = Object.freeze([12, 3, 1])
  render(
    <DataTable
      caption="Order"
      rows={rows}
      rowKey={(n) => n}
      pageSize={2}
      columns={[{ key: 'value', header: 'Count', sortValue: (n) => n, render: (n) => n }]}
    />
  )
  click('Next')
  expect(screen.getByText('1')).toBeVisible()
  click('Previous')
  click('Count')
  expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual(['1', '3'])
  click('Count')
  expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending')
  expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual(['12', '3'])
})
it('shows the real opportunity components and filters the table independently', () => {
  gallery()
  click('Tables')
  click('Next')
  click('Opportunity')
  expect(screen.getByText('Page 1 of 2')).toBeVisible()
  const input = screen.getByRole('searchbox')
  fireEvent.change(input, { target: { value: 'nothing' } })
  expect(screen.getByText('No results')).toBeVisible()
  fireEvent.change(input, { target: { value: 'project' } })
  expect(within(screen.getByRole('table')).getByRole('link')).toHaveAttribute(
    'href',
    '/applicant?opportunity=Project%20Access'
  )
  click('Sections')
  expect(screen.getByText('Explore screens')).toBeInTheDocument()
})
it('demonstrates feedback, chip removal and field validation', () => {
  gallery()
  click('Controls')
  click('Save changes')
  expect(screen.getByText('Changes saved')).toBeVisible()
  click('Dismiss')
  click('Edit')
  click('Delete')
  click('Remove Events')
  click('Restore')
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.test' } })
  expect(screen.queryByText('Enter a complete email address.')).not.toBeInTheDocument()
  click('Feedback')
  expect(screen.getByRole('progressbar')).toHaveAttribute('value', '65')
})
