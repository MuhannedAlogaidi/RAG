import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ApplicantPage from '../ApplicantPage'

describe('ApplicantPage', () => {
  it('renders applicant page content', () => {
    render(
      <MemoryRouter initialEntries={['/applicant?job=Frontend%20Engineer']}>
        <ApplicantPage />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Frontend Engineer' })).toBeInTheDocument()

    expect(screen.getByTestId('page-applicant')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Applicant' })).toBeInTheDocument()
  })
})
