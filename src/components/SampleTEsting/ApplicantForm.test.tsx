import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ApplicantForm } from './ApplicantForm'

describe('ApplicantForm', () => {
  it('renders the form', () => {
    render(<ApplicantForm />)
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument()
  })

  it('keeps the other selected interests when a interest is removed', () => {
    render(<ApplicantForm />)
    const events = screen.getByRole('checkbox', { name: 'Events' })
    const updates = screen.getByRole('checkbox', { name: 'Updates' })
    fireEvent.click(events)
    fireEvent.click(updates)
    expect(events).toBeChecked()
    expect(updates).toBeChecked()

    fireEvent.click(events)
    expect(events).not.toBeChecked()
    expect(updates).toBeChecked()
  })

  it('submits the latest field values and prevents page navigation', () => {
    const save = vi.fn()
    render(<ApplicantForm onSave={save} />)
    const change = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } })

    change('First Name', 'Alex')
    change('Middle Name', 'J')
    change('Last Name', 'Lee')
    change('Date of Birth', '1990-01-15')
    change('Email', 'alex@example.com')
    change('Country', 'ca')
    change('About You', 'I build websites.')
    const male = screen.getByRole('radio', { name: 'Male' })
    fireEvent.click(male)
    expect(male).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'Female' }))
    expect(male).not.toBeChecked()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Events' }))

    const submit = screen.getByRole<HTMLButtonElement>('button', { name: /submit/i })
    expect(fireEvent.submit(submit.form!)).toBe(false)
    expect(save).toHaveBeenCalledWith({
      firstName: 'Alex',
      middleName: 'J',
      lastName: 'Lee',
      dob: '1990-01-15',
      email: 'alex@example.com',
      country: 'ca',
      gender: 'female',
      interests: ['Events'],
      about: 'I build websites.',
    })
  })
})
