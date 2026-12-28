import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ApplicantPage from '../ApplicantPage'

describe('ApplicantPage', () => {
  it('renders applicant page content', () => {
    render(
      <MemoryRouter initialEntries={['/applicant?opportunity=Project%20Access']}>
        <ApplicantPage />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Project Access' })).toBeInTheDocument()

    expect(screen.getByTestId('page-applicant')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Applicant' })).toBeInTheDocument()
  })
})
