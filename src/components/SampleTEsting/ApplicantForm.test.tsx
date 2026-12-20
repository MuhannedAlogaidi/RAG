import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ApplicantForm } from './ApplicantForm'

describe('ApplicantForm', () => {
  it('renders the form', () => {
    render(<ApplicantForm />)
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument()
  })

  it('keeps the other selected skills when a skill is removed', () => {
    render(<ApplicantForm />)
    const react = screen.getByRole('checkbox', { name: 'React' })
    const js = screen.getByRole('checkbox', { name: 'JavaScript' })
    fireEvent.click(react)
    fireEvent.click(js)
    expect(react).toBeChecked()
    expect(js).toBeChecked()

    fireEvent.click(react)
    expect(react).not.toBeChecked()
    expect(js).toBeChecked()
  })

  it('submits the latest field values and prevents page navigation', () => {
    render(<ApplicantForm />)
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
    fireEvent.click(screen.getByRole('checkbox', { name: 'React' }))

    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    try {
      const submit = screen.getByRole<HTMLButtonElement>('button', { name: /submit/i })
      expect(fireEvent.submit(submit.form!)).toBe(false)
      expect(log).toHaveBeenCalledWith('Submitted form:', {
        firstName: 'Alex',
        middleName: 'J',
        lastName: 'Lee',
        dob: '1990-01-15',
        email: 'alex@example.com',
        country: 'ca',
        gender: 'female',
        skills: ['React'],
        about: 'I build websites.',
      })
    } finally {
      log.mockRestore()
    }
  })
})
